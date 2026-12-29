import { Request, Response } from "express";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { collectAmountSchema } from "../schemas.js";
import { collectAmountService } from "./service.js";

export const collectAmountHandler = async (req: Request, res: Response) => {
  const result = validateSchema(req.body, collectAmountSchema)

  if (!result.success) {
    return res.status(400).json({error: "invalid input"})
  }
  const response = await collectAmountService(result.data)
  return res.status(200).send(response)
}
