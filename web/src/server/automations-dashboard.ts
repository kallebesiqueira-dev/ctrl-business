import { and, count, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { leadIdFromContext, percentDelta } from "@/lib/automation-kpis";
import { requireOrg } from "./context";
import { actionSchema, triggerSchema } from "./automations/definitions";
import { z } from "zod";

function startOfWeekMonday(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - offset);
  return start;
}

export async function getAutomationsDashboard() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;
  const now = new Date();
  const weekStart = startOfWeekMonday(now);
  const lastWeekStart = new Date(weekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const [automations, executions, customers] = await Promise.all([
    db
      .select()
      .from(schema.automations)
      .where(eq(schema.automations.organizationId, orgId))
      .orderBy(desc(schema.automations.createdAt))
      .limit(100),
    db
      .select({
        id: schema.automationExecutions.id,
        status: schema.automationExecutions.status,
        error: schema.automationExecutions.error,
        createdAt: schema.automationExecutions.createdAt,
        context: schema.automationExecutions.context,
        automationId: schema.automationExecutions.automationId,
        automationName: schema.automations.name,
      })
      .from(schema.automationExecutions)
      .leftJoin(
        schema.automations,
        eq(schema.automationExecutions.automationId, schema.automations.id)
      )
      .where(eq(schema.automationExecutions.organizationId, orgId))
      .orderBy(desc(schema.automationExecutions.createdAt))
      .limit(200),
    db
      .select({ id: schema.leads.id })
      .from(schema.leads)
      .where(and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "customer"))),
  ]);

  const customerIds = new Set(customers.map((row) => row.id));
  const active = automations.filter((row) => row.isEnabled).length;
  const involved = new Set<string>();
  const converted = new Set<string>();
  const involvedWeek = new Set<string>();
  const involvedLastWeek = new Set<string>();
  const convertedWeek = new Set<string>();
  const convertedLastWeek = new Set<string>();
  let executionsWeek = 0;
  let executionsLastWeek = 0;

  for (const execution of executions) {
    const leadId = leadIdFromContext(execution.context);
    if (leadId) involved.add(leadId);
    if (leadId && execution.status === "completed" && customerIds.has(leadId)) {
      converted.add(leadId);
    }
    if (execution.createdAt >= weekStart) {
      executionsWeek += 1;
      if (leadId) involvedWeek.add(leadId);
      if (leadId && execution.status === "completed" && customerIds.has(leadId)) {
        convertedWeek.add(leadId);
      }
    } else if (execution.createdAt >= lastWeekStart && execution.createdAt < weekStart) {
      executionsLastWeek += 1;
      if (leadId) involvedLastWeek.add(leadId);
      if (leadId && execution.status === "completed" && customerIds.has(leadId)) {
        convertedLastWeek.add(leadId);
      }
    }
  }

  const [executionTotal] = await db
    .select({ v: count() })
    .from(schema.automationExecutions)
    .where(eq(schema.automationExecutions.organizationId, orgId));

  return {
    automations: automations.map((row) => {
      const trigger = triggerSchema.safeParse(row.trigger);
      const actions = z.array(actionSchema).safeParse(row.actions);
      return {
        id: row.id,
        name: row.name,
        isEnabled: row.isEnabled,
        trigger: trigger.success ? trigger.data : { type: "lead_created" as const },
        conditions:
          row.conditions && typeof row.conditions === "object" && !Array.isArray(row.conditions)
            ? (row.conditions as Record<string, unknown>)
            : {},
        actions: actions.success ? actions.data : [],
      };
    }),
    executions: executions.slice(0, 30).map((row) => ({
      id: row.id,
      status: row.status,
      error: row.error,
      createdAt: row.createdAt.toISOString(),
      automationName: row.automationName,
    })),
    kpis: {
      active,
      activeDelta: 0,
      executions: executionTotal?.v ?? executions.length,
      executionsDelta: percentDelta(executionsWeek, executionsLastWeek),
      leads: involved.size,
      leadsDelta: percentDelta(involvedWeek.size, involvedLastWeek.size),
      conversions: converted.size,
      conversionsDelta: percentDelta(convertedWeek.size, convertedLastWeek.size),
    },
  };
}
