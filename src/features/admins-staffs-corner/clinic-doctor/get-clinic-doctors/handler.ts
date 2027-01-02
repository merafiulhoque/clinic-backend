import {Request, Response} from "express";
import {AppError} from "shared/utilities/errorHandler.js";
import {getClinicDoctorsService} from "features/admins-staffs-corner/clinic-doctor/get-clinic-doctors/service.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const getClinicDoctorsHandler = async (
    req: AuthenticatedRequest,
    res: Response
)=> {
    const clinicId = req.clinicId;

    if(Number.isNaN(clinicId)) throw  new AppError(401, "Invalid request url");
    if(typeof Number(clinicId) !== "number") throw  new AppError(401, "Invalid request url");

    const allClinicsWithDoctors = await  getClinicDoctorsService(req.user.id, 2)
    return res.status(200).send(allClinicsWithDoctors);
}
