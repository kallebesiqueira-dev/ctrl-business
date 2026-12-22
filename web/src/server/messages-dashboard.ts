import { and, count, desc, eq, gte, isNotNull, ne, or } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import { emailConfigured } from "./email/resend";
import { whatsappConfigured } from "./whatsapp/adapter";

function percentDelta(current: number, previousWindow: number) {
  const previousOnly = Math.max(0, previousWindow - current);
  if (previousOnly === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previousOnly) / previousOnly) * 100);
}

export type InboxFilter = "all" | "whatsapp" | "email" | "unread";

export type InboxConversation = {
  id: string;
  channel: "whatsapp" | "email";
  subject: string | null;
  lastMessageAt: Date | null;
  leadId: string | null;
  leadName: string | null;
  leadEmail: string | null;
  leadPhone: string | null;
  preview: string | null;
  unreadCount: number;
};

export type InboxLead = {
  id: string;
  companyName: string;
  industry: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  notes: string | null;
  status: (typeof schema.leads.$inferSelect)["status"];
  suppressed: boolean;
};

export async function getChannelPluginStatus() {
  await requireOrg();
  return {
    whatsappConnected: whatsappConfigured(),
    emailConnected: emailConfigured(),
  };
}

export async function getMessagesDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const [
    [total],
    [whatsapp],
    [email],
    [active],
    [conversationCount],
    [totalWeek],
    [totalTwoWeeks],
    [whatsappWeek],
    [whatsappTwoWeeks],
    [emailWeek],
    [emailTwoWeeks],
    threadMessages,
  ] = await Promise.all([
    db
      .select({ v: count() })
      .from(schema.messages)
      .where(eq(schema.messages.organizationId, orgId)),
    db
      .select({ v: count() })
      .from(schema.messages)
      .innerJoin(
        schema.conversations,
        eq(schema.messages.conversationId, schema.conversations.id)
      )
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.conversations.channel, "whatsapp")
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .innerJoin(
        schema.conversations,
        eq(schema.messages.conversationId, schema.conversations.id)
      )
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.conversations.channel, "email")
        )
      ),
    db
      .select({ v: count() })
      .from(schema.conversations)
      .where(
        and(
          eq(schema.conversations.organizationId, orgId),
          gte(schema.conversations.lastMessageAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.conversations)
      .where(eq(schema.conversations.organizationId, orgId)),
    db
      .select({ v: count() })
      .from(schema.messages)
      .where(
        and(eq(schema.messages.organizationId, orgId), gte(schema.messages.createdAt, weekAgo))
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          gte(schema.messages.createdAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .innerJoin(
        schema.conversations,
        eq(schema.messages.conversationId, schema.conversations.id)
      )
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.conversations.channel, "whatsapp"),
          gte(schema.messages.createdAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .innerJoin(
        schema.conversations,
        eq(schema.messages.conversationId, schema.conversations.id)
      )
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.conversations.channel, "whatsapp"),
          gte(schema.messages.createdAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .innerJoin(
        schema.conversations,
        eq(schema.messages.conversationId, schema.conversations.id)
      )
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.conversations.channel, "email"),
          gte(schema.messages.createdAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .innerJoin(
        schema.conversations,
        eq(schema.messages.conversationId, schema.conversations.id)
      )
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.conversations.channel, "email"),
          gte(schema.messages.createdAt, twoWeeksAgo)
        )
      ),
    db
      .select({
        conversationId: schema.messages.conversationId,
        direction: schema.messages.direction,
        createdAt: schema.messages.createdAt,
      })
      .from(schema.messages)
      .where(eq(schema.messages.organizationId, orgId))
      .orderBy(schema.messages.conversationId, schema.messages.createdAt),
  ]);

  const replyGaps: number[] = [];
  let pendingInbound: Date | null = null;
  let currentConversation: string | null = null;
  for (const message of threadMessages) {
    if (message.conversationId !== currentConversation) {
      currentConversation = message.conversationId;
      pendingInbound = null;
    }
    if (message.direction === "inbound") {
      pendingInbound = message.createdAt;
    } else if (pendingInbound) {
      replyGaps.push(message.createdAt.getTime() - pendingInbound.getTime());
      pendingInbound = null;
    }
  }

  const avgReplyMs =
    replyGaps.length === 0
      ? null
      : Math.round(replyGaps.reduce((sum, value) => sum + value, 0) / replyGaps.length);

  return {
    total: total.v,
    whatsapp: whatsapp.v,
    email: email.v,
    active: active.v,
    conversationCount: conversationCount.v,
    avgReplyMs,
    totalDelta: percentDelta(totalWeek.v, totalTwoWeeks.v),
    whatsappDelta: percentDelta(whatsappWeek.v, whatsappTwoWeeks.v),
    emailDelta: percentDelta(emailWeek.v, emailTwoWeeks.v),
  };
}

export async function listInboxConversations(filters: {
  q?: string;
  filter?: InboxFilter;
}): Promise<InboxConversation[]> {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;

  const rows = await db
    .select({
      id: schema.conversations.id,
      channel: schema.conversations.channel,
      subject: schema.conversations.subject,
      lastMessageAt: schema.conversations.lastMessageAt,
      leadId: schema.conversations.leadId,
      leadName: schema.leads.companyName,
      leadEmail: schema.leads.email,
      leadPhone: schema.leads.phone,
    })
    .from(schema.conversations)
    .leftJoin(schema.leads, eq(schema.conversations.leadId, schema.leads.id))
    .where(eq(schema.conversations.organizationId, orgId))
    .orderBy(desc(schema.conversations.lastMessageAt))
    .limit(100);

  const [recentMessages, unreadRows] = await Promise.all([
    db
      .select({
        conversationId: schema.messages.conversationId,
        body: schema.messages.body,
        createdAt: schema.messages.createdAt,
      })
      .from(schema.messages)
      .where(eq(schema.messages.organizationId, orgId))
      .orderBy(desc(schema.messages.createdAt))
      .limit(500),
    db
      .select({
        conversationId: schema.messages.conversationId,
        v: count(),
      })
      .from(schema.messages)
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.messages.direction, "inbound"),
          ne(schema.messages.status, "read")
        )
      )
      .groupBy(schema.messages.conversationId),
  ]);

  const previewByConversation = new Map<string, string>();
  for (const message of recentMessages) {
    if (!previewByConversation.has(message.conversationId)) {
      previewByConversation.set(message.conversationId, message.body);
    }
  }
  const unreadByConversation = new Map(
    unreadRows.map((row) => [row.conversationId, row.v])
  );

  const query = filters.q?.trim().toLowerCase() ?? "";
  const filter = filters.filter ?? "all";

  return rows
    .map((row) => ({
      ...row,
      preview: previewByConversation.get(row.id) ?? null,
      unreadCount: unreadByConversation.get(row.id) ?? 0,
    }))
    .filter((row) => {
      if (filter === "whatsapp" && row.channel !== "whatsapp") return false;
      if (filter === "email" && row.channel !== "email") return false;
      if (filter === "unread" && row.unreadCount === 0) return false;
      if (!query) return true;
      return (
        (row.leadName ?? "").toLowerCase().includes(query) ||
        (row.subject ?? "").toLowerCase().includes(query) ||
        (row.leadEmail ?? "").toLowerCase().includes(query) ||
        (row.preview ?? "").toLowerCase().includes(query)
      );
    });
}

export async function getInboxLead(leadId: string | null): Promise<InboxLead | null> {
  if (!leadId) return null;
  const ctx = await requireOrg();
  const db = getDb();
  const [lead] = await db
    .select({
      id: schema.leads.id,
      companyName: schema.leads.companyName,
      industry: schema.leads.industry,
      address: schema.leads.address,
      city: schema.leads.city,
      country: schema.leads.country,
      phone: schema.leads.phone,
      email: schema.leads.email,
      notes: schema.leads.notes,
      status: schema.leads.status,
      suppressed: schema.leads.suppressed,
    })
    .from(schema.leads)
    .where(and(eq(schema.leads.id, leadId), eq(schema.leads.organizationId, ctx.organizationId)))
    .limit(1);
  return lead ?? null;
}

export async function listLeadsForConversation() {
  const ctx = await requireOrg();
  const db = getDb();
  return db
    .select({
      id: schema.leads.id,
      companyName: schema.leads.companyName,
      email: schema.leads.email,
      phone: schema.leads.phone,
    })
    .from(schema.leads)
    .where(
      and(
        eq(schema.leads.organizationId, ctx.organizationId),
        or(isNotNull(schema.leads.email), isNotNull(schema.leads.phone))
      )
    )
    .orderBy(schema.leads.companyName)
    .limit(80);
}
