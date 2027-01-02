import { Response } from "express"
import { userClinicInfoService } from "./service.js"
import { UserClinicInfo } from "../schemas.js"
import { AuthenticatedRequest } from "shared/types/express.js"


export const getUserClinicInfoHandler = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    const userClinics: UserClinicInfo[] = await userClinicInfoService(req.user.id)
    return res.status(200).send(userClinics)
}
