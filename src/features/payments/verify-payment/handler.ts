import { Request, Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { verifyPaymentSchema } from "../schemas.js";
import { verifyPaymentService } from "./service.js";

export const verifyPaymentHandler = async (
  req: Request,
  res: Response
) => {
  await verifyPaymentService(parseOrThrow(req.body, verifyPaymentSchema));

  return res.status(200).send("payment signature verified")
}
