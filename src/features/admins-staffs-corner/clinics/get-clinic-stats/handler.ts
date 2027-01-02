import { Response } from "express"
import { getStatService } from "./service.js"
import { AuthenticatedRequest } from "shared/types/express.js"

export const getClinicStatHandler = async (
  req: AuthenticatedRequest,
  res: Response
) => {

  const { totalDoctors, totalMember, totalPatient } = await getStatService(req.clinicId, req.user.id)

  return res.status(200).send({
    totalDoctors, totalMember, totalPatient
  })
}
