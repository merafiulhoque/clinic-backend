import { Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { viewAppointmentSchema } from "../schemas.js";
import { viewAppointmentService } from "./service.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const viewAppointmentsHandler = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const appointments = await viewAppointmentService(
    parseOrThrow(req.query, viewAppointmentSchema),
    req.user.id,
    req.clinicId
  )
  return res.status(200).send(appointments)
}
