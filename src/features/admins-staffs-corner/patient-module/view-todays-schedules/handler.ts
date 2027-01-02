import { Request, Response } from "express";
import { viewScheduleService } from "./service.js";

export const viewTodaysSchedules = async(
  req: Request,
  res: Response
) => {
  const user = req.user
  if (!user) return res.status(401).send({ error: "session expired, login required" })

  const clinicId = Number(req.params.clinicId)

  if (!Number.isInteger(clinicId) || clinicId <= 0) return res.status(400).send({ error: "bad request" })
  const schedules = await viewScheduleService(clinicId)
  return res.status(200).send(schedules)
}
