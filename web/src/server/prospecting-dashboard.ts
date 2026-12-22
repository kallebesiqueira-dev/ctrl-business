import { and, count, desc, eq, gte, inArray } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";

const CONTACTED_STATUSES = [
  "contacted",
  "interested",
  "negotiation",
  "customer",
] as const;

function percentDelta(current: number, previousWindow: number) {
  const previousOnly = Math.max(0, previousWindow - current);
  if (previousOnly === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previousOnly) / previousOnly) * 100);
}

export async function getProspectingDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const [
    [found],
    [qualified],
    [contacted],
    [replies],
    [foundThisWeek],
    [foundTwoWeeks],
    [qualifiedThisWeek],
    [qualifiedTwoWeeks],
    [contactedThisWeek],
    [contactedTwoWeeks],
    [repliesThisWeek],
    [repliesTwoWeeks],
    latestLeads,
  ] = await Promise.all([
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
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, [...CONTACTED_STATUSES])
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.messages.direction, "inbound")
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), gte(schema.leads.createdAt, weekAgo))
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), gte(schema.leads.createdAt, twoWeeksAgo))
      ),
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
          inArray(schema.leads.status, [...CONTACTED_STATUSES]),
          gte(schema.leads.updatedAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, [...CONTACTED_STATUSES]),
          gte(schema.leads.updatedAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.messages.direction, "inbound"),
          gte(schema.messages.createdAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.messages)
      .where(
        and(
          eq(schema.messages.organizationId, orgId),
          eq(schema.messages.direction, "inbound"),
          gte(schema.messages.createdAt, twoWeeksAgo)
        )
      ),
    db
      .select({
        id: schema.leads.id,
        companyName: schema.leads.companyName,
        industry: schema.leads.industry,
        city: schema.leads.city,
        country: schema.leads.country,
        status: schema.leads.status,
        score: schema.leads.score,
        email: schema.leads.email,
      })
      .from(schema.leads)
      .where(eq(schema.leads.organizationId, orgId))
      .orderBy(desc(schema.leads.createdAt))
      .limit(5),
  ]);

  return {
    found: found.v,
    qualified: qualified.v,
    contacted: contacted.v,
    replies: replies.v,
    foundDelta: percentDelta(foundThisWeek.v, foundTwoWeeks.v),
    qualifiedDelta: percentDelta(qualifiedThisWeek.v, qualifiedTwoWeeks.v),
    contactedDelta: percentDelta(contactedThisWeek.v, contactedTwoWeeks.v),
    repliesDelta: percentDelta(repliesThisWeek.v, repliesTwoWeeks.v),
    latestLeads,
  };
}
