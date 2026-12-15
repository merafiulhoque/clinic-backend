import { Request, Response } from "express";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { createPaymentOrderSchema } from "../schemas.js";
import { createPaymentOrderService } from "./service.js";

export const createPaymentOrderHandler = async (
  req: Request,
  res: Response
) => {
  const result = validateSchema(req.body, createPaymentOrderSchema)
  if (!result.success) return res.status(400).send("bad request")
  const order = await createPaymentOrderService(result.data)
  return res.status(200).send(order)
}
