import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { requireOrg, UnauthorizedError } from "@/server/context";
import { buildAuthUrl, googleOAuthConfigured } from "@/server/calendar/google";

export async function GET() {
  try {
    await requireOrg();
  } catch (err) {
    if (err instanceof UnauthorizedError)
      return NextResponse.redirect(new URL("/login", process.env.APP_URL ?? "http://localhost:3000"));
    throw err;
  }
  if (!googleOAuthConfigured()) {
    return new NextResponse("Google OAuth is not configured", { status: 503 });
  }

  const state = randomBytes(16).toString("hex");
  (await cookies()).set("gcal_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  return NextResponse.redirect(buildAuthUrl(state));
}
