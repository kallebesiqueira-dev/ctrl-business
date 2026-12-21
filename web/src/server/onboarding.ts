import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { PLAN_DEFINITIONS } from "@/config/plans";

/*
  Creates the tenant environment for a freshly registered user:
  organization + owner membership + Free trial subscription + credit grant.
  Idempotent per user: skips if the user already owns an organization.
*/
export async function provisionOrganizationForUser(
  userId: string,
  userName: string,
  email: string
) {
  const db = getDb();

  const existing = await db
    .select({ id: schema.organizationMembers.id })
    .from(schema.organizationMembers)
    .where(eq(schema.organizationMembers.userId, userId))
    .limit(1);
  if (existing.length > 0) return;

  const freeDef = PLAN_DEFINITIONS.find((p) => p.code === "free")!;

  // Ensure the Free plan row exists even if the seed was not run yet.
  let [freePlan] = await db
    .select()
    .from(schema.plans)
    .where(eq(schema.plans.code, "free"))
    .limit(1);
  if (!freePlan) {
    [freePlan] = await db
      .insert(schema.plans)
      .values({
        code: freeDef.code,
        name: freeDef.name,
        priceMonthlyCents: freeDef.priceMonthlyCents,
        trialDays: freeDef.trialDays,
        monthlyAiCredits: freeDef.monthlyAiCredits,
        limits: freeDef.limits,
      })
      .onConflictDoNothing({ target: schema.plans.code })
      .returning();
  }

  const slugBase = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
  const slug = `${slugBase || "org"}-${crypto.randomUUID().slice(0, 6)}`;

  const [org] = await db
    .insert(schema.organizations)
    .values({ name: userName || slugBase || "La mia azienda", slug })
    .returning();

  await db.insert(schema.organizationMembers).values({
    organizationId: org.id,
    userId,
    role: "owner",
  });

  const trialEndsAt = new Date(
    Date.now() + freePlan.trialDays * 24 * 60 * 60 * 1000
  );

  await db.insert(schema.subscriptions).values({
    organizationId: org.id,
    planId: freePlan.id,
    status: "trialing",
    trialEndsAt,
  });

  await db.insert(schema.creditBalances).values({
    organizationId: org.id,
    balance: freePlan.monthlyAiCredits,
  });

  await db.insert(schema.creditTransactions).values({
    organizationId: org.id,
    type: "grant",
    amount: freePlan.monthlyAiCredits,
    reason: "free_trial_initial_grant",
  });

  await db.insert(schema.auditLogs).values({
    organizationId: org.id,
    userId,
    action: "organization.provisioned",
    entity: "organization",
    entityId: org.id,
    metadata: { plan: "free", trialEndsAt: trialEndsAt.toISOString() },
  });
}
