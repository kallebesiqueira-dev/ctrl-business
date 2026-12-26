"use server";

import { revalidatePath } from "next/cache";
import { requireOrg } from "../context";
import { getCreditBalance } from "../credits";
import { getSubscriptionState } from "../subscription";
import { qualifyLeadSystem } from "./qualify-system";
import { dispatchAutomationEvent } from "../automations/engine";

/*
  User-facing Qualification Agent action (spec §10): thin wrapper over
  the system qualifier, bound to the caller's organization.
*/

export type QualifyResult =
  | { ok: true; score: number; summary: string; balance: number }
  | {
      ok: false;
      error:
        | "AI_NOT_CONFIGURED"
        | "INSUFFICIENT_CREDITS"
        | "NOT_FOUND"
        | "AGENT_FAILED"
        | "TRIAL_EXPIRED";
    };

export async function qualifyLead(leadId: string): Promise<QualifyResult> {
  const ctx = await requireOrg();
  if (!(await getSubscriptionState(ctx.organizationId)).active) {
    return { ok: false, error: "TRIAL_EXPIRED" };
  }
  const result = await qualifyLeadSystem(leadId, ctx.organizationId, ctx.userId);
  if (!result.ok) return result;

  // Direct user action: lead_qualified automations may run.
  // (The automations engine itself calls qualifyLeadSystem without
  // emitting events, so chains cannot form.)
  await dispatchAutomationEvent({
    type: "lead_qualified",
    organizationId: ctx.organizationId,
    leadId,
  });

  revalidatePath(`/app/leads/${leadId}`);
  revalidatePath("/app/leads");
  return { ...result, balance: await getCreditBalance(ctx.organizationId) };
}
