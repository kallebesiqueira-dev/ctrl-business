"use server";

import { count, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";

/*
  Privacy Center (privacy spec §2): data access, portability and
  erasure. Every request is recorded in the audit log so the workflow
  is verifiable.
*/

export async function getAccountOverview() {
  const ctx = await requireOrg();
  const db = getDb();

  const [[user], [org], [subscription], [members]] = await Promise.all([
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
      .select({ name: schema.organizations.name, createdAt: schema.organizations.createdAt })
      .from(schema.organizations)
      .where(eq(schema.organizations.id, ctx.organizationId))
      .limit(1),
    db
      .select({
        status: schema.subscriptions.status,
        trialEndsAt: schema.subscriptions.trialEndsAt,
        planName: schema.plans.name,
        planCode: schema.plans.code,
        priceMonthlyCents: schema.plans.priceMonthlyCents,
        monthlyAiCredits: schema.plans.monthlyAiCredits,
      })
      .from(schema.subscriptions)
      .innerJoin(schema.plans, eq(schema.subscriptions.planId, schema.plans.id))
      .where(eq(schema.subscriptions.organizationId, ctx.organizationId))
      .limit(1),
    db
      .select({ v: count() })
      .from(schema.organizationMembers)
      .where(eq(schema.organizationMembers.organizationId, ctx.organizationId)),
  ]);

  const [balance] = await db
    .select({ balance: schema.creditBalances.balance })
    .from(schema.creditBalances)
    .where(eq(schema.creditBalances.organizationId, ctx.organizationId))
    .limit(1);

  return {
    user,
    organization: org,
    subscription: subscription ?? null,
    memberCount: members.v,
    credits: balance?.balance ?? 0,
    role: ctx.role,
  };
}

/*
  Right to erasure. The owner of a single-member organization deletes
  the whole tenant (organization cascade removes all business data),
  then the user record (cascade removes sessions/accounts).
*/
export type DeleteAccountResult =
  | { ok: false; error: "HAS_OTHER_MEMBERS" | "NOT_OWNER" }
  | never;

export async function deleteAccount(): Promise<DeleteAccountResult> {
  const ctx = await requireOrg();
  const db = getDb();

  if (ctx.role !== "owner") return { ok: false, error: "NOT_OWNER" };

  const [members] = await db
    .select({ v: count() })
    .from(schema.organizationMembers)
    .where(eq(schema.organizationMembers.organizationId, ctx.organizationId));
  if (members.v > 1) return { ok: false, error: "HAS_OTHER_MEMBERS" };

  // Audit trail survives tenant deletion (organization_id becomes null).
  await db.insert(schema.auditLogs).values({
    organizationId: ctx.organizationId,
    userId: ctx.userId,
    action: "account.deleted",
    entity: "organization",
    entityId: ctx.organizationId,
    metadata: { requestedBy: ctx.userId },
  });

  await db
    .delete(schema.organizations)
    .where(eq(schema.organizations.id, ctx.organizationId));
  await db.delete(schema.users).where(eq(schema.users.id, ctx.userId));

  redirect("/");
}
