import { Request, Response } from "express";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { getAppointmentsSchema, verifyOtpSchema } from "../schemas.js";
import { verifyOTPAndGetAppointmentsService } from "./service.js";

export const verifyOTPAndGetAppointmentsHandler = async(
  req: Request,
  res: Response
) => {
  const result = validateSchema(req.body, verifyOtpSchema)
  if (!result.success) {
    return res.status(400).send({error: "invalid input"})
  }
  const appointments = await verifyOTPAndGetAppointmentsService(result.data)
  return res.status(200).send(appointments)
}
