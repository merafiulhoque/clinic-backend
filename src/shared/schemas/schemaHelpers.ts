import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .regex(/^[a-zA-Z]+(?:\s+[a-zA-Z]+)*$/, "Only alphabets are allowed")
  .transform((value) =>
    value
      .toLowerCase()
      .replace(/\b[a-z]/g, (char) => char.toUpperCase())
  );

export const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .max(254, "Email address is too long");


export const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters")
    .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
);

export const paramsNumberSchema = z.coerce.number().int().positive()
