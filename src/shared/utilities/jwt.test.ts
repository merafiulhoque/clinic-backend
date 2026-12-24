import { beforeEach, describe, expect, it, vi } from "vitest";

const redisMock = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
}));

vi.mock("shared/clients/redis.js", () => ({
  redis: redisMock,
}));

import { revokeJWT, signJWT, verifyJWT } from "./jwt.js";

const secret = "unit-test-secret";

describe("JWT utilities", () => {
  beforeEach(() => {
    redisMock.get.mockResolvedValue(null);
  });

  it("signs and verifies a valid user claim", async () => {
    const token = signJWT({ id: 42, email: "doctor@example.com" }, secret, 300);

    await expect(verifyJWT(token, secret)).resolves.toEqual({
      id: 42,
      email: "doctor@example.com",
    });
  });

  it("rejects a token signed with a different secret", async () => {
    const token = signJWT({ id: 42, email: "doctor@example.com" }, secret, 300);

    await expect(verifyJWT(token, "wrong-secret")).rejects.toMatchObject({
      statusCode: 401,
      message: "unauthorized",
    });
  });

  it("revokes a token in Redis", async () => {
    const token = signJWT({ id: 42, email: "doctor@example.com" }, secret, 300);
    redisMock.set.mockResolvedValue("OK");

    await revokeJWT(token, secret);

    expect(redisMock.set).toHaveBeenCalledWith(
      expect.stringMatching(/^revoked-token:/),
      "1",
      expect.objectContaining({ EX: expect.any(Number) }),
    );
  });
});
