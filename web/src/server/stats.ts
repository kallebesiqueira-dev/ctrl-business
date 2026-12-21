import { and, count, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireOrg } from "./context";
import { getCreditBalance } from "./credits";

/* Real per-organization counters for the Home dashboard — no fake data. */
export async function getHomeStats() {
  const ctx = await requireOrg();
  const db = getDb();
  const orgId = ctx.organizationId;

  const [[leadsTotal], [leadsQualified], [customers], credits] = await Promise.all([
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(eq(schema.leads.organizationId, orgId)),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "qualified"))
      ),
    db
      .select({ v: count() })
      .from(schema.leads)
      .where(
        and(eq(schema.leads.organizationId, orgId), eq(schema.leads.status, "customer"))
      ),
    getCreditBalance(orgId),
  ]);

  return {
    leadsTotal: leadsTotal.v,
    leadsQualified: leadsQualified.v,
    customers: customers.v,
    credits,
  };
}
