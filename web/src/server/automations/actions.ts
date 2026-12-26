"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireOrg } from "../context";
import { assertActiveSubscription } from "../subscription";
import { automationDefinitionSchema } from "./definitions";

export async function createAutomation(
  input: z.input<typeof automationDefinitionSchema>
) {
  const ctx = await requireOrg();
  await assertActiveSubscription(ctx.organizationId);
  const data = automationDefinitionSchema.parse(input);
  const db = getDb();

  await db.insert(schema.automations).values({
    organizationId: ctx.organizationId,
    name: data.name,
    isEnabled: true,
    trigger: data.trigger,
    conditions: data.conditions,
    actions: data.actions,
  });
  revalidatePath("/app/automations");
}

export async function updateAutomation(
  automationId: string,
  input: z.input<typeof automationDefinitionSchema>
) {
  const ctx = await requireOrg();
  const id = z.string().uuid().parse(automationId);
  const data = automationDefinitionSchema.parse(input);
  const db = getDb();

  await db
    .update(schema.automations)
    .set({
      name: data.name,
      trigger: data.trigger,
      conditions: data.conditions,
      actions: data.actions,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.automations.id, id),
        eq(schema.automations.organizationId, ctx.organizationId)
      )
    );
  revalidatePath("/app/automations");
}

export async function toggleAutomation(automationId: string, enabled: boolean) {
  const ctx = await requireOrg();
  if (enabled) await assertActiveSubscription(ctx.organizationId);
  const db = getDb();
  await db
    .update(schema.automations)
    .set({ isEnabled: enabled, updatedAt: new Date() })
    .where(
      and(
        eq(schema.automations.id, automationId),
        eq(schema.automations.organizationId, ctx.organizationId)
      )
    );
  revalidatePath("/app/automations");
}

export async function deleteAutomation(automationId: string) {
  const ctx = await requireOrg();
  const db = getDb();
  await db
    .delete(schema.automations)
    .where(
      and(
        eq(schema.automations.id, automationId),
        eq(schema.automations.organizationId, ctx.organizationId)
      )
    );
  revalidatePath("/app/automations");
}

export async function listAutomations() {
  const ctx = await requireOrg();
  const db = getDb();
  return db
    .select()
    .from(schema.automations)
    .where(eq(schema.automations.organizationId, ctx.organizationId))
    .orderBy(desc(schema.automations.createdAt))
    .limit(100);
}

export async function listRecentExecutions() {
  const ctx = await requireOrg();
  const db = getDb();
  return db
    .select({
      id: schema.automationExecutions.id,
      status: schema.automationExecutions.status,
      error: schema.automationExecutions.error,
      createdAt: schema.automationExecutions.createdAt,
      automationName: schema.automations.name,
    })
    .from(schema.automationExecutions)
    .leftJoin(
      schema.automations,
      eq(schema.automationExecutions.automationId, schema.automations.id)
    )
    .where(eq(schema.automationExecutions.organizationId, ctx.organizationId))
    .orderBy(desc(schema.automationExecutions.createdAt))
    .limit(30);
}
