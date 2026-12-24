import { describe, expect, it } from "vitest";
import z from "zod";
import { validateSchema } from "./validateSchema.js";

describe("validateSchema", () => {
  it("returns parsed data when input is valid", () => {
    const result = validateSchema(
      { name: "Clinic" },
      z.object({ name: z.string().min(1) }),
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ name: "Clinic" });
    }
  });

  it("returns a Zod failure when input is invalid", () => {
    const result = validateSchema(
      { name: "" },
      z.object({ name: z.string().min(1) }),
    );

    expect(result.success).toBe(false);
  });
});
