"use server";

import { and, desc, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import { getSubscriptionState } from "./subscription";
import { consumeCredits, InsufficientCreditsError } from "./credits";
import { getAiProvider } from "./ai/provider";
import { sendEmail, EmailNotConfiguredError } from "./email/resend";
import { sendWhatsAppText, WhatsAppNotConfiguredError } from "./whatsapp/adapter";

export async function listConversations() {
  const ctx = await requireOrg();
  const db = getDb();
  return db
    .select({
      id: schema.conversations.id,
      channel: schema.conversations.channel,
      subject: schema.conversations.subject,
      lastMessageAt: schema.conversations.lastMessageAt,
      leadId: schema.conversations.leadId,
      leadName: schema.leads.companyName,
      leadEmail: schema.leads.email,
    })
    .from(schema.conversations)
    .leftJoin(schema.leads, eq(schema.conversations.leadId, schema.leads.id))
    .where(eq(schema.conversations.organizationId, ctx.organizationId))
    .orderBy(desc(schema.conversations.lastMessageAt))
    .limit(100);
}

export async function getConversationThread(conversationId: string) {
  const ctx = await requireOrg();
  const db = getDb();

  const [conversation] = await db
    .select({
      id: schema.conversations.id,
      channel: schema.conversations.channel,
      subject: schema.conversations.subject,
      leadId: schema.conversations.leadId,
      leadName: schema.leads.companyName,
      leadEmail: schema.leads.email,
      leadPhone: schema.leads.phone,
      leadSuppressed: schema.leads.suppressed,
    })
    .from(schema.conversations)
    .leftJoin(schema.leads, eq(schema.conversations.leadId, schema.leads.id))
    .where(
      and(
        eq(schema.conversations.id, conversationId),
        eq(schema.conversations.organizationId, ctx.organizationId)
      )
    )
    .limit(1);
  if (!conversation) return null;

  const messages = await db
    .select()
    .from(schema.messages)
    .where(eq(schema.messages.conversationId, conversationId))
    .orderBy(schema.messages.createdAt)
    .limit(200);

  await db
    .update(schema.messages)
    .set({ status: "read" })
    .where(
      and(
        eq(schema.messages.conversationId, conversationId),
        eq(schema.messages.organizationId, ctx.organizationId),
        eq(schema.messages.direction, "inbound"),
        ne(schema.messages.status, "read")
      )
    );

  return { conversation, messages };
}

/* "Contatta" from the lead detail: reuses or creates the thread. */
export async function openConversationForLead(
  leadId: string,
  channel: "email" | "whatsapp"
) {
  const ctx = await requireOrg();
  const db = getDb();

  const [lead] = await db
    .select({ id: schema.leads.id, companyName: schema.leads.companyName })
    .from(schema.leads)
    .where(
      and(eq(schema.leads.id, leadId), eq(schema.leads.organizationId, ctx.organizationId))
    )
    .limit(1);
  if (!lead) throw new Error("NOT_FOUND");

  let [conversation] = await db
    .select({ id: schema.conversations.id })
    .from(schema.conversations)
    .where(
      and(
        eq(schema.conversations.organizationId, ctx.organizationId),
        eq(schema.conversations.leadId, leadId),
        eq(schema.conversations.channel, channel)
      )
    )
    .limit(1);

  if (!conversation) {
    [conversation] = await db
      .insert(schema.conversations)
      .values({
        organizationId: ctx.organizationId,
        leadId,
        channel,
        subject: lead.companyName,
        lastMessageAt: new Date(),
      })
      .returning({ id: schema.conversations.id });
  }

  redirect(`/app/messages/${conversation.id}`);
}

export type SendResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "EMAIL_NOT_CONFIGURED"
        | "WHATSAPP_NOT_CONFIGURED"
        | "NO_RECIPIENT"
        | "SUPPRESSED"
        | "SEND_FAILED"
        | "NOT_FOUND"
        | "TRIAL_EXPIRED";
    };

export async function sendConversationMessage(
  conversationId: string,
  body: string
): Promise<SendResult> {
  const ctx = await requireOrg();
  if (!(await getSubscriptionState(ctx.organizationId)).active) {
    return { ok: false, error: "TRIAL_EXPIRED" };
  }
  const text = z.string().trim().min(1).max(10000).parse(body);
  const thread = await getConversationThread(conversationId);
  if (!thread) return { ok: false, error: "NOT_FOUND" };
  const { conversation } = thread;
  const db = getDb();

  // Opposition registry (privacy spec §8): suppressed contacts are blocked.
  if (conversation.leadSuppressed) return { ok: false, error: "SUPPRESSED" };

  const [message] = await db
    .insert(schema.messages)
    .values({
      organizationId: ctx.organizationId,
      conversationId,
      direction: "outbound",
      status: "queued",
      body: text,
    })
    .returning({ id: schema.messages.id });

  try {
    let externalId = "";
    if (conversation.channel === "email") {
      if (!conversation.leadEmail) throw new NoRecipientError();
      const res = await sendEmail({
        to: conversation.leadEmail,
        subject: conversation.subject ?? "CTRL Business",
        text,
      });
      externalId = res.id;
    } else {
      if (!conversation.leadPhone) throw new NoRecipientError();
      const res = await sendWhatsAppText({ to: conversation.leadPhone, body: text });
      externalId = res.id;
    }

    await db
      .update(schema.messages)
      .set({ status: "sent", externalId, sentAt: new Date() })
      .where(eq(schema.messages.id, message.id));
    await db
      .update(schema.conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(schema.conversations.id, conversationId));

    if (conversation.leadId) {
      await db.insert(schema.leadActivities).values({
        organizationId: ctx.organizationId,
        leadId: conversation.leadId,
        userId: ctx.userId,
        type: "message",
        payload: { channel: conversation.channel, direction: "outbound" },
      });
    }

    revalidatePath(`/app/messages/${conversationId}`);
    revalidatePath("/app/messages");
    return { ok: true };
  } catch (err) {
    await db
      .update(schema.messages)
      .set({ status: "failed" })
      .where(eq(schema.messages.id, message.id));
    revalidatePath(`/app/messages/${conversationId}`);

    if (err instanceof EmailNotConfiguredError)
      return { ok: false, error: "EMAIL_NOT_CONFIGURED" };
    if (err instanceof WhatsAppNotConfiguredError)
      return { ok: false, error: "WHATSAPP_NOT_CONFIGURED" };
    if (err instanceof NoRecipientError) return { ok: false, error: "NO_RECIPIENT" };
    return { ok: false, error: "SEND_FAILED" };
  }
}

class NoRecipientError extends Error {}

export type SuggestResult =
  | { ok: true; suggestion: string }
  | {
      ok: false;
      error:
        | "AI_NOT_CONFIGURED"
        | "INSUFFICIENT_CREDITS"
        | "AGENT_FAILED"
        | "NOT_FOUND"
        | "TRIAL_EXPIRED";
    };

/*
  Communication Agent (spec §10): drafts a reply from the real thread.
  The user always reviews and sends manually — the AI never sends.
*/
export async function suggestReply(conversationId: string): Promise<SuggestResult> {
  const ctx = await requireOrg();
  if (!(await getSubscriptionState(ctx.organizationId)).active) {
    return { ok: false, error: "TRIAL_EXPIRED" };
  }
  const thread = await getConversationThread(conversationId);
  if (!thread) return { ok: false, error: "NOT_FOUND" };

  const provider = getAiProvider();
  if (!provider) return { ok: false, error: "AI_NOT_CONFIGURED" };
  const db = getDb();

  let [agent] = await db
    .select()
    .from(schema.aiAgents)
    .where(eq(schema.aiAgents.code, "communication"))
    .limit(1);
  if (!agent) {
    [agent] = await db
      .insert(schema.aiAgents)
      .values({
        code: "communication",
        name: "Communication Agent",
        purpose: "Prepara messaggi personalizzati.",
        model: "claude-haiku-4-5-20251001",
        provider: "anthropic",
      })
      .onConflictDoNothing({ target: schema.aiAgents.code })
      .returning();
  }

  try {
    await consumeCredits(ctx.organizationId, agent.creditCost, "ai.communication", {
      conversationId,
    });
  } catch (err) {
    if (err instanceof InsufficientCreditsError)
      return { ok: false, error: "INSUFFICIENT_CREDITS" };
    throw err;
  }

  const history = thread.messages
    .slice(-10)
    .map((m) => `${m.direction === "inbound" ? "CLIENTE" : "NOI"}: ${m.body}`)
    .join("\n");

  const [execution] = await db
    .insert(schema.aiExecutions)
    .values({
      organizationId: ctx.organizationId,
      agentId: agent.id,
      userId: ctx.userId,
      status: "running",
      input: { conversationId, leadName: thread.conversation.leadName },
      creditsConsumed: agent.creditCost,
      startedAt: new Date(),
    })
    .returning({ id: schema.aiExecutions.id });

  try {
    const suggestion = await provider.complete({
      system: `Sei il Communication Agent di CTRL Business. Scrivi una risposta professionale, breve e cordiale per conto dell'azienda, nella lingua della conversazione. Canale: ${thread.conversation.channel}. Rispondi SOLO con il testo del messaggio, senza premesse.`,
      prompt: `Azienda contattata: ${thread.conversation.leadName ?? "N/D"}\nStorico:\n${history || "(nessun messaggio precedente — scrivi un primo contatto)"}`,
      model: agent.model,
      maxTokens: 400,
    });

    await db
      .update(schema.aiExecutions)
      .set({ status: "completed", output: { suggestion }, finishedAt: new Date() })
      .where(eq(schema.aiExecutions.id, execution.id));

    return { ok: true, suggestion: suggestion.trim() };
  } catch {
    await db
      .update(schema.aiExecutions)
      .set({ status: "failed", error: "AGENT_FAILED", finishedAt: new Date() })
      .where(eq(schema.aiExecutions.id, execution.id));
    // Refund: no output, no charge (same policy as the Qualification Agent).
    await db.insert(schema.creditTransactions).values({
      organizationId: ctx.organizationId,
      type: "refund",
      amount: agent.creditCost,
      reason: "ai.communication.failed",
      metadata: { conversationId },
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
