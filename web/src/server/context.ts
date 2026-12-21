import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getAuth } from "@/lib/auth";
import { getDb, schema } from "@/db";

export class UnauthorizedError extends Error {
  constructor() {
    super("UNAUTHORIZED");
  }
}

export interface OrgContext {
  userId: string;
  userName: string;
  organizationId: string;
  role: "owner" | "admin" | "member";
}

/*
  Resolves the authenticated user and their organization membership.
  Every tenant-scoped server action MUST obtain its organizationId from
  here — never from client input (spec §21: row-level authorization).
*/
export async function requireOrg(): Promise<OrgContext> {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) throw new UnauthorizedError();

  const db = getDb();
  const [membership] = await db
    .select({
      organizationId: schema.organizationMembers.organizationId,
      role: schema.organizationMembers.role,
    })
    .from(schema.organizationMembers)
    .where(eq(schema.organizationMembers.userId, session.user.id))
    .limit(1);

  if (!membership) throw new UnauthorizedError();

  return {
    userId: session.user.id,
    userName: session.user.name,
    organizationId: membership.organizationId,
    role: membership.role,
  };
}
