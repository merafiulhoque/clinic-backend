import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./bcrypt.js";

describe("password utilities", () => {
  it("hashes a password and verifies the matching value", async () => {
    const hash = await hashPassword("secret123");

    expect(hash).not.toBe("secret123");
    expect(await verifyPassword("secret123", hash)).toBe(true);
  });

  it("rejects a password that does not match the hash", async () => {
    const hash = await hashPassword("secret123");

    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });
});
