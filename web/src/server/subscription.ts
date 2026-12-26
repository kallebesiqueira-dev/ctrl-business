import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";

/*
  Trial & subscription enforcement (spec §6): after the 3-day Free
  trial, premium features are blocked server-side. Data is preserved
  (GDPR retention) and the UI shows an upgrade proposal.

  Enforcement is in the data layer — every premium action asks this
  module, never the frontend.
*/

export class TrialExpiredError extends Error {
  constructor() {
    super("TRIAL_EXPIRED");
  }
}

/** Pure helper, unit-tested: parses a comma-separated email allowlist. */
export function parseEmailList(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@"));
}

/*
  Complimentary access (founder + invited testers): organizations with
  at least one member whose email is in FREE_ACCESS_EMAILS never expire.
  Computed live — removing an email from the list re-enables blocking.
*/
async function isComplimentaryOrg(organizationId: string): Promise<boolean> {
  const allowlist = parseEmailList(process.env.FREE_ACCESS_EMAILS);
  if (allowlist.length === 0) return false;
  const db = getDb();
  const members = await db
    .select({ email: schema.users.email })
    .from(schema.organizationMembers)
    .innerJoin(schema.users, eq(schema.organizationMembers.userId, schema.users.id))
    .where(eq(schema.organizationMembers.organizationId, organizationId))
    .limit(100);
  return members.some((m) => allowlist.includes(m.email.toLowerCase()));
}

/** Pure rule, unit-tested: is the subscription usable right now? */
export function computeSubscriptionActive(
  status: string,
  trialEndsAt: Date | null,
  now: Date = new Date()
): boolean {
  if (status === "active") return true;
  if (status === "trialing") {
    return trialEndsAt === null || trialEndsAt.getTime() > now.getTime();
  }
  return false;
}

export interface SubscriptionState {
  active: boolean;
  status: string;
  planCode: string;
  planName: string;
  trialEndsAt: Date | null;
}

export async function getSubscriptionState(
  organizationId: string
): Promise<SubscriptionState> {
  // Founder / invited-tester allowlist: always active, nothing persisted.
  if (await isComplimentaryOrg(organizationId)) {
    return {
      active: true,
      status: "active",
      planCode: "premium",
      planName: "Premium (accesso gratuito)",
      trialEndsAt: null,
    };
  }

  const db = getDb();
  const [row] = await db
    .select({
      id: schema.subscriptions.id,
      status: schema.subscriptions.status,
      trialEndsAt: schema.subscriptions.trialEndsAt,
      planCode: schema.plans.code,
      planName: schema.plans.name,
    })
    .from(schema.subscriptions)
    .innerJoin(schema.plans, eq(schema.subscriptions.planId, schema.plans.id))
    .where(eq(schema.subscriptions.organizationId, organizationId))
    .limit(1);

  // No subscription row: fail closed — premium stays blocked.
  if (!row) {
    return {
      active: false,
      status: "expired",
      planCode: "free",
      planName: "Free",
      trialEndsAt: null,
    };
  }

  const active = computeSubscriptionActive(row.status, row.trialEndsAt);

  // Lazy expiration: first request past the deadline persists the state.
  if (!active && row.status === "trialing") {
    await db
      .update(schema.subscriptions)
      .set({ status: "expired", updatedAt: new Date() })
      .where(eq(schema.subscriptions.id, row.id));
    row.status = "expired";
  }

  return {
    active,
    status: row.status,
    planCode: row.planCode,
    planName: row.planName,
    trialEndsAt: row.trialEndsAt,
  };
}

/** Convenience for layouts/pages: state for the caller's organization. */
export async function getMySubscriptionState(): Promise<SubscriptionState> {
  const ctx = await requireOrg();
  return getSubscriptionState(ctx.organizationId);
}

/** Guard for premium server actions. Throws TrialExpiredError when blocked. */
export async function assertActiveSubscription(organizationId: string): Promise<void> {
  const state = await getSubscriptionState(organizationId);
  if (!state.active) throw new TrialExpiredError();
}
