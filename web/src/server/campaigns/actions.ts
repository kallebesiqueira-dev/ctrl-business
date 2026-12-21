"use server";

import { and, count, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireOrg } from "../context";
import { resolveSegmentLeads } from "../segments";
import { sendEmail, emailConfigured } from "../email/resend";
import { unsubscribeUrl } from "./token";

const createCampaignSchema = z.object({
  name: z.string().trim().min(1).max(150),
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(20000),
  segmentId: z.string().uuid(),
});

export async function createCampaign(input: z.input<typeof createCampaignSchema>) {
  const ctx = await requireOrg();
  const data = createCampaignSchema.parse(input);
  const db = getDb();

  // The segment must belong to the same organization.
  const [segment] = await db
    .select({ id: schema.segments.id })
    .from(schema.segments)
    .where(
      and(
        eq(schema.segments.id, data.segmentId),
        eq(schema.segments.organizationId, ctx.organizationId)
      )
    )
    .limit(1);
  if (!segment) throw new Error("SEGMENT_NOT_FOUND");

  await db.insert(schema.campaigns).values({
    organizationId: ctx.organizationId,
    segmentId: data.segmentId,
    name: data.name,
    channel: "email",
    subject: data.subject,
    body: data.body,
    status: "draft",
  });
  revalidatePath("/app/email-marketing");
}

export async function listCampaigns() {
  const ctx = await requireOrg();
  const db = getDb();

  const campaigns = await db
    .select({
      id: schema.campaigns.id,
      name: schema.campaigns.name,
      subject: schema.campaigns.subject,
      status: schema.campaigns.status,
      sentAt: schema.campaigns.sentAt,
      createdAt: schema.campaigns.createdAt,
      segmentName: schema.segments.name,
    })
    .from(schema.campaigns)
    .leftJoin(schema.segments, eq(schema.campaigns.segmentId, schema.segments.id))
    .where(eq(schema.campaigns.organizationId, ctx.organizationId))
    .orderBy(desc(schema.campaigns.createdAt))
    .limit(100);

  return Promise.all(
    campaigns.map(async (c) => {
      const [sent] = await getDb()
        .select({ v: count() })
        .from(schema.campaignRecipients)
        .where(
          and(
            eq(schema.campaignRecipients.campaignId, c.id),
            eq(schema.campaignRecipients.status, "sent")
          )
        );
      const [failed] = await getDb()
        .select({ v: count() })
        .from(schema.campaignRecipients)
        .where(
          and(
            eq(schema.campaignRecipients.campaignId, c.id),
            eq(schema.campaignRecipients.status, "failed")
          )
        );
      return { ...c, sentCount: sent.v, failedCount: failed.v };
    })
  );
}

export type SendCampaignResult =
  | { ok: true; sent: number; skipped: number; failed: number }
  | { ok: false; error: "EMAIL_NOT_CONFIGURED" | "NOT_FOUND" | "ALREADY_SENT" | "NO_SEGMENT" };

/*
  Sends the campaign now (spec §13). Recipients come from the segment at
  send time; contacts without email or with an active opposition
  (suppression list, privacy spec §8) are skipped — never contacted.
*/
export async function sendCampaign(campaignId: string): Promise<SendCampaignResult> {
  const ctx = await requireOrg();
  const db = getDb();

  const [campaign] = await db
    .select()
    .from(schema.campaigns)
    .where(
      and(
        eq(schema.campaigns.id, campaignId),
        eq(schema.campaigns.organizationId, ctx.organizationId)
      )
    )
    .limit(1);
  if (!campaign) return { ok: false, error: "NOT_FOUND" };
  if (campaign.status === "sent" || campaign.status === "sending")
    return { ok: false, error: "ALREADY_SENT" };
  if (!campaign.segmentId) return { ok: false, error: "NO_SEGMENT" };
  if (!emailConfigured()) return { ok: false, error: "EMAIL_NOT_CONFIGURED" };

  await db
    .update(schema.campaigns)
    .set({ status: "sending", updatedAt: new Date() })
    .where(eq(schema.campaigns.id, campaignId));

  const leads = await resolveSegmentLeads(campaign.segmentId);
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const lead of leads) {
    if (!lead.email || lead.suppressed) {
      skipped++;
      continue;
    }

    const [recipient] = await db
      .insert(schema.campaignRecipients)
      .values({
        organizationId: ctx.organizationId,
        campaignId,
        leadId: lead.id,
        status: "queued",
      })
      .onConflictDoNothing({
        target: [schema.campaignRecipients.campaignId, schema.campaignRecipients.leadId],
      })
      .returning({ id: schema.campaignRecipients.id });
    if (!recipient) {
      skipped++; // already targeted by a previous attempt
      continue;
    }

    try {
      const unsub = unsubscribeUrl(recipient.id);
      // Simple personalization (spec §13): {{azienda}} placeholder.
      const text =
        campaign.body!.replaceAll("{{azienda}}", lead.companyName) +
        `\n\n—\nPer non ricevere più queste comunicazioni: ${unsub}`;
      await sendEmail({
        to: lead.email,
        subject: campaign.subject!,
        text,
        unsubscribeUrl: unsub,
      });
      await db
        .update(schema.campaignRecipients)
        .set({ status: "sent", sentAt: new Date() })
        .where(eq(schema.campaignRecipients.id, recipient.id));
      sent++;
    } catch {
      await db
        .update(schema.campaignRecipients)
        .set({ status: "failed" })
        .where(eq(schema.campaignRecipients.id, recipient.id));
      failed++;
    }
  }

  await db
    .update(schema.campaigns)
    .set({ status: "sent", sentAt: new Date(), updatedAt: new Date() })
    .where(eq(schema.campaigns.id, campaignId));

  await db.insert(schema.auditLogs).values({
    organizationId: ctx.organizationId,
    userId: ctx.userId,
    action: "campaign.sent",
    entity: "campaign",
    entityId: campaignId,
    metadata: { sent, skipped, failed },
  });

  revalidatePath("/app/email-marketing");
  return { ok: true, sent, skipped, failed };
}
