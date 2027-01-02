import { Request, Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { passwordResetSchema } from "../schema.js"
import { passwordResetService } from "./service.js"

export const passwordResetHandler = async (
  req: Request,
  res: Response
) => {
  const serviceResult = await passwordResetService(parseOrThrow(req.body, passwordResetSchema))
  return res.status(200).send(serviceResult)
}
