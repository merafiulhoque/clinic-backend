import { Role } from "generated/prisma/enums.js";
import { emailSchema, passwordSchema } from "shared/schemas/schemaHelpers.js";
import z from "zod";

export const userSignupSchema = z.object({
    email: emailSchema,
    password: passwordSchema
})

export type userSignupData = z.infer<typeof userSignupSchema>

export const userSigninSchema = z.object({
    email: emailSchema,
    password: passwordSchema
})

export type userSigninData = z.infer<typeof userSigninSchema>

export const userSignoutSchema = z.object({
    refreshToken: z.string().min(1)
})

export const passwordResetSchema = z.object({
  password: passwordSchema,
  uuid: z.uuid()
})

export type passwordResetData = z.infer<typeof passwordResetSchema>
