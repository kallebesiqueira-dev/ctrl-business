import { and, count, eq, gte, inArray, isNotNull, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import type { LeadStatus } from "./leads";

function percentDelta(current: number, previousWindow: number) {
  const previousOnly = Math.max(0, previousWindow - current);
  if (previousOnly === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previousOnly) / previousOnly) * 100);
}

function rate(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

export async function getEmailMarketingDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const activeStatuses: LeadStatus[] = [
    "new",
    "to_verify",
    "qualified",
    "contacted",
    "interested",
    "negotiation",
  ];

  const [
    [sentCampaigns],
    [sentCampaignsWeek],
    [sentCampaignsTwoWeeks],
    [recipients],
    [recipientsWeek],
    [recipientsTwoWeeks],
    [opened],
    [openedWeek],
    [openedTwoWeeks],
    [contacts],
    [activeLeads],
    [customers],
    campaignRows,
    monthlyRows,
  ] = await Promise.all([
    db
      .select({ v: count() })
      .from(schema.campaigns)
      .where(and(eq(schema.campaigns.organizationId, orgId), eq(schema.campaigns.status, "sent"))),
    db
      .select({ v: count() })
      .from(schema.campaigns)
      .where(
        and(
          eq(schema.campaigns.organizationId, orgId),
          eq(schema.campaigns.status, "sent"),
          gte(schema.campaigns.sentAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.campaigns)
      .where(
        and(
          eq(schema.campaigns.organizationId, orgId),
          eq(schema.campaigns.status, "sent"),
          gte(schema.campaigns.sentAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.campaignRecipients)
      .where(
        and(
          eq(schema.campaignRecipients.organizationId, orgId),
          inArray(schema.campaignRecipients.status, ["sent", "delivered", "read"])
        )
      ),
    db
      .select({ v: count() })
      .from(schema.campaignRecipients)
      .where(
        and(
          eq(schema.campaignRecipients.organizationId, orgId),
          inArray(schema.campaignRecipients.status, ["sent", "delivered", "read"]),
          gte(schema.campaignRecipients.sentAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.campaignRecipients)
      .where(
        and(
          eq(schema.campaignRecipients.organizationId, orgId),
          inArray(schema.campaignRecipients.status, ["sent", "delivered", "read"]),
          gte(schema.campaignRecipients.sentAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.campaignRecipients)
      .where(
        and(
          eq(schema.campaignRecipients.organizationId, orgId),
          isNotNull(schema.campaignRecipients.openedAt)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.campaignRecipients)
      .where(
        and(
          eq(schema.campaignRecipients.organizationId, orgId),
          isNotNull(schema.campaignRecipients.openedAt),
          gte(schema.campaignRecipients.openedAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.campaignRecipients)
      .where(
        and(
          eq(schema.campaignRecipients.organizationId, orgId),
          isNotNull(schema.campaignRecipients.openedAt),
          gte(schema.campaignRecipients.openedAt, twoWeeksAgo)
        )
      ),
    db.select({ v: count() }).from(schema.leads).where(eq(schema.leads.organizationId, orgId)),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), inArray(schema.leads.status, activeStatuses))),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "customer"))),
    db
      .select({
        id: schema.campaigns.id,
        name: schema.campaigns.name,
        subject: schema.campaigns.subject,
        body: schema.campaigns.body,
        status: schema.campaigns.status,
        segmentId: schema.campaigns.segmentId,
        sentAt: schema.campaigns.sentAt,
        createdAt: schema.campaigns.createdAt,
        segmentName: schema.segments.name,
        recipients: sql<number>`count(${schema.campaignRecipients.id}) filter (where ${schema.campaignRecipients.status} in ('sent', 'delivered', 'read'))`,
        opened: sql<number>`count(${schema.campaignRecipients.openedAt})`,
      })
      .from(schema.campaigns)
      .leftJoin(schema.segments, eq(schema.campaigns.segmentId, schema.segments.id))
      .leftJoin(
        schema.campaignRecipients,
        eq(schema.campaignRecipients.campaignId, schema.campaigns.id)
      )
      .where(eq(schema.campaigns.organizationId, orgId))
      .groupBy(schema.campaigns.id, schema.segments.name)
      .orderBy(sql`${schema.campaigns.createdAt} desc`)
      .limit(50),
    db
      .select({
        month: sql<string>`to_char(date_trunc('month', coalesce(${schema.campaignRecipients.sentAt}, ${schema.campaigns.sentAt}, ${schema.campaigns.createdAt})), 'YYYY-MM')`,
        sent: sql<number>`count(${schema.campaignRecipients.id}) filter (where ${schema.campaignRecipients.status} in ('sent', 'delivered', 'read'))`,
        opened: sql<number>`count(${schema.campaignRecipients.openedAt})`,
      })
      .from(schema.campaigns)
      .leftJoin(
        schema.campaignRecipients,
        eq(schema.campaignRecipients.campaignId, schema.campaigns.id)
      )
      .where(
        and(
          eq(schema.campaigns.organizationId, orgId),
          gte(schema.campaigns.createdAt, sixMonthsAgo)
        )
      )
      .groupBy(
        sql`date_trunc('month', coalesce(${schema.campaignRecipients.sentAt}, ${schema.campaigns.sentAt}, ${schema.campaigns.createdAt}))`
      ),
  ]);

  const months: Array<{ key: string; labelMonth: number; openRate: number; sent: number }> = [];
  const cursor = new Date(sixMonthsAgo);
  for (let i = 0; i < 6; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    const row = monthlyRows.find((item) => item.month === key);
    const sent = Number(row?.sent ?? 0);
    const openedCount = Number(row?.opened ?? 0);
    months.push({
      key,
      labelMonth: cursor.getMonth(),
      openRate: rate(openedCount, sent),
      sent,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return {
    sentCampaigns: sentCampaigns.v,
    recipients: recipients.v,
    openRate: rate(opened.v, recipients.v),
    clickRate: 0,
    conversionRate: 0,
    sentCampaignsDelta: percentDelta(sentCampaignsWeek.v, sentCampaignsTwoWeeks.v),
    recipientsDelta: percentDelta(recipientsWeek.v, recipientsTwoWeeks.v),
    openRateDelta: percentDelta(openedWeek.v, openedTwoWeeks.v),
    contacts: contacts.v,
    activeLeads: activeLeads.v,
    customers: customers.v,
    campaigns: campaignRows.map((row) => ({
      ...row,
      recipients: Number(row.recipients ?? 0),
      opened: Number(row.opened ?? 0),
      openRate: rate(Number(row.opened ?? 0), Number(row.recipients ?? 0)),
      clickRate: 0,
    })),
    chart: months,
  };
}
