import { NextRequest, NextResponse } from "next/server";
import { and, eq, ilike } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { rateLimit } from "@/server/rate-limit";

/*
  WhatsApp Business Platform webhook (Meta Cloud API).
  GET  — subscription verification (hub.challenge echo).
  POST — inbound messages: matched to the lead by phone number and
         stored in the org's conversation thread.

  NOTE (documented limitation): the current setup assumes one WhatsApp
  Business number for the platform. Inbound routing is by lead phone;
  if no single owning organization can be determined, the event is
  acknowledged but not stored (no cross-tenant leakage).
*/

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (
    verifyToken &&
    sp.get("hub.mode") === "subscribe" &&
    sp.get("hub.verify_token") === verifyToken
  ) {
    return new NextResponse(sp.get("hub.challenge") ?? "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

interface InboundMessage {
  from: string;
  id: string;
  text?: { body: string };
  type: string;
}

export async function POST(req: NextRequest) {
  if (!process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse("Not configured", { status: 404 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`wa:${ip}`, 120, 60_000).allowed) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const payload = (await req.json().catch(() => null)) as {
    entry?: Array<{
      changes?: Array<{ value?: { messages?: InboundMessage[] } }>;
    }>;
  } | null;
  if (!payload?.entry) return NextResponse.json({ ok: true });

  const db = getDb();
  const messages =
    payload.entry.flatMap((e) =>
      (e.changes ?? []).flatMap((c) => c.value?.messages ?? [])
    ) ?? [];

  for (const msg of messages) {
    if (msg.type !== "text" || !msg.text?.body) continue;
    const digits = msg.from.replace(/[^0-9]/g, "");
    if (digits.length < 6) continue;

    // Match the sender to exactly one lead (last 9 digits, tolerant of prefixes).
    const candidates = await db
      .select({
        id: schema.leads.id,
        organizationId: schema.leads.organizationId,
      })
      .from(schema.leads)
      .where(ilike(schema.leads.phone, `%${digits.slice(-9)}%`))
      .limit(2);
    if (candidates.length !== 1) continue; // ambiguous or unknown: ack only
    const lead = candidates[0];

    let [conversation] = await db
      .select({ id: schema.conversations.id })
      .from(schema.conversations)
      .where(
        and(
          eq(schema.conversations.organizationId, lead.organizationId),
          eq(schema.conversations.leadId, lead.id),
          eq(schema.conversations.channel, "whatsapp")
        )
      )
      .limit(1);
    if (!conversation) {
      [conversation] = await db
        .insert(schema.conversations)
        .values({
          organizationId: lead.organizationId,
          leadId: lead.id,
          channel: "whatsapp",
          lastMessageAt: new Date(),
        })
        .returning({ id: schema.conversations.id });
    }

    await db.insert(schema.messages).values({
      organizationId: lead.organizationId,
      conversationId: conversation.id,
      direction: "inbound",
      status: "delivered",
      body: msg.text.body.slice(0, 10000),
      externalId: msg.id,
    });
    await db
      .update(schema.conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(schema.conversations.id, conversation.id));
  }

  return NextResponse.json({ ok: true });
}
