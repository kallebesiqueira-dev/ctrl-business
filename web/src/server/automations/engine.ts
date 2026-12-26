import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import {
  automationDefinitionSchema,
  conditionSchema,
  triggerSchema,
  type AutomationEvent,
  type AutomationAction,
  type AutomationCondition,
} from "./definitions";

/*
  Automation runner. Called inline from lead lifecycle code paths —
  intentionally synchronous and bounded (few automations, ≤5 actions)
  so no extra queue infrastructure is needed at this stage.
*/

export async function dispatchAutomationEvent(event: AutomationEvent): Promise<void> {
  if (event.cascade === false) return; // actions never re-trigger automations

  // Expired trial: automations stop running (no background credit burn).
  const { getSubscriptionState } = await import("../subscription");
  if (!(await getSubscriptionState(event.organizationId)).active) return;

  const db = getDb();

  const automations = await db
    .select()
    .from(schema.automations)
    .where(
      and(
        eq(schema.automations.organizationId, event.organizationId),
        eq(schema.automations.isEnabled, true)
      )
    )
    .limit(50);
  if (automations.length === 0) return;

  const [lead] = await db
    .select()
    .from(schema.leads)
    .where(eq(schema.leads.id, event.leadId))
    .limit(1);
  if (!lead || lead.organizationId !== event.organizationId) return;

  for (const automation of automations) {
    const trigger = triggerSchema.safeParse(automation.trigger);
    if (!trigger.success || trigger.data.type !== event.type) continue;
    if (
      event.type === "lead_status_changed" &&
      trigger.data.status &&
      trigger.data.status !== event.status
    )
      continue;

    const conditions = conditionSchema.safeParse(automation.conditions ?? {});
    if (!conditions.success || !matchesConditions(lead, conditions.data)) continue;

    const [execution] = await db
      .insert(schema.automationExecutions)
      .values({
        organizationId: event.organizationId,
        automationId: automation.id,
        status: "running",
        context: { leadId: lead.id, event: event.type },
        startedAt: new Date(),
      })
      .returning({ id: schema.automationExecutions.id });

    try {
      const parsed = automationDefinitionSchema.shape.actions.safeParse(
        automation.actions
      );
      const actions = parsed.success ? parsed.data : [];
      for (const action of actions) {
        await runAction(action, lead.id, event.organizationId);
      }
      await db
        .update(schema.automationExecutions)
        .set({ status: "completed", finishedAt: new Date() })
        .where(eq(schema.automationExecutions.id, execution.id));
    } catch (err) {
      await db
        .update(schema.automationExecutions)
        .set({
          status: "failed",
          error: err instanceof Error ? err.message.slice(0, 500) : "UNKNOWN",
          finishedAt: new Date(),
        })
        .where(eq(schema.automationExecutions.id, execution.id));
    }
  }
}

function matchesConditions(
  lead: typeof schema.leads.$inferSelect,
  c: AutomationCondition
): boolean {
  if (c.city && !(lead.city ?? "").toLowerCase().includes(c.city.toLowerCase()))
    return false;
  if (
    c.industry &&
    !(lead.industry ?? "").toLowerCase().includes(c.industry.toLowerCase())
  )
    return false;
  if (c.hasEmail && !lead.email) return false;
  if (c.minScore !== undefined && (lead.score ?? -1) < c.minScore) return false;
  return true;
}

async function runAction(
  action: AutomationAction,
  leadId: string,
  organizationId: string
): Promise<void> {
  const db = getDb();

  switch (action.type) {
    case "set_status": {
      await db
        .update(schema.leads)
        .set({ status: action.status, updatedAt: new Date() })
        .where(
          and(eq(schema.leads.id, leadId), eq(schema.leads.organizationId, organizationId))
        );
      await db.insert(schema.leadActivities).values({
        organizationId,
        leadId,
        type: "status_change",
        payload: { status: action.status, by: "automation" },
      });
      return;
    }
    case "notify": {
      const members = await db
        .select({ userId: schema.organizationMembers.userId })
        .from(schema.organizationMembers)
        .where(eq(schema.organizationMembers.organizationId, organizationId))
        .limit(20);
      if (members.length > 0) {
        await db.insert(schema.notifications).values(
          members.map((m) => ({
            organizationId,
            userId: m.userId,
            type: "automation",
            title: action.title,
            body: null,
          }))
        );
      }
      return;
    }
    case "qualify_lead": {
      // Deferred to the system qualifier: no session context here.
      const { qualifyLeadSystem } = await import("../ai/qualify-system");
      await qualifyLeadSystem(leadId, organizationId);
      return;
    }
  }
}
