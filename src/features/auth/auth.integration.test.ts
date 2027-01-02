import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  clinicMember: {
    findMany: vi.fn(),
  },
}));

const redisMock = vi.hoisted(() => ({
  eval: vi.fn(),
  get: vi.fn(),
  set: vi.fn(),
}));

vi.mock("shared/clients/prisma.js", () => ({
  prisma: prismaMock,
}));

vi.mock("shared/clients/redis.js", () => ({
  redis: redisMock,
  saveDataInRedis: vi.fn(),
  getDataFromRedis: vi.fn(),
}));

import { authRouter } from "./authRouter.js";
import { errorHandler } from "shared/utilities/errorHandler.js";
import cfg from "shared/config/env.js";
import { ERR_INVALID_INPUT } from "shared/config/messages/errorCodes.js";

const app = express();
app.use(express.json());
app.use("/api/v1/auth", authRouter);
app.use(errorHandler);

describe("Auth API integration", () => {
  beforeEach(() => {
    process.env.ACCESS_TOKEN_SECRET = "integration-access-secret";
    process.env.REFRESH_TOKEN_SECRET = "integration-refresh-secret";
    cfg.ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
    cfg.REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

    redisMock.eval.mockResolvedValue([1, 49, 0]);
    redisMock.get.mockResolvedValue(null);
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue(null);
  });

  it("creates a user for valid signup data", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({ id: 101 });

    const response = await request(app)
      .post("/api/v1/auth/signup")
      .send({ email: "new.user@example.com", password: "Secret123!" });

    expect(response.status).toBe(201);
    expect(response.text).toBe("user created");
    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: "new.user@example.com",
          passwordHash: expect.any(String),
        }),
      }),
    );
  });

  it("rejects invalid signup data", async () => {
    const response = await request(app)
      .post("/api/v1/auth/signup")
      .send({ email: "not-an-email", password: "123" });

    expect(response.status).toBe(422);
    expect(response.body).toEqual({ error: "invalid input" });
  });

  it("rejects duplicate signup email", async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 101 });

    const response = await request(app)
      .post("/api/v1/auth/signup")
      .send({ email: "existing@example.com", password: "Secret123!" });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: "email in use" });
  });

  it("returns tokens for valid signin credentials", async () => {
    const bcrypt = await import("shared/utilities/bcrypt.js");
    const passwordHash = await bcrypt.hashPassword("Secret123!");
    prismaMock.user.findUnique.mockResolvedValue({
      id: 101,
      passwordHash,
    });

    const response = await request(app)
      .post("/api/v1/auth/signin")
      .send({ email: "existing@example.com", password: "Secret123!" });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.refreshToken).toEqual(expect.any(String));
  });

  it("rejects invalid signin credentials", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    const response = await request(app)
      .post("/api/v1/auth/signin")
      .send({ email: "missing@example.com", password: "Secret123!" });

    expect(response.status).toBe(422);
    expect(response.body).toBe({
      error: "invalid input",
      code: ERR_INVALID_INPUT
    })
  });
});
