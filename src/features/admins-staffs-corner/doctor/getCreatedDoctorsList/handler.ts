import { Response } from "express"
import { getDoctorsListService } from "./service.js"
import { AuthenticatedRequest } from "shared/types/express.js"

export const getDoctorsListHandler = async (
    req: AuthenticatedRequest,
    res: Response
) => {
  const list = await getDoctorsListService(req.user.id)
  return res.status(200).send(list)
}
