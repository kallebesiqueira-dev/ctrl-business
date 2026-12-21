import { and, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { consumeCredits, InsufficientCreditsError } from "../credits";
import { getAiProvider, extractJson } from "./provider";

/*
  Core Qualification Agent, callable without a user session (used by the
  automations engine). The organizationId MUST come from a trusted
  server-side path — never from client input.
*/

const SYSTEM_PROMPT = `Sei il Qualification Agent di CTRL Business. Valuta la qualità di un potenziale cliente B2B dai dati forniti.
Criteri: completezza contatti (email/telefono/sito), reputazione (valutazione e numero recensioni), presenza online, pertinenza del settore.
Rispondi SOLO con JSON: {"score": number 0-100, "summary": string (max 2 frasi, stessa lingua dei dati), "signals": string[] (max 4 punti)}.
Basati solo sui dati forniti, non inventare informazioni.`;

export type QualifySystemResult =
  | { ok: true; score: number; summary: string }
  | {
      ok: false;
      error: "AI_NOT_CONFIGURED" | "INSUFFICIENT_CREDITS" | "NOT_FOUND" | "AGENT_FAILED";
    };

export async function qualifyLeadSystem(
  leadId: string,
  organizationId: string,
  userId?: string
): Promise<QualifySystemResult> {
  const db = getDb();

  const [lead] = await db
    .select()
    .from(schema.leads)
    .where(
      and(eq(schema.leads.id, leadId), eq(schema.leads.organizationId, organizationId))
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

  try {
    await consumeCredits(organizationId, creditCost, "ai.qualification", { leadId });
  } catch (err) {
    if (err instanceof InsufficientCreditsError)
      return { ok: false, error: "INSUFFICIENT_CREDITS" };
    throw err;
  }

  const [execution] = await db
    .insert(schema.aiExecutions)
    .values({
      organizationId,
      agentId: agent.id,
      userId: userId ?? null,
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
      organizationId,
      leadId,
      userId: userId ?? null,
      type: "ai_qualification",
      payload: { score, summary: result.summary, signals: result.signals ?? [] },
    });

    return { ok: true, score, summary: result.summary };
  } catch {
    await db
      .update(schema.aiExecutions)
      .set({ status: "failed", error: "AGENT_FAILED", finishedAt: new Date() })
      .where(eq(schema.aiExecutions.id, execution.id));
    await db.insert(schema.creditTransactions).values({
      organizationId,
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
      .where(eq(schema.creditBalances.organizationId, organizationId));
    return { ok: false, error: "AGENT_FAILED" };
  }
}
