import { Request, Response } from "express"
import { validateSchema } from "shared/utilities/validateSchema.js"
import { passwordResetSchema } from "../schema.js"
import { passwordResetService } from "./service.js"

export const passwordResetHandler = async (
  req: Request,
  res: Response
) => {
  const result = validateSchema(req.body, passwordResetSchema)
  if (!result.success) return res.status(422).send({ error: "invalid request" })

  const serviceResult = await passwordResetService(result.data)
  return res.status(200).send(serviceResult)
}
