import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { verifyRecipient } from "@/server/campaigns/token";
import { rateLimit } from "@/server/rate-limit";

/*
  One-click unsubscribe (spec §13 + privacy spec §8).
  GET (link) and POST (RFC 8058 List-Unsubscribe-Post) both:
  1. mark the campaign recipient as unsubscribed,
  2. add the lead to the suppression list so no future campaign
     or manual send can reach it again.
*/

async function handle(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`unsub:${ip}`, 30, 60_000).allowed) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const recipientId = req.nextUrl.searchParams.get("r");
  const signature = req.nextUrl.searchParams.get("s");
  // Any verification failure (including missing secret or malformed id)
  // must surface as 400, never a 500 that leaks internals.
  let valid = false;
  try {
    valid = Boolean(recipientId && signature && verifyRecipient(recipientId, signature));
  } catch {
    valid = false;
  }
  if (!recipientId || !valid) {
    return new NextResponse("Invalid link", { status: 400 });
  }

  const db = getDb();
  const [recipient] = await db
    .select({
      id: schema.campaignRecipients.id,
      leadId: schema.campaignRecipients.leadId,
    })
    .from(schema.campaignRecipients)
    .where(eq(schema.campaignRecipients.id, recipientId))
    .limit(1);
  if (!recipient) return new NextResponse("Invalid link", { status: 400 });

  await db
    .update(schema.campaignRecipients)
    .set({ unsubscribedAt: new Date() })
    .where(eq(schema.campaignRecipients.id, recipient.id));

  await db
    .update(schema.leads)
    .set({
      suppressed: true,
      suppressionReason: "unsubscribe",
      updatedAt: new Date(),
    })
    .where(eq(schema.leads.id, recipient.leadId));

  return new NextResponse(
    `<!doctype html><html lang="it"><meta charset="utf-8"><title>Disiscrizione</title>
<body style="font-family:system-ui;display:grid;place-items:center;min-height:90vh;background:#f7f5fc;color:#17141f">
<div style="background:#fff;padding:40px;border-radius:20px;box-shadow:0 4px 24px rgba(93,54,180,.1);text-align:center;max-width:420px">
<h1 style="font-size:20px">Disiscrizione completata</h1>
<p style="color:#5b5668;font-size:14px">Non riceverai più comunicazioni commerciali da questo mittente. / You will no longer receive marketing emails from this sender.</p>
</div></body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

export { handle as GET, handle as POST };
