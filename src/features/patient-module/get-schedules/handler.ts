import { Request, Response } from "express";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { getSchedulesSchema } from "../schemas.js";
import { getSchedulesService } from "./service.js";

export const getSchedulesHandler = async(
  req: Request,
  res: Response
) => {
  const clinicId = req.params.clinicId
  const date = req.query.date
  const result = validateSchema({clinicId, date}, getSchedulesSchema)
  if (!result.success) {
    return res.status(422).send({error: "invalid input"})
  }
  const schedules = await getSchedulesService(result.data)
  return res.status(200).send(schedules)
}
