import { and, count, desc, eq, gte, inArray, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import { getCreditBalance } from "./credits";

/* Real per-organization counters for the Home dashboard — no fake data. */
export async function getHomeStats() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;

  const [[leadsTotal], [leadsQualified], [customers], credits] = await Promise.all([
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(eq(schema.leads.organizationId, orgId)),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "qualified"))
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "customer"))
      ),
    getCreditBalance(orgId),
  ]);

  return {
    leadsTotal: leadsTotal.v,
    leadsQualified: leadsQualified.v,
    customers: customers.v,
    credits,
  };
}

export async function getUnreadInboundCount() {
  const ctx = await requireOrg();
  const db = getDb();
  const [row] = await db
    .select({ v: count() })
    .from(schema.messages)
    .where(
      and(
        eq(schema.messages.organizationId, ctx.organizationId),
        eq(schema.messages.direction, "inbound"),
        ne(schema.messages.status, "read")
      )
    );
  return row.v;
}

export async function getHomeDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const [
    stats,
    [organization],
    qualifiedLeads,
    [qualifiedThisWeek],
    [qualifiedPrevWeek],
    [weeklyDeals],
    [prevWeeklyDeals],
    campaigns,
    unreadMessages,
  ] = await Promise.all([
    getHomeStats(),
    db
      .select({
        name: schema.organizations.name,
        country: schema.organizations.country,
        slug: schema.organizations.slug,
      })
      .from(schema.organizations)
      .where(eq(schema.organizations.id, orgId))
      .limit(1),
    db
      .select({
        id: schema.leads.id,
        companyName: schema.leads.companyName,
      })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "qualified"))
      )
      .orderBy(desc(schema.leads.updatedAt))
      .limit(8),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          eq(schema.leads.status, "qualified"),
          gte(schema.leads.updatedAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          eq(schema.leads.status, "qualified"),
          gte(schema.leads.updatedAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, ["negotiation", "customer"]),
          gte(schema.leads.updatedAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, ["negotiation", "customer"]),
          gte(schema.leads.updatedAt, twoWeeksAgo)
        )
      ),
    db
      .select({
        id: schema.campaigns.id,
        name: schema.campaigns.name,
        status: schema.campaigns.status,
      })
      .from(schema.campaigns)
      .where(eq(schema.campaigns.organizationId, orgId))
      .orderBy(desc(schema.campaigns.updatedAt))
      .limit(12),
    getUnreadInboundCount(),
  ]);

  const activeCampaign =
    campaigns.find((campaign) =>
      ["sending", "scheduled", "paused"].includes(campaign.status)
    ) ??
    campaigns[0] ??
    null;

  let campaignProgress = 0;
  if (activeCampaign) {
    const [[total], [sent]] = await Promise.all([
      db
        .select({ v: count() })
        .from(schema.campaignRecipients)
        .where(eq(schema.campaignRecipients.campaignId, activeCampaign.id)),
      db
        .select({ v: count() })
        .from(schema.campaignRecipients)
        .where(
          and(
            eq(schema.campaignRecipients.campaignId, activeCampaign.id),
            inArray(schema.campaignRecipients.status, ["sent", "delivered", "read"])
          )
        ),
    ]);
    if (total.v > 0) {
      campaignProgress = Math.round((sent.v / total.v) * 100);
    } else if (activeCampaign.status === "sent") {
      campaignProgress = 100;
    }
  }

  const qualifiedPrevOnly = Math.max(0, qualifiedPrevWeek.v - qualifiedThisWeek.v);
  const qualifiedDelta =
    qualifiedPrevOnly === 0
      ? qualifiedThisWeek.v > 0
        ? 100
        : 0
      : Math.round(((qualifiedThisWeek.v - qualifiedPrevOnly) / qualifiedPrevOnly) * 100);

  const dealsPrevOnly = Math.max(0, prevWeeklyDeals.v - weeklyDeals.v);

  return {
    ...stats,
    organizationName: organization?.name ?? ctx.userName,
    organizationCountry: organization?.country ?? null,
    organizationSlug: organization?.slug ?? null,
    qualifiedLeads,
    qualifiedThisWeek: qualifiedThisWeek.v,
    qualifiedDelta,
    weeklyDeals: weeklyDeals.v,
    weeklyDealsDelta: weeklyDeals.v - dealsPrevOnly,
    activeCampaign,
    campaignProgress,
    unreadMessages,
  };
}
