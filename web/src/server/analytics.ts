import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import { segmentFilterSchema, type SegmentFilter } from "./segment-filter";
import { filterConditions } from "./segment-query";

/*
  Risultati (spec §17): essential, real metrics only. Every query is
  tenant-scoped; empty database → zeros, never demo numbers.
*/

export interface ResultsData {
  segmentName: string | null;
  kpi: {
    leadsTotal: number;
    customers: number;
    conversionRate: number;
    revenue: number;
  };
  monthlyLeads: Array<{ month: string; count: number }>;
  sources: Array<{ kind: string; count: number; percent: number }>;
  campaigns: Array<{
    name: string;
    leads: number;
    conversionRate: number;
    result: number;
  }>;
  monthlyCustomers: number;
}

function rate(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}

const SOURCE_CHANNELS = ["email", "whatsapp", "website", "ads", "manual", "other"] as const;

function sourceChannel(kind: string): (typeof SOURCE_CHANNELS)[number] {
  switch (kind) {
    case "email":
    case "email_marketing":
    case "campaign":
      return "email";
    case "whatsapp":
      return "whatsapp";
    case "website":
    case "form":
    case "web":
      return "website";
    case "ads":
    case "advertising":
    case "google_ads":
      return "ads";
    case "manual":
      return "manual";
    case "import":
    case "other":
      return "other";
    default:
      return "other";
  }
}

function structuredSources(
  rows: Array<{ kind: string; count: number }>,
  total: number
) {
  const counts = Object.fromEntries(SOURCE_CHANNELS.map((kind) => [kind, 0])) as Record<
    (typeof SOURCE_CHANNELS)[number],
    number
  >;
  for (const row of rows) {
    counts[sourceChannel(row.kind)] += row.count;
  }
  return SOURCE_CHANNELS.map((kind) => ({
    kind,
    count: counts[kind],
    percent: rate(counts[kind], total),
  }));
}

export async function getResultsData(segmentId?: string): Promise<ResultsData> {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;

  let filter: SegmentFilter = {};
  let segmentName: string | null = null;
  if (segmentId) {
    const [segment] = await db
      .select()
      .from(schema.segments)
      .where(and(eq(schema.segments.id, segmentId), eq(schema.segments.organizationId, orgId)))
      .limit(1);
    if (segment) {
      const parsed = segmentFilterSchema.safeParse(segment.filter ?? {});
      filter = parsed.success ? parsed.data : {};
      segmentName = segment.name;
    }
  }

  const leadWhere = and(...filterConditions(orgId, filter));
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const campaignWhere = segmentId
    ? and(eq(schema.campaigns.organizationId, orgId), eq(schema.campaigns.segmentId, segmentId))
    : eq(schema.campaigns.organizationId, orgId);

  const [[leadsTotal], [customers], [monthlyCustomers], monthlyRaw, sourcesRaw, campaignsRaw] =
    await Promise.all([
      db.select({ v: count() }).from(schema.leads).where(leadWhere),
      db
        .select({ v: count() })
        .from(schema.leads)
        .where(and(leadWhere, eq(schema.leads.status, "customer"))),
      db
        .select({ v: count() })
        .from(schema.leads)
        .where(
          and(leadWhere, eq(schema.leads.status, "customer"), gte(schema.leads.updatedAt, monthStart))
        ),
      db
        .select({
          month: sql<string>`to_char(date_trunc('month', ${schema.leads.createdAt}), 'YYYY-MM')`,
          count: count(),
        })
        .from(schema.leads)
        .where(and(leadWhere, gte(schema.leads.createdAt, sixMonthsAgo)))
        .groupBy(sql`date_trunc('month', ${schema.leads.createdAt})`)
        .orderBy(sql`date_trunc('month', ${schema.leads.createdAt})`),
      db
        .select({
          kind: sql<string>`coalesce(${schema.leadSources.kind}, 'manual')`,
          count: count(),
        })
        .from(schema.leads)
        .leftJoin(schema.leadSources, eq(schema.leads.sourceId, schema.leadSources.id))
        .where(leadWhere)
        .groupBy(sql`coalesce(${schema.leadSources.kind}, 'manual')`),
      db
        .select({
          name: schema.campaigns.name,
          leads: sql<number>`count(${schema.campaignRecipients.id})`,
          opened: sql<number>`count(${schema.campaignRecipients.openedAt})`,
        })
        .from(schema.campaigns)
        .leftJoin(
          schema.campaignRecipients,
          eq(schema.campaignRecipients.campaignId, schema.campaigns.id)
        )
        .where(campaignWhere)
        .groupBy(schema.campaigns.id)
        .orderBy(desc(schema.campaigns.createdAt))
        .limit(10),
    ]);

  const months: Array<{ month: string; count: number }> = [];
  const cursor = new Date(sixMonthsAgo);
  for (let i = 0; i < 6; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      month: key,
      count: Number(monthlyRaw.find((row) => row.month === key)?.count ?? 0),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  const total = leadsTotal.v;
  return {
    segmentName,
    kpi: {
      leadsTotal: total,
      customers: customers.v,
      conversionRate: rate(customers.v, total),
      revenue: 0,
    },
    monthlyLeads: months,
    sources: structuredSources(
      sourcesRaw.map((source) => ({ kind: source.kind, count: Number(source.count) })),
      total
    ),
    campaigns: campaignsRaw.map((campaign) => {
      const leads = Number(campaign.leads ?? 0);
      const opened = Number(campaign.opened ?? 0);
      return {
        name: campaign.name,
        leads,
        conversionRate: rate(opened, leads),
        result: 0,
      };
    }),
    monthlyCustomers: monthlyCustomers.v,
  };
}
