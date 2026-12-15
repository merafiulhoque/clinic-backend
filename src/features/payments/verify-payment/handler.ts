import { Request, Response } from "express"
import { validateSchema } from "shared/utilities/validateSchema.js";
import { verifyPaymentSchema } from "../schemas.js";
import { verifyPaymentService } from "./service.js";

export const verifyPaymentHandler = async (
  req: Request,
  res: Response
) => {
  const result = validateSchema(req.body, verifyPaymentSchema);
  
  if (!result.success) {
    return res.status(400).send({error: "invalid payment details"})
  }

  const isVerified = await verifyPaymentService(result.data);

  return res.status(200).send("payment signature verified")
}
