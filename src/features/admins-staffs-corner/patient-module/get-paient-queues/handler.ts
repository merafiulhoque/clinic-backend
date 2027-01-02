import { Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { getpatientQueueSchema } from "../schemas.js";
import { getPatientQueueService } from "./service.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const getPatientQueueHandler = async(
  req: AuthenticatedRequest,
  res: Response
) => {
  const doctorScheduleId = req.params.doctorScheduleId
  const date = req.query.date

  const queue = await getPatientQueueService(parseOrThrow({ doctorScheduleId, date }, getpatientQueueSchema))
  return res.status(200).send(queue)
}
