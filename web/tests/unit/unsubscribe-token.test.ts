import { describe, it, expect } from "vitest";
import { signRecipient, verifyRecipient } from "@/server/campaigns/token";

describe("unsubscribe HMAC tokens", () => {
  const recipientId = "9c2e2c4e-1234-4abc-9def-aaaaaaaaaaaa";

  it("verifies its own signature", () => {
    expect(verifyRecipient(recipientId, signRecipient(recipientId))).toBe(true);
  });

  it("rejects a signature for another recipient", () => {
    const other = signRecipient("9c2e2c4e-1234-4abc-9def-bbbbbbbbbbbb");
    expect(verifyRecipient(recipientId, other)).toBe(false);
  });

  it("rejects tampered and malformed signatures", () => {
    const sig = signRecipient(recipientId);
    const tampered = sig.slice(0, -1) + (sig.endsWith("0") ? "1" : "0");
    expect(verifyRecipient(recipientId, tampered)).toBe(false);
    expect(verifyRecipient(recipientId, "short")).toBe(false);
    expect(verifyRecipient(recipientId, "")).toBe(false);
  });
});
