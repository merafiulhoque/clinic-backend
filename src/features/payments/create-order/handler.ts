import { Request, Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { createPaymentOrderSchema } from "../schemas.js";
import { createPaymentOrderService } from "./service.js";

export const createPaymentOrderHandler = async (
  req: Request,
  res: Response
) => {
  const order = await createPaymentOrderService(parseOrThrow(req.body, createPaymentOrderSchema))
  return res.status(200).send(order)
}
