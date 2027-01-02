import { Request, Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import {  verifyOtpSchema } from "../schemas.js";
import { verifyOTPAndGetAppointmentsService } from "./service.js";

export const verifyOTPAndGetAppointmentsHandler = async(
  req: Request,
  res: Response
) => {
  const appointments = await verifyOTPAndGetAppointmentsService(parseOrThrow(req.body, verifyOtpSchema))
  return res.status(200).send(appointments)
}
