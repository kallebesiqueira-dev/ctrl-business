import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireOrg, UnauthorizedError } from "@/server/context";
import { exchangeCode, saveConnection } from "@/server/calendar/google";

export async function GET(req: NextRequest) {
  const base = process.env.APP_URL ?? "http://localhost:3000";

  let ctx;
  try {
    ctx = await requireOrg();
  } catch (err) {
    if (err instanceof UnauthorizedError)
      return NextResponse.redirect(new URL("/login", base));
    throw err;
  }

  const jar = await cookies();
  const expectedState = jar.get("gcal_oauth_state")?.value;
  jar.delete("gcal_oauth_state");

  const state = req.nextUrl.searchParams.get("state");
  const code = req.nextUrl.searchParams.get("code");
  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL("/app/calendar?error=oauth", base));
  }

  try {
    const tokens = await exchangeCode(code);
    await saveConnection({
      organizationId: ctx.organizationId,
      userId: ctx.userId,
      ...tokens,
    });
    return NextResponse.redirect(new URL("/app/calendar", base));
  } catch {
    return NextResponse.redirect(new URL("/app/calendar?error=oauth", base));
  }
}
