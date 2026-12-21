"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { requireOrg } from "../context";
import { consumeCredits, InsufficientCreditsError } from "../credits";
import { getAiProvider, extractJson } from "./provider";

/*
  Qualification Agent (spec §10): scores a lead 0-100 from its real data.
  Consumes credits from the central ledger and records an ai_executions
  row — objective, input, structured output, credits, errors (all logged).
*/

const SYSTEM_PROMPT = `Sei il Qualification Agent di CTRL Business. Valuta la qualità di un potenziale cliente B2B dai dati forniti.
Criteri: completezza contatti (email/telefono/sito), reputazione (valutazione e numero recensioni), presenza online, pertinenza del settore.
Rispondi SOLO con JSON: {"score": number 0-100, "summary": string (max 2 frasi, stessa lingua dei dati), "signals": string[] (max 4 punti)}.
Basati solo sui dati forniti, non inventare informazioni.`;

export type QualifyResult =
  | { ok: true; score: number; summary: string; balance: number }
  | { ok: false; error: "AI_NOT_CONFIGURED" | "INSUFFICIENT_CREDITS" | "NOT_FOUND" | "AGENT_FAILED" };

export async function qualifyLead(leadId: string): Promise<QualifyResult> {
  const ctx = await requireOrg();
  const db = getDb();

  const [lead] = await db
    .select()
    .from(schema.leads)
    .where(
      and(
        eq(schema.leads.id, leadId),
        eq(schema.leads.organizationId, ctx.organizationId)
      )
    )
    .limit(1);
  if (!lead) return { ok: false, error: "NOT_FOUND" };

  const provider = getAiProvider();
  if (!provider) return { ok: false, error: "AI_NOT_CONFIGURED" };

  let [agent] = await db
    .select()
    .from(schema.aiAgents)
    .where(eq(schema.aiAgents.code, "qualification"))
    .limit(1);
  if (!agent) {
    // Seed not run yet: register the agent with its defaults.
    [agent] = await db
      .insert(schema.aiAgents)
      .values({
        code: "qualification",
        name: "Qualification Agent",
        purpose: "Analizza i dati e valuta la qualità del potenziale cliente.",
        model: "claude-haiku-4-5-20251001",
        provider: "anthropic",
      })
      .onConflictDoNothing({ target: schema.aiAgents.code })
      .returning();
  }
  const creditCost = agent.creditCost;

  const input = {
    companyName: lead.companyName,
    industry: lead.industry,
    city: lead.city,
    website: lead.website,
    email: lead.email,
    phone: lead.phone,
    rating: lead.rating,
    reviewCount: lead.reviewCount,
  };

  let balance: number;
  try {
    balance = await consumeCredits(ctx.organizationId, creditCost, "ai.qualification", {
      leadId,
    });
  } catch (err) {
    if (err instanceof InsufficientCreditsError)
      return { ok: false, error: "INSUFFICIENT_CREDITS" };
    throw err;
  }

  const [execution] = await db
    .insert(schema.aiExecutions)
    .values({
      organizationId: ctx.organizationId,
      agentId: agent.id,
      userId: ctx.userId,
      status: "running",
      input,
      creditsConsumed: creditCost,
      startedAt: new Date(),
    })
    .returning({ id: schema.aiExecutions.id });

  try {
    const raw = await provider.complete({
      system: SYSTEM_PROMPT,
      prompt: JSON.stringify(input),
      model: agent.model,
      maxTokens: 500,
    });
    const result = extractJson<{ score: number; summary: string; signals?: string[] }>(raw);
    const score = Math.max(0, Math.min(100, Math.round(Number(result.score))));

    await db
      .update(schema.leads)
      .set({
        score,
        status: lead.status === "new" ? "qualified" : lead.status,
        updatedAt: new Date(),
      })
      .where(eq(schema.leads.id, leadId));

    await db
      .update(schema.aiExecutions)
      .set({ status: "completed", output: { ...result, score }, finishedAt: new Date() })
      .where(eq(schema.aiExecutions.id, execution.id));

    await db.insert(schema.leadActivities).values({
      organizationId: ctx.organizationId,
      leadId,
      userId: ctx.userId,
      type: "ai_qualification",
      payload: { score, summary: result.summary, signals: result.signals ?? [] },
    });

    revalidatePath(`/app/leads/${leadId}`);
    revalidatePath("/app/leads");
    return { ok: true, score, summary: result.summary, balance };
  } catch {
    // Refund on agent failure: the ledger records both movements.
    await db
      .update(schema.aiExecutions)
      .set({ status: "failed", error: "AGENT_FAILED", finishedAt: new Date() })
      .where(eq(schema.aiExecutions.id, execution.id));
    await db.insert(schema.creditTransactions).values({
      organizationId: ctx.organizationId,
      type: "refund",
      amount: creditCost,
      reason: "ai.qualification.failed",
      metadata: { leadId },
    });
    await db
      .update(schema.creditBalances)
      .set({
        balance: sql`${schema.creditBalances.balance} + ${creditCost}`,
        updatedAt: new Date(),
      })
      .where(eq(schema.creditBalances.organizationId, ctx.organizationId));
    return { ok: false, error: "AGENT_FAILED" };
  }
}
