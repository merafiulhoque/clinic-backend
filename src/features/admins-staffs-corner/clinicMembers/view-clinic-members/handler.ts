import { Response } from "express"
import { viewClinicMembersService } from "./service.js"
import { AuthenticatedRequest } from "shared/types/express.js"

export const viewClinicMembers = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const members = await viewClinicMembersService(req.user.id, req.clinicId)
  return res.status(200).send(members)
}
