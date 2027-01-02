import { Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { getSchedulesSchema } from "../schemas.js";
import { getSchedulesService } from "./service.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const getSchedulesHandler = async(
  req: AuthenticatedRequest,
  res: Response
) => {
  const date = req.query.date

  const schedules = await getSchedulesService(
    parseOrThrow({date, clinicId: req.clinicId}, getSchedulesSchema)
  )
  return res.status(200).send(schedules)
}
