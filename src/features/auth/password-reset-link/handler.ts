import { Request, Response } from "express"
import { passwordResetService } from "./service.js"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { emailSchema } from "shared/schemas/schemaHelpers.js"

export const passwordResetLinkHandler = async (
  req: Request,
  res: Response
) => {
  const magicLink = await passwordResetService(parseOrThrow(req.body.email, emailSchema, "invalid email"))
  return res.status(200).send(magicLink) // later change to "password reset link sent to email"
}
