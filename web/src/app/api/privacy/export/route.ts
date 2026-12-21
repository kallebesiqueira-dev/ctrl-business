import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg, UnauthorizedError } from "@/server/context";

/*
  Data portability (GDPR art. 20 / privacy spec §2): full JSON export
  of the requester's tenant data. The request itself is audit-logged.
*/
export async function GET() {
  let ctx;
  try {
    ctx = await requireOrg();
  } catch (err) {
    if (err instanceof UnauthorizedError)
      return new NextResponse("Unauthorized", { status: 401 });
    throw err;
  }

  const db = getDb();
  const orgId = ctx.organizationId;

  const [
    [user],
    [organization],
    leads,
    conversations,
    messages,
    campaigns,
    segments,
    automations,
    scrapingJobs,
    aiExecutions,
    creditTransactions,
    calendarEvents,
    tickets,
  ] = await Promise.all([
    db
      .select({
        name: schema.users.name,
        email: schema.users.email,
        createdAt: schema.users.createdAt,
      })
      .from(schema.users)
      .where(eq(schema.users.id, ctx.userId))
      .limit(1),
    db
      .select()
      .from(schema.organizations)
      .where(eq(schema.organizations.id, orgId))
      .limit(1),
    db.select().from(schema.leads).where(eq(schema.leads.organizationId, orgId)),
    db
      .select()
      .from(schema.conversations)
      .where(eq(schema.conversations.organizationId, orgId)),
    db.select().from(schema.messages).where(eq(schema.messages.organizationId, orgId)),
    db.select().from(schema.campaigns).where(eq(schema.campaigns.organizationId, orgId)),
    db.select().from(schema.segments).where(eq(schema.segments.organizationId, orgId)),
    db
      .select()
      .from(schema.automations)
      .where(eq(schema.automations.organizationId, orgId)),
    db
      .select()
      .from(schema.scrapingJobs)
      .where(eq(schema.scrapingJobs.organizationId, orgId)),
    db
      .select()
      .from(schema.aiExecutions)
      .where(eq(schema.aiExecutions.organizationId, orgId)),
    db
      .select()
      .from(schema.creditTransactions)
      .where(eq(schema.creditTransactions.organizationId, orgId)),
    db
      .select()
      .from(schema.calendarEvents)
      .where(eq(schema.calendarEvents.organizationId, orgId)),
    db
      .select()
      .from(schema.supportTickets)
      .where(eq(schema.supportTickets.organizationId, orgId)),
  ]);

  await db.insert(schema.auditLogs).values({
    organizationId: orgId,
    userId: ctx.userId,
    action: "privacy.export",
    entity: "organization",
    entityId: orgId,
    metadata: {},
  });

  const payload = {
    exportedAt: new Date().toISOString(),
    user,
    organization,
    leads,
    conversations,
    messages,
    campaigns,
    segments,
    automations,
    scrapingJobs,
    aiExecutions,
    creditTransactions,
    calendarEvents,
    supportTickets: tickets,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="ctrl-business-export-${orgId.slice(0, 8)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
