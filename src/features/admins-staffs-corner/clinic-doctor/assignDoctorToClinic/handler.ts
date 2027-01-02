import { Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { assignDoctorToClinicSchema } from "../schemas.js"
import { assignDoctorService } from "./service.js"
import { AuthenticatedRequest } from "shared/types/express.js"

export const assignDoctorhandler = async (
    req: AuthenticatedRequest,
    res: Response
) => {
  const serviceResponse = await assignDoctorService(parseOrThrow(req.body, assignDoctorToClinicSchema), req.user.id)
  return res.status(200).send(serviceResponse)
}
