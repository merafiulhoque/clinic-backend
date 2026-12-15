import { Request, Response } from "express"
import { viewAppointmentStatusService } from "./service.js"

export const viewAppointmentStatusHandler = async (
  req: Request,
  res: Response
) => {
  const appointmentId = req.params.appointmentId
  const id = Number(appointmentId)
  if (
    !Number.isFinite(id) ||
    !Number.isInteger(id) ||
    id <= 0
  ) {
    return res.status(400).send({error: "bad request"})
  }
  const appointmentDetails = await viewAppointmentStatusService(Number(appointmentId))
  return res.status(200).send(appointmentDetails)
}
