import { Request, Response } from "express"
import { passwordResetService } from "./service.js"
import { validateSchema } from "shared/utilities/validateSchema.js"
import { emailSchema } from "shared/schemas/schemaHelpers.js"

export const passwordResetLinkHandler = async (
  req: Request,
  res: Response
) => {
  const result = validateSchema(req.body.email, emailSchema)
  console.log(result.error)
  if (!result.success) return res.status(422).send({ error: "invalid email id" })
  
  const magicLink = await passwordResetService(result.data)
  return res.status(200).send(magicLink) // later change to "password reset link sent to email"

}
