import { Request, Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { collectAmountSchema } from "../schemas.js";
import { collectAmountService } from "./service.js";

export const collectAmountHandler = async (req: Request, res: Response) => {
  const response = await collectAmountService(parseOrThrow(req.body, collectAmountSchema))
  return res.status(200).send(response)
}
