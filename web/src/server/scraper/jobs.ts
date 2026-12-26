"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireOrg } from "../context";
import { getSubscriptionState } from "../subscription";
import { parseProspectingQuery } from "../ai/parse-search";
import { dispatchAutomationEvent } from "../automations/engine";
import {
  createScraperJob,
  getScraperJobStatus,
  downloadScraperResults,
  ScraperNotConfiguredError,
} from "./adapter";

/*
  Scraping Job Manager (spec §8): jobs run in the external worker,
  state lives in scraping_jobs, results import into leads with
  per-organization deduplication via scraping_results.dedup_key.
*/

export type StartSearchResult =
  | { ok: true; jobId: string; interpretedBy: "ai" | "rules" }
  | {
      ok: false;
      error: "SCRAPER_NOT_CONFIGURED" | "INVALID_QUERY" | "WORKER_ERROR" | "TRIAL_EXPIRED";
    };

export async function startProspectingSearch(query: string): Promise<StartSearchResult> {
  const ctx = await requireOrg();
  if (!(await getSubscriptionState(ctx.organizationId)).active) {
    return { ok: false, error: "TRIAL_EXPIRED" };
  }
  const q = z.string().trim().min(3).max(300).safeParse(query);
  if (!q.success) return { ok: false, error: "INVALID_QUERY" };
  const db = getDb();

  const { params, interpretedBy } = await parseProspectingQuery(q.data);
  const keywords = [params.city ? `${params.keywords} ${params.city}` : params.keywords];

  const [job] = await db
    .insert(schema.scrapingJobs)
    .values({
      organizationId: ctx.organizationId,
      createdByUserId: ctx.userId,
      query: q.data,
      params: { ...params, interpretedBy },
      status: "pending",
    })
    .returning();

  try {
    const externalId = await createScraperJob({
      name: `ctrl-${job.id}`,
      keywords,
      lang: "it",
      maxResults: params.maxResults,
    });
    await db
      .update(schema.scrapingJobs)
      .set({
        status: "running",
        startedAt: new Date(),
        params: { ...params, interpretedBy, externalId },
      })
      .where(eq(schema.scrapingJobs.id, job.id));

    revalidatePath("/app/prospecting");
    return { ok: true, jobId: job.id, interpretedBy };
  } catch (err) {
    const error =
      err instanceof ScraperNotConfiguredError ? "SCRAPER_NOT_CONFIGURED" : "WORKER_ERROR";
    await db
      .update(schema.scrapingJobs)
      .set({ status: "failed", error, finishedAt: new Date() })
      .where(eq(schema.scrapingJobs.id, job.id));
    revalidatePath("/app/prospecting");
    return { ok: false, error };
  }
}

/* Polls the worker, imports results when complete. Called from the UI. */
export async function syncScrapingJob(jobId: string) {
  const ctx = await requireOrg();
  const db = getDb();

  const [job] = await db
    .select()
    .from(schema.scrapingJobs)
    .where(
      and(
        eq(schema.scrapingJobs.id, jobId),
        eq(schema.scrapingJobs.organizationId, ctx.organizationId)
      )
    )
    .limit(1);
  if (!job) return { status: "not_found" as const };
  if (job.status === "completed" || job.status === "failed") {
    return { status: job.status, resultCount: job.resultCount };
  }

  const externalId = (job.params as { externalId?: string }).externalId;
  if (!externalId) return { status: job.status, resultCount: job.resultCount };

  try {
    const remote = await getScraperJobStatus(externalId);

    if (remote.status === "failed") {
      await db
        .update(schema.scrapingJobs)
        .set({ status: "failed", error: "WORKER_FAILED", finishedAt: new Date() })
        .where(eq(schema.scrapingJobs.id, job.id));
      revalidatePath("/app/prospecting");
      return { status: "failed" as const, resultCount: 0 };
    }

    if (remote.status !== "ok") {
      return { status: "running" as const, resultCount: job.resultCount };
    }

    const rows = await downloadScraperResults(externalId);
    let imported = 0;

    // Source row for traceability (privacy spec §7: fonte + data).
    const [source] = await db
      .insert(schema.leadSources)
      .values({
        organizationId: ctx.organizationId,
        kind: "google_maps",
        label: job.query,
      })
      .returning();

    for (const row of rows) {
      const dedupKey = `${row.title}|${row.address ?? ""}`.toLowerCase();
      const inserted = await db
        .insert(schema.scrapingResults)
        .values({
          organizationId: ctx.organizationId,
          jobId: job.id,
          raw: row,
          dedupKey,
        })
        .onConflictDoNothing({
          target: [schema.scrapingResults.organizationId, schema.scrapingResults.dedupKey],
        })
        .returning({ id: schema.scrapingResults.id });
      if (inserted.length === 0) continue; // duplicate within org

      const [lead] = await db
        .insert(schema.leads)
        .values({
          organizationId: ctx.organizationId,
          sourceId: source.id,
          companyName: row.title,
          industry: row.category ?? null,
          address: row.address ?? null,
          phone: row.phone ?? null,
          email: row.email ?? null,
          website: row.website ?? null,
          rating: row.reviewRating?.toString() ?? null,
          reviewCount: row.reviewCount ?? null,
          latitude: row.latitude?.toString() ?? null,
          longitude: row.longitude?.toString() ?? null,
          status: "new",
        })
        .returning({ id: schema.leads.id });

      await db
        .update(schema.scrapingResults)
        .set({ leadId: lead.id })
        .where(eq(schema.scrapingResults.id, inserted[0].id));
      imported++;

      await dispatchAutomationEvent({
        type: "lead_created",
        organizationId: ctx.organizationId,
        leadId: lead.id,
      });
    }

    await db
      .update(schema.scrapingJobs)
      .set({
        status: "completed",
        progress: 100,
        resultCount: imported,
        finishedAt: new Date(),
      })
      .where(eq(schema.scrapingJobs.id, job.id));

    revalidatePath("/app/prospecting");
    revalidatePath("/app/leads");
    return { status: "completed" as const, resultCount: imported };
  } catch {
    return { status: "running" as const, resultCount: job.resultCount };
  }
}

export async function listScrapingJobs() {
  const ctx = await requireOrg();
  const db = getDb();
  return db
    .select()
    .from(schema.scrapingJobs)
    .where(eq(schema.scrapingJobs.organizationId, ctx.organizationId))
    .orderBy(desc(schema.scrapingJobs.createdAt))
    .limit(20);
}
