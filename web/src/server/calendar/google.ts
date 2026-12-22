import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { decryptSecret, encryptSecret } from "../crypto";

/*
  Google Calendar REST client (spec §14). OAuth tokens are stored
  AES-GCM-encrypted; Google passwords are never seen or stored.
*/

export class CalendarNotConnectedError extends Error {
  constructor() {
    super("CALENDAR_NOT_CONNECTED");
  }
}

export class CalendarNotConfiguredError extends Error {
  constructor() {
    super("CALENDAR_NOT_CONFIGURED");
  }
}

const SCOPES = "openid email https://www.googleapis.com/auth/calendar.events";

export function googleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function redirectUri(): string {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  return `${base}/api/google-calendar/callback`;
}

export function buildAuthUrl(state: string): string {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new CalendarNotConfiguredError();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: SCOPES,
    access_type: "offline",
    prompt: "consent",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

export async function exchangeCode(code: string): Promise<{
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new CalendarNotConfiguredError();

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`Google token exchange failed: ${res.status}`);
  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  };
}

export async function saveConnection(args: {
  organizationId: string;
  userId: string;
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}) {
  const db = getDb();
  const values = {
    encryptedAccessToken: encryptSecret(args.accessToken),
    encryptedRefreshToken: args.refreshToken ? encryptSecret(args.refreshToken) : null,
    tokenExpiresAt: new Date(Date.now() + args.expiresIn * 1000),
    calendarId: "primary",
    updatedAt: new Date(),
  };

  const [existing] = await db
    .select({
      id: schema.calendarConnections.id,
      refresh: schema.calendarConnections.encryptedRefreshToken,
    })
    .from(schema.calendarConnections)
    .where(
      and(
        eq(schema.calendarConnections.organizationId, args.organizationId),
        eq(schema.calendarConnections.userId, args.userId)
      )
    )
    .limit(1);

  if (existing) {
    await db
      .update(schema.calendarConnections)
      .set({
        ...values,
        // keep the old refresh token if Google didn't return a new one
        encryptedRefreshToken: values.encryptedRefreshToken ?? existing.refresh,
      })
      .where(eq(schema.calendarConnections.id, existing.id));
  } else {
    await db.insert(schema.calendarConnections).values({
      organizationId: args.organizationId,
      userId: args.userId,
      provider: "google",
      ...values,
    });
  }
}

async function getValidAccessToken(
  connection: typeof schema.calendarConnections.$inferSelect
): Promise<string> {
  const db = getDb();
  const expired =
    !connection.tokenExpiresAt ||
    connection.tokenExpiresAt.getTime() < Date.now() + 60_000;

  if (!expired && connection.encryptedAccessToken) {
    return decryptSecret(connection.encryptedAccessToken);
  }

  if (!connection.encryptedRefreshToken) throw new CalendarNotConnectedError();
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new CalendarNotConfiguredError();

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: decryptSecret(connection.encryptedRefreshToken),
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new CalendarNotConnectedError();
  const data = (await res.json()) as { access_token: string; expires_in: number };

  await db
    .update(schema.calendarConnections)
    .set({
      encryptedAccessToken: encryptSecret(data.access_token),
      tokenExpiresAt: new Date(Date.now() + data.expires_in * 1000),
      updatedAt: new Date(),
    })
    .where(eq(schema.calendarConnections.id, connection.id));

  return data.access_token;
}

export async function getConnection(organizationId: string, userId: string) {
  const db = getDb();
  const [connection] = await db
    .select()
    .from(schema.calendarConnections)
    .where(
      and(
        eq(schema.calendarConnections.organizationId, organizationId),
        eq(schema.calendarConnections.userId, userId)
      )
    )
    .limit(1);
  return connection ?? null;
}

export interface GoogleEvent {
  id: string;
  summary?: string;
  description?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  hangoutLink?: string;
}

export async function listGoogleEvents(
  connection: typeof schema.calendarConnections.$inferSelect,
  timeMin: Date,
  timeMax: Date
): Promise<GoogleEvent[]> {
  const token = await getValidAccessToken(connection);
  const params = new URLSearchParams({
    timeMin: timeMin.toISOString(),
    timeMax: timeMax.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "250",
  });
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`,
    { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
  );
  if (!res.ok) throw new Error(`Google Calendar list failed: ${res.status}`);
  const data = (await res.json()) as { items?: GoogleEvent[] };
  return data.items ?? [];
}

export async function createGoogleEvent(
  connection: typeof schema.calendarConnections.$inferSelect,
  args: { title: string; startsAt: Date; endsAt: Date; withMeet: boolean }
): Promise<GoogleEvent> {
  const token = await getValidAccessToken(connection);
  const body: Record<string, unknown> = {
    summary: args.title,
    start: { dateTime: args.startsAt.toISOString() },
    end: { dateTime: args.endsAt.toISOString() },
  };
  if (args.withMeet) {
    body.conferenceData = {
      createRequest: {
        requestId: crypto.randomUUID(),
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    };
  }
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) throw new Error(`Google Calendar create failed: ${res.status}`);
  return (await res.json()) as GoogleEvent;
}

export async function updateGoogleEvent(
  connection: typeof schema.calendarConnections.$inferSelect,
  eventId: string,
  args: { title: string; startsAt: Date; endsAt: Date; withMeet: boolean }
): Promise<GoogleEvent> {
  const token = await getValidAccessToken(connection);
  const body: Record<string, unknown> = {
    summary: args.title,
    start: { dateTime: args.startsAt.toISOString() },
    end: { dateTime: args.endsAt.toISOString() },
  };
  if (args.withMeet) {
    body.conferenceData = {
      createRequest: {
        requestId: crypto.randomUUID(),
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    };
  }
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}?conferenceDataVersion=1`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );
  if (!res.ok) throw new Error(`Google Calendar update failed: ${res.status}`);
  return (await res.json()) as GoogleEvent;
}

export async function deleteGoogleEvent(
  connection: typeof schema.calendarConnections.$inferSelect,
  eventId: string
): Promise<void> {
  const token = await getValidAccessToken(connection);
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok && res.status !== 404 && res.status !== 410) {
    throw new Error(`Google Calendar delete failed: ${res.status}`);
  }
}
