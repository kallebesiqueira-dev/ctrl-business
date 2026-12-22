import { and, eq, gte, lte } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { computeCalendarKpis } from "@/lib/calendar-kpis";
import { requireOrg } from "./context";
import {
  getConnection,
  googleOAuthConfigured,
  listGoogleEvents,
} from "./calendar/google";

export type CalendarDashboardEvent = {
  id: string;
  title: string;
  description: string | null;
  startsAt: string;
  endsAt: string;
  meetUrl: string | null;
  htmlLink: string | null;
  leadId: string | null;
  leadName: string | null;
};

function googleInstant(value?: { dateTime?: string; date?: string }) {
  if (value?.dateTime) return value.dateTime;
  if (value?.date) return `${value.date}T00:00:00`;
  return null;
}

export async function getCalendarDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const now = new Date();
  const rangeStart = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  const rangeEnd = new Date(now.getFullYear(), now.getMonth() + 4, 0, 23, 59, 59);

  const [connection, localRows, leads] = await Promise.all([
    getConnection(ctx.organizationId, ctx.userId),
    db
      .select({
        id: schema.calendarEvents.id,
        title: schema.calendarEvents.title,
        startsAt: schema.calendarEvents.startsAt,
        endsAt: schema.calendarEvents.endsAt,
        meetUrl: schema.calendarEvents.meetUrl,
        leadId: schema.calendarEvents.leadId,
        leadName: schema.leads.companyName,
        externalEventId: schema.calendarEvents.externalEventId,
      })
      .from(schema.calendarEvents)
      .leftJoin(schema.leads, eq(schema.calendarEvents.leadId, schema.leads.id))
      .where(
        and(
          eq(schema.calendarEvents.organizationId, ctx.organizationId),
          gte(schema.calendarEvents.startsAt, rangeStart),
          lte(schema.calendarEvents.startsAt, rangeEnd)
        )
      )
      .orderBy(schema.calendarEvents.startsAt),
    db
      .select({ id: schema.leads.id, companyName: schema.leads.companyName })
      .from(schema.leads)
      .where(eq(schema.leads.organizationId, ctx.organizationId))
      .orderBy(schema.leads.companyName)
      .limit(200),
  ]);

  const localByExternal = new Map(
    localRows
      .filter((row) => row.externalEventId)
      .map((row) => [row.externalEventId as string, row])
  );

  let connectionError = false;
  const events: CalendarDashboardEvent[] = [];

  if (connection) {
    try {
      const items = await listGoogleEvents(connection, rangeStart, rangeEnd);
      for (const item of items) {
        const startsAt = googleInstant(item.start);
        const endsAt = googleInstant(item.end);
        if (!startsAt || !endsAt) continue;
        const local = localByExternal.get(item.id);
        events.push({
          id: item.id,
          title: item.summary ?? local?.title ?? "(senza titolo)",
          description: item.description?.trim() || null,
          startsAt,
          endsAt,
          meetUrl: item.hangoutLink ?? local?.meetUrl ?? null,
          htmlLink: item.htmlLink ?? null,
          leadId: local?.leadId ?? null,
          leadName: local?.leadName ?? null,
        });
        localByExternal.delete(item.id);
      }
    } catch {
      connectionError = true;
    }
  }

  for (const row of localRows) {
    if (row.externalEventId && events.some((event) => event.id === row.externalEventId)) {
      continue;
    }
    if (connection && !connectionError && row.externalEventId) continue;
    events.push({
      id: row.externalEventId ?? row.id,
      title: row.title,
      description: null,
      startsAt: row.startsAt.toISOString(),
      endsAt: row.endsAt.toISOString(),
      meetUrl: row.meetUrl,
      htmlLink: null,
      leadId: row.leadId,
      leadName: row.leadName,
    });
  }

  events.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

  return {
    configured: googleOAuthConfigured(),
    connected: Boolean(connection),
    connectionError,
    todayIso: now.toISOString(),
    events,
    leads,
    kpis: computeCalendarKpis(events, now),
  };
}
