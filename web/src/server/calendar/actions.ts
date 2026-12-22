"use server";

import { and, eq, gte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireOrg } from "../context";
import {
  getConnection,
  listGoogleEvents,
  createGoogleEvent,
  updateGoogleEvent,
  deleteGoogleEvent,
  googleOAuthConfigured,
  CalendarNotConnectedError,
} from "./google";

export async function getCalendarState() {
  const ctx = await requireOrg();
  const connection = await getConnection(ctx.organizationId, ctx.userId);

  if (!connection) {
    return {
      configured: googleOAuthConfigured(),
      connected: false as const,
      events: [],
    };
  }

  // Local mirror of upcoming linked appointments.
  const db = getDb();
  const localEvents = await db
    .select({
      id: schema.calendarEvents.id,
      title: schema.calendarEvents.title,
      startsAt: schema.calendarEvents.startsAt,
      endsAt: schema.calendarEvents.endsAt,
      meetUrl: schema.calendarEvents.meetUrl,
      leadId: schema.calendarEvents.leadId,
      leadName: schema.leads.companyName,
    })
    .from(schema.calendarEvents)
    .leftJoin(schema.leads, eq(schema.calendarEvents.leadId, schema.leads.id))
    .where(
      and(
        eq(schema.calendarEvents.organizationId, ctx.organizationId),
        gte(schema.calendarEvents.startsAt, new Date(Date.now() - 24 * 3600_000))
      )
    )
    .orderBy(schema.calendarEvents.startsAt)
    .limit(100);

  // Google is the source of truth for the agenda view (next 31 days).
  let googleEvents: Array<{
    id: string;
    title: string;
    startsAt: string;
    endsAt: string;
    meetUrl: string | null;
  }> = [];
  let connectionError = false;
  try {
    const now = new Date();
    const horizon = new Date(now.getTime() + 31 * 24 * 3600_000);
    const items = await listGoogleEvents(connection, now, horizon);
    googleEvents = items
      .filter((e) => e.start?.dateTime || e.start?.date)
      .map((e) => ({
        id: e.id,
        title: e.summary ?? "(senza titolo)",
        startsAt: e.start?.dateTime ?? `${e.start?.date}T00:00:00Z`,
        endsAt: e.end?.dateTime ?? `${e.end?.date}T00:00:00Z`,
        meetUrl: e.hangoutLink ?? null,
      }));
  } catch {
    connectionError = true;
  }

  return {
    configured: true,
    connected: true as const,
    connectionError,
    events: googleEvents,
    localEvents,
  };
}

const appointmentFieldsSchema = z.object({
  title: z.string().trim().min(1).max(200),
  startsAt: z.coerce.date(),
  durationMinutes: z.coerce.number().int().min(15).max(480),
  leadId: z.string().uuid().optional(),
  withMeet: z.boolean().default(false),
});

const createAppointmentSchema = appointmentFieldsSchema;

export type CreateAppointmentResult =
  | { ok: true; meetUrl: string | null }
  | { ok: false; error: "NOT_CONNECTED" | "CREATE_FAILED" | "LEAD_NOT_FOUND" };

export type UpdateAppointmentResult =
  | { ok: true; meetUrl: string | null }
  | {
      ok: false;
      error: "NOT_CONNECTED" | "UPDATE_FAILED" | "LEAD_NOT_FOUND" | "NOT_FOUND";
    };

export type DeleteAppointmentResult =
  | { ok: true }
  | { ok: false; error: "NOT_CONNECTED" | "DELETE_FAILED" | "NOT_FOUND" };

async function assertLeadInOrg(leadId: string | undefined, organizationId: string) {
  if (!leadId) return true;
  const db = getDb();
  const [lead] = await db
    .select({ id: schema.leads.id })
    .from(schema.leads)
    .where(and(eq(schema.leads.id, leadId), eq(schema.leads.organizationId, organizationId)))
    .limit(1);
  return Boolean(lead);
}

export async function createAppointment(
  input: z.input<typeof createAppointmentSchema>
): Promise<CreateAppointmentResult> {
  const ctx = await requireOrg();
  const data = createAppointmentSchema.parse(input);
  const db = getDb();

  const connection = await getConnection(ctx.organizationId, ctx.userId);
  if (!connection) return { ok: false, error: "NOT_CONNECTED" };

  if (!(await assertLeadInOrg(data.leadId, ctx.organizationId))) {
    return { ok: false, error: "LEAD_NOT_FOUND" };
  }

  const endsAt = new Date(data.startsAt.getTime() + data.durationMinutes * 60_000);

  try {
    const event = await createGoogleEvent(connection, {
      title: data.title,
      startsAt: data.startsAt,
      endsAt,
      withMeet: data.withMeet,
    });

    await db.insert(schema.calendarEvents).values({
      organizationId: ctx.organizationId,
      connectionId: connection.id,
      leadId: data.leadId ?? null,
      externalEventId: event.id,
      title: data.title,
      startsAt: data.startsAt,
      endsAt,
      meetUrl: event.hangoutLink ?? null,
    });

    if (data.leadId) {
      await db.insert(schema.leadActivities).values({
        organizationId: ctx.organizationId,
        leadId: data.leadId,
        userId: ctx.userId,
        type: "appointment",
        payload: { title: data.title, startsAt: data.startsAt.toISOString() },
      });
    }

    revalidatePath("/app/calendar");
    return { ok: true, meetUrl: event.hangoutLink ?? null };
  } catch (err) {
    if (err instanceof CalendarNotConnectedError)
      return { ok: false, error: "NOT_CONNECTED" };
    return { ok: false, error: "CREATE_FAILED" };
  }
}

const updateAppointmentSchema = appointmentFieldsSchema.extend({
  eventId: z.string().trim().min(1).max(256),
});

export async function updateAppointment(
  input: z.input<typeof updateAppointmentSchema>
): Promise<UpdateAppointmentResult> {
  const ctx = await requireOrg();
  const data = updateAppointmentSchema.parse(input);
  const db = getDb();

  const connection = await getConnection(ctx.organizationId, ctx.userId);
  if (!connection) return { ok: false, error: "NOT_CONNECTED" };

  if (!(await assertLeadInOrg(data.leadId, ctx.organizationId))) {
    return { ok: false, error: "LEAD_NOT_FOUND" };
  }

  const endsAt = new Date(data.startsAt.getTime() + data.durationMinutes * 60_000);

  const [local] = await db
    .select()
    .from(schema.calendarEvents)
    .where(
      and(
        eq(schema.calendarEvents.organizationId, ctx.organizationId),
        eq(schema.calendarEvents.externalEventId, data.eventId)
      )
    )
    .limit(1);

  const googleId = local?.externalEventId ?? data.eventId;

  try {
    const event = await updateGoogleEvent(connection, googleId, {
      title: data.title,
      startsAt: data.startsAt,
      endsAt,
      withMeet: data.withMeet,
    });

    if (local) {
      await db
        .update(schema.calendarEvents)
        .set({
          title: data.title,
          startsAt: data.startsAt,
          endsAt,
          leadId: data.leadId ?? null,
          meetUrl: event.hangoutLink ?? local.meetUrl,
        })
        .where(eq(schema.calendarEvents.id, local.id));
    } else {
      await db.insert(schema.calendarEvents).values({
        organizationId: ctx.organizationId,
        connectionId: connection.id,
        leadId: data.leadId ?? null,
        externalEventId: event.id,
        title: data.title,
        startsAt: data.startsAt,
        endsAt,
        meetUrl: event.hangoutLink ?? null,
      });
    }

    revalidatePath("/app/calendar");
    return { ok: true, meetUrl: event.hangoutLink ?? local?.meetUrl ?? null };
  } catch (err) {
    if (err instanceof CalendarNotConnectedError)
      return { ok: false, error: "NOT_CONNECTED" };
    return { ok: false, error: "UPDATE_FAILED" };
  }
}

export async function deleteAppointment(eventId: string): Promise<DeleteAppointmentResult> {
  const ctx = await requireOrg();
  const id = z.string().trim().min(1).max(256).parse(eventId);
  const db = getDb();

  const connection = await getConnection(ctx.organizationId, ctx.userId);
  if (!connection) return { ok: false, error: "NOT_CONNECTED" };

  const [local] = await db
    .select()
    .from(schema.calendarEvents)
    .where(
      and(
        eq(schema.calendarEvents.organizationId, ctx.organizationId),
        eq(schema.calendarEvents.externalEventId, id)
      )
    )
    .limit(1);

  const googleId = local?.externalEventId ?? id;

  try {
    await deleteGoogleEvent(connection, googleId);
    if (local) {
      await db
        .delete(schema.calendarEvents)
        .where(
          and(
            eq(schema.calendarEvents.id, local.id),
            eq(schema.calendarEvents.organizationId, ctx.organizationId)
          )
        );
    }
    revalidatePath("/app/calendar");
    return { ok: true };
  } catch (err) {
    if (err instanceof CalendarNotConnectedError)
      return { ok: false, error: "NOT_CONNECTED" };
    return { ok: false, error: "DELETE_FAILED" };
  }
}

export async function syncCalendar() {
  await requireOrg();
  revalidatePath("/app/calendar");
}

export async function disconnectCalendar() {
  const ctx = await requireOrg();
  const db = getDb();
  await db
    .delete(schema.calendarConnections)
    .where(
      and(
        eq(schema.calendarConnections.organizationId, ctx.organizationId),
        eq(schema.calendarConnections.userId, ctx.userId)
      )
    );
  revalidatePath("/app/calendar");
}
