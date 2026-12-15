import { Request, Response } from "express";
import { getAppointmentsSchema } from "../schemas.js";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { sendOtpService } from "./service.js";

export const sendOtpHandler = async(
  req: Request,
  res: Response
) => {
  const result = validateSchema(req.body, getAppointmentsSchema)

  if (!result.success) {
    return res.status(400).send({error: "invalid input provided"})
  }
  const otpData = await sendOtpService(result.data)
  return res.status(200).send(otpData)
}
