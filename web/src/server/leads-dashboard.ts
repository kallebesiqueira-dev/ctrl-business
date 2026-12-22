import { and, count, desc, eq, gte, inArray } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import type { LeadStatus } from "./leads";

export const PIPELINE_COLUMNS = [
  { key: "new", statuses: ["new", "to_verify"] },
  { key: "qualification", statuses: ["qualified", "contacted"] },
  { key: "proposal", statuses: ["interested"] },
  { key: "negotiation", statuses: ["negotiation"] },
  { key: "customer", statuses: ["customer"] },
] as const;

export type PipelineColumnKey = (typeof PIPELINE_COLUMNS)[number]["key"];

function percentDelta(current: number, previousWindow: number) {
  const previousOnly = Math.max(0, previousWindow - current);
  if (previousOnly === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previousOnly) / previousOnly) * 100);
}

export async function getLeadsDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const now = new Date();

  const activeStatuses: LeadStatus[] = [
    "new",
    "to_verify",
    "qualified",
    "contacted",
    "interested",
    "negotiation",
  ];
  const opportunityStatuses: LeadStatus[] = ["interested", "negotiation"];

  const [
    [total],
    [active],
    [customers],
    [opportunities],
    [negotiation],
    [totalWeek],
    [totalTwoWeeks],
    [activeWeek],
    [activeTwoWeeks],
    [customersWeek],
    [customersTwoWeeks],
    [opportunitiesWeek],
    [opportunitiesTwoWeeks],
    pipelineLeads,
    activities,
    upcomingEvents,
  ] = await Promise.all([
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
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), inArray(schema.leads.status, opportunityStatuses))
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "negotiation"))),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), gte(schema.leads.createdAt, weekAgo))),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), gte(schema.leads.createdAt, twoWeeksAgo))),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, activeStatuses),
          gte(schema.leads.updatedAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, activeStatuses),
          gte(schema.leads.updatedAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          eq(schema.leads.status, "customer"),
          gte(schema.leads.updatedAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          eq(schema.leads.status, "customer"),
          gte(schema.leads.updatedAt, twoWeeksAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, opportunityStatuses),
          gte(schema.leads.updatedAt, weekAgo)
        )
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(
          eq(schema.leads.organizationId, orgId),
          inArray(schema.leads.status, opportunityStatuses),
          gte(schema.leads.updatedAt, twoWeeksAgo)
        )
      ),
    db
      .select({
        id: schema.leads.id,
        companyName: schema.leads.companyName,
        industry: schema.leads.industry,
        status: schema.leads.status,
        score: schema.leads.score,
        city: schema.leads.city,
      })
      .from(schema.leads)
      .where(eq(schema.leads.organizationId, orgId))
      .orderBy(desc(schema.leads.updatedAt))
      .limit(200),
    db
      .select({
        id: schema.leadActivities.id,
        type: schema.leadActivities.type,
        createdAt: schema.leadActivities.createdAt,
        leadId: schema.leadActivities.leadId,
        companyName: schema.leads.companyName,
      })
      .from(schema.leadActivities)
      .innerJoin(schema.leads, eq(schema.leadActivities.leadId, schema.leads.id))
      .where(eq(schema.leadActivities.organizationId, orgId))
      .orderBy(desc(schema.leadActivities.createdAt))
      .limit(6),
    db
      .select({
        id: schema.calendarEvents.id,
        title: schema.calendarEvents.title,
        startsAt: schema.calendarEvents.startsAt,
        leadId: schema.calendarEvents.leadId,
      })
      .from(schema.calendarEvents)
      .where(
        and(eq(schema.calendarEvents.organizationId, orgId), gte(schema.calendarEvents.startsAt, now))
      )
      .orderBy(schema.calendarEvents.startsAt)
      .limit(6),
  ]);

  return {
    total: total.v,
    active: active.v,
    customers: customers.v,
    opportunities: opportunities.v,
    negotiationCount: negotiation.v,
    totalDelta: percentDelta(totalWeek.v, totalTwoWeeks.v),
    activeDelta: percentDelta(activeWeek.v, activeTwoWeeks.v),
    customersDelta: percentDelta(customersWeek.v, customersTwoWeeks.v),
    opportunitiesDelta: percentDelta(opportunitiesWeek.v, opportunitiesTwoWeeks.v),
    pipelineLeads,
    activities,
    upcomingEvents,
  };
}
