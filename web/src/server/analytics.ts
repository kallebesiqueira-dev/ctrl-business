import { and, count, desc, eq, gte, sql, sum } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";

/*
  Risultati (spec §17): essential, real metrics only. Every query is
  tenant-scoped; empty database → zeros, never demo numbers.
*/

export interface ResultsData {
  kpi: {
    leadsTotal: number;
    leadsQualified: number;
    customers: number;
    conversionRate: number; // 0-100
    creditsConsumed: number;
  };
  monthlyLeads: Array<{ month: string; count: number }>; // last 6 months
  sources: Array<{ kind: string; count: number }>;
  campaigns: Array<{
    name: string;
    status: string;
    sent: number;
    failed: number;
    unsubscribed: number;
  }>;
  agents: Array<{ name: string; executions: number; credits: number }>;
}

export async function getResultsData(): Promise<ResultsData> {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    [leadsTotal],
    [leadsQualified],
    [customers],
    [credits],
    monthlyRaw,
    sourcesRaw,
    campaignsRaw,
    agentsRaw,
  ] = await Promise.all([
    db.select({ v: count() }).from(schema.leads).where(eq(schema.leads.organizationId, orgId)),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "qualified"))),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "customer"))),
    db
      .select({ v: sum(schema.creditTransactions.amount) })
      .from(schema.creditTransactions)
      .where(
        and(
          eq(schema.creditTransactions.organizationId, orgId),
          eq(schema.creditTransactions.type, "consume")
        )
      ),
    db
      .select({
        month: sql<string>`to_char(date_trunc('month', ${schema.leads.createdAt}), 'YYYY-MM')`,
        count: count(),
      })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), gte(schema.leads.createdAt, sixMonthsAgo))
      )
      .groupBy(sql`date_trunc('month', ${schema.leads.createdAt})`)
      .orderBy(sql`date_trunc('month', ${schema.leads.createdAt})`),
    db
      .select({
        kind: sql<string>`coalesce(${schema.leadSources.kind}, 'manual')`,
        count: count(),
      })
      .from(schema.leads)
      .leftJoin(schema.leadSources, eq(schema.leads.sourceId, schema.leadSources.id))
      .where(eq(schema.leads.organizationId, orgId))
      .groupBy(sql`coalesce(${schema.leadSources.kind}, 'manual')`),
    db
      .select({
        name: schema.campaigns.name,
        status: schema.campaigns.status,
        sent: sql<number>`count(*) filter (where ${schema.campaignRecipients.status} = 'sent')`,
        failed: sql<number>`count(*) filter (where ${schema.campaignRecipients.status} = 'failed')`,
        unsubscribed: sql<number>`count(${schema.campaignRecipients.unsubscribedAt})`,
      })
      .from(schema.campaigns)
      .leftJoin(
        schema.campaignRecipients,
        eq(schema.campaignRecipients.campaignId, schema.campaigns.id)
      )
      .where(eq(schema.campaigns.organizationId, orgId))
      .groupBy(schema.campaigns.id)
      .orderBy(desc(schema.campaigns.createdAt))
      .limit(10),
    db
      .select({
        name: schema.aiAgents.name,
        executions: count(),
        credits: sql<number>`coalesce(sum(${schema.aiExecutions.creditsConsumed}), 0)`,
      })
      .from(schema.aiExecutions)
      .innerJoin(schema.aiAgents, eq(schema.aiExecutions.agentId, schema.aiAgents.id))
      .where(eq(schema.aiExecutions.organizationId, orgId))
      .groupBy(schema.aiAgents.id)
      .orderBy(desc(count())),
  ]);

  // Fill months with zero so the chart always shows a 6-month axis.
  const months: Array<{ month: string; count: number }> = [];
  const cursor = new Date(sixMonthsAgo);
  for (let i = 0; i < 6; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      month: key,
      count: Number(monthlyRaw.find((r) => r.month === key)?.count ?? 0),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  const total = leadsTotal.v;
  return {
    kpi: {
      leadsTotal: total,
      leadsQualified: leadsQualified.v,
      customers: customers.v,
      conversionRate: total > 0 ? Math.round((customers.v / total) * 100) : 0,
      creditsConsumed: Math.abs(Number(credits.v ?? 0)),
    },
    monthlyLeads: months,
    sources: sourcesRaw.map((s) => ({ kind: s.kind, count: Number(s.count) })),
    campaigns: campaignsRaw.map((c) => ({
      name: c.name,
      status: c.status,
      sent: Number(c.sent),
      failed: Number(c.failed),
      unsubscribed: Number(c.unsubscribed),
    })),
    agents: agentsRaw.map((a) => ({
      name: a.name,
      executions: Number(a.executions),
      credits: Number(a.credits),
    })),
  };
}
