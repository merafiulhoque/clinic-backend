import { Request, Response } from "express";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { getpatientQueueSchema } from "../schemas.js";
import { getPatientQueueService } from "./service.js";

export const getPatientQueueHandler = async(
  req: Request,
  res: Response
) => {
  const doctorScheduleId = req.params.doctorScheduleId
  const date = req.query.date

  const result = validateSchema({ doctorScheduleId, date }, getpatientQueueSchema)

  if (!result.success) {
    return res.status(422).send({ error: "invalid input" })
  }
  const queue = await getPatientQueueService(result.data)
  return res.status(200).send(queue)
}
