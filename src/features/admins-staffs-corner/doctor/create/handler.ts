import { Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { createDoctorSchema } from "../schemas.js";
import { createDoctorService } from "./service.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const createDoctorHandler = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    const newDoctorId = await createDoctorService(parseOrThrow(req.body, createDoctorSchema), req.user.id)
    return res.status(201).send(`Doctor Created: ${newDoctorId}`)
}
