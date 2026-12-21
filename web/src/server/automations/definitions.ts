import { z } from "zod";

/*
  Automation vocabulary (spec §15). Deliberately small and typed:
  - triggers: lead lifecycle events
  - conditions: subset of the segment filter, evaluated on the lead
  - actions: safe operations only — external sends always require
    explicit user approval elsewhere, never run from automations.
*/

export const triggerSchema = z.object({
  type: z.enum(["lead_created", "lead_status_changed", "lead_qualified"]),
  /* for lead_status_changed: fire only when the new status matches */
  status: z
    .enum([
      "new",
      "to_verify",
      "qualified",
      "contacted",
      "interested",
      "negotiation",
      "customer",
      "not_interested",
    ])
    .optional(),
});

export const conditionSchema = z.object({
  city: z.string().trim().max(100).optional(),
  industry: z.string().trim().max(120).optional(),
  hasEmail: z.boolean().optional(),
  minScore: z.number().int().min(0).max(100).optional(),
});

export const actionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("qualify_lead") }),
  z.object({
    type: z.literal("set_status"),
    status: z.enum([
      "new",
      "to_verify",
      "qualified",
      "contacted",
      "interested",
      "negotiation",
      "customer",
      "not_interested",
    ]),
  }),
  z.object({ type: z.literal("notify"), title: z.string().trim().min(1).max(200) }),
]);

export const automationDefinitionSchema = z.object({
  name: z.string().trim().min(1).max(150),
  trigger: triggerSchema,
  conditions: conditionSchema,
  actions: z.array(actionSchema).min(1).max(5),
});

export type AutomationTrigger = z.infer<typeof triggerSchema>;
export type AutomationCondition = z.infer<typeof conditionSchema>;
export type AutomationAction = z.infer<typeof actionSchema>;

export interface AutomationEvent {
  type: AutomationTrigger["type"];
  organizationId: string;
  leadId: string;
  /* new status for lead_status_changed */
  status?: string;
  /* prevents automation chains: actions never re-trigger automations */
  cascade?: boolean;
}
