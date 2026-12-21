import { describe, it, expect } from "vitest";
import { encryptSecret, decryptSecret } from "@/server/crypto";

describe("AES-256-GCM token encryption", () => {
  it("round-trips a value", () => {
    const token = "ya29.a0AfH6SMBx-very-secret-oauth-token";
    expect(decryptSecret(encryptSecret(token))).toBe(token);
  });

  it("produces a different ciphertext each time (random IV)", () => {
    expect(encryptSecret("same")).not.toBe(encryptSecret("same"));
  });

  it("rejects tampered payloads", () => {
    const payload = encryptSecret("secret");
    const [iv, tag, data] = payload.split(".");
    const flipped = data.slice(0, -2) + (data.endsWith("00") ? "11" : "00");
    expect(() => decryptSecret(`${iv}.${tag}.${flipped}`)).toThrow();
  });

  it("rejects malformed payloads", () => {
    expect(() => decryptSecret("not-a-valid-payload")).toThrow();
  });
});
