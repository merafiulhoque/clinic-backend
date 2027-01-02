import { describe, expect, it } from "vitest";
import z from "zod";
import { parseOrThrow } from "./validateSchema.js";
import { AppError } from "./errorHandler.js";
import { ERR_INVALID_INPUT } from "shared/config/messages/errorCodes.js"; // adjust path
import { MESSAGES } from "shared/config/messages/messages.js"; // adjust path

describe("parseOrThrow", () => {
  it("returns parsed data when input is valid", () => {
    const parsed = parseOrThrow(
      { name: "Clinic" },
      z.object({ name: z.string().min(1) }),
    );

    expect(parsed).toEqual({ name: "Clinic" });

  });

  it("throws a 422 AppError with the invalid input code when input is invalid", () => {
    expect.assertions(4);

    try {
      parseOrThrow({ name: "" }, z.object({ name: z.string().min(1) }));
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(422);
      expect((err as AppError).code).toBe(ERR_INVALID_INPUT);
      expect((err as AppError).message).toBe(MESSAGES.INVALID_INPUT);
    }
  });

  it("uses a custom message when one is passed", () => {
    expect(() =>
      parseOrThrow(
        { name: "" },
        z.object({ name: z.string().min(1) }),
        "name is required",
      ),
    ).toThrow("name is required");
  });
});
