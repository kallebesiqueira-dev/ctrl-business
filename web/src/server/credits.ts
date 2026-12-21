import { and, eq, gte, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

export class InsufficientCreditsError extends Error {
  constructor() {
    super("INSUFFICIENT_CREDITS");
  }
}

/*
  Central credit accounting (spec §6): the balance row is a cache,
  credit_transactions is the ledger. The conditional UPDATE guarantees
  the balance can never go negative under concurrent consumption.
*/
export async function consumeCredits(
  organizationId: string,
  amount: number,
  reason: string,
  metadata: Record<string, unknown> = {}
): Promise<number> {
  if (amount <= 0) throw new Error("Credit amount must be positive");
  const db = getDb();

  const updated = await db
    .update(schema.creditBalances)
    .set({
      balance: sql`${schema.creditBalances.balance} - ${amount}`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(schema.creditBalances.organizationId, organizationId),
        gte(schema.creditBalances.balance, amount)
      )
    )
    .returning({ balance: schema.creditBalances.balance });

  if (updated.length === 0) throw new InsufficientCreditsError();

  await db.insert(schema.creditTransactions).values({
    organizationId,
    type: "consume",
    amount: -amount,
    reason,
    metadata,
  });

  return updated[0].balance;
}

export async function getCreditBalance(organizationId: string): Promise<number> {
  const db = getDb();
  const [row] = await db
    .select({ balance: schema.creditBalances.balance })
    .from(schema.creditBalances)
    .where(eq(schema.creditBalances.organizationId, organizationId))
    .limit(1);
  return row?.balance ?? 0;
}
