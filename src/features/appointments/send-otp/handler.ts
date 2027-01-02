import { Request, Response } from "express";
import { getAppointmentsSchema } from "../schemas.js";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { sendOtpService } from "./service.js";

export const sendOtpHandler = async(
  req: Request,
  res: Response
) => {
  const otpData = await sendOtpService(parseOrThrow(req.body, getAppointmentsSchema))
  return res.status(200).send(otpData)
}
