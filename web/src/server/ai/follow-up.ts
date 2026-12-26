"use server";

import { and, desc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { requireOrg } from "../context";
import { getSubscriptionState } from "../subscription";
import { consumeCredits, InsufficientCreditsError } from "../credits";
import { getAiProvider, extractJson } from "./provider";

/*
  Follow-up Agent (spec §10): analyzes the lead's real history and
  suggests when and how to re-engage. Pure suggestion — scheduling or
  sending anything remains a user decision.
*/

const SYSTEM_PROMPT = `Sei il Follow-up Agent di CTRL Business. Dallo storico reale di un lead B2B, suggerisci quando e come ricontattarlo.
Rispondi SOLO con JSON: {"when": string (es. "tra 3 giorni", stessa lingua dei dati), "channel": "email"|"whatsapp"|"call", "approach": string (1-2 frasi concrete), "reason": string (1 frase)}.
Basati solo sui dati forniti.`;

export type FollowUpResult =
  | { ok: true; when: string; channel: string; approach: string; reason: string }
  | {
      ok: false;
      error:
        | "AI_NOT_CONFIGURED"
        | "INSUFFICIENT_CREDITS"
        | "NOT_FOUND"
        | "AGENT_FAILED"
        | "TRIAL_EXPIRED";
    };

export async function suggestFollowUp(leadId: string): Promise<FollowUpResult> {
  const ctx = await requireOrg();
  if (!(await getSubscriptionState(ctx.organizationId)).active) {
    return { ok: false, error: "TRIAL_EXPIRED" };
  }
  const db = getDb();

  const [lead] = await db
    .select()
    .from(schema.leads)
    .where(
      and(eq(schema.leads.id, leadId), eq(schema.leads.organizationId, ctx.organizationId))
    )
    .limit(1);
  if (!lead) return { ok: false, error: "NOT_FOUND" };

  const provider = getAiProvider();
  if (!provider) return { ok: false, error: "AI_NOT_CONFIGURED" };

  let [agent] = await db
    .select()
    .from(schema.aiAgents)
    .where(eq(schema.aiAgents.code, "follow_up"))
    .limit(1);
  if (!agent) {
    [agent] = await db
      .insert(schema.aiAgents)
      .values({
        code: "follow_up",
        name: "Follow-up Agent",
        purpose: "Suggerisce quando e come ricontattare un potenziale cliente.",
        model: "claude-haiku-4-5-20251001",
        provider: "anthropic",
      })
      .onConflictDoNothing({ target: schema.aiAgents.code })
      .returning();
  }

  const activities = await db
    .select({
      type: schema.leadActivities.type,
      payload: schema.leadActivities.payload,
      createdAt: schema.leadActivities.createdAt,
    })
    .from(schema.leadActivities)
    .where(eq(schema.leadActivities.leadId, leadId))
    .orderBy(desc(schema.leadActivities.createdAt))
    .limit(15);

  try {
    await consumeCredits(ctx.organizationId, agent.creditCost, "ai.follow_up", { leadId });
  } catch (err) {
    if (err instanceof InsufficientCreditsError)
      return { ok: false, error: "INSUFFICIENT_CREDITS" };
    throw err;
  }

  const input = {
    companyName: lead.companyName,
    status: lead.status,
    score: lead.score,
    hasEmail: Boolean(lead.email),
    hasPhone: Boolean(lead.phone),
    acquiredAt: lead.acquiredAt.toISOString(),
    today: new Date().toISOString().slice(0, 10),
    history: activities.map((a) => ({
      type: a.type,
      at: a.createdAt.toISOString().slice(0, 10),
    })),
  };

  const [execution] = await db
    .insert(schema.aiExecutions)
    .values({
      organizationId: ctx.organizationId,
      agentId: agent.id,
      userId: ctx.userId,
      status: "running",
      input,
      creditsConsumed: agent.creditCost,
      startedAt: new Date(),
    })
    .returning({ id: schema.aiExecutions.id });

  try {
    const raw = await provider.complete({
      system: SYSTEM_PROMPT,
      prompt: JSON.stringify(input),
      model: agent.model,
      maxTokens: 400,
    });
    const result = extractJson<{
      when: string;
      channel: string;
      approach: string;
      reason: string;
    }>(raw);

    await db
      .update(schema.aiExecutions)
      .set({ status: "completed", output: result, finishedAt: new Date() })
      .where(eq(schema.aiExecutions.id, execution.id));

    await db.insert(schema.leadActivities).values({
      organizationId: ctx.organizationId,
      leadId,
      userId: ctx.userId,
      type: "follow_up_suggestion",
      payload: result,
    });

    revalidatePath(`/app/leads/${leadId}`);
    return { ok: true, ...result };
  } catch {
    await db
      .update(schema.aiExecutions)
      .set({ status: "failed", error: "AGENT_FAILED", finishedAt: new Date() })
      .where(eq(schema.aiExecutions.id, execution.id));
    await db.insert(schema.creditTransactions).values({
      organizationId: ctx.organizationId,
      type: "refund",
      amount: agent.creditCost,
      reason: "ai.follow_up.failed",
      metadata: { leadId },
    });
    await db
      .update(schema.creditBalances)
      .set({
        balance: sql`${schema.creditBalances.balance} + ${agent.creditCost}`,
        updatedAt: new Date(),
      })
      .where(eq(schema.creditBalances.organizationId, ctx.organizationId));
    return { ok: false, error: "AGENT_FAILED" };
  }
}
