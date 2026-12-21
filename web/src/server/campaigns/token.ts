import { createHmac, timingSafeEqual } from "crypto";

/*
  Unsubscribe links are signed (recipientId + HMAC) so they cannot be
  forged or enumerated. Secret reuses BETTER_AUTH_SECRET.
*/

function secret(): string {
  const s = process.env.BETTER_AUTH_SECRET;
  if (!s) throw new Error("BETTER_AUTH_SECRET is not set");
  return s;
}

export function signRecipient(recipientId: string): string {
  return createHmac("sha256", secret()).update(recipientId).digest("hex").slice(0, 32);
}

export function verifyRecipient(recipientId: string, signature: string): boolean {
  const expected = signRecipient(recipientId);
  if (signature.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function unsubscribeUrl(recipientId: string): string {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  return `${base}/api/unsubscribe?r=${recipientId}&s=${signRecipient(recipientId)}`;
}
