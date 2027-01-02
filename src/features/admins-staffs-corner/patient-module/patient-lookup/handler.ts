import { Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { patientLookupSchema } from "../schemas.js";
import { patientLookupService } from "./service.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const patientLookup = async(
  req: AuthenticatedRequest,
  res: Response
) => {
  const patients = await patientLookupService(
    parseOrThrow(req.query, patientLookupSchema),
    req.clinicId
  )
  return res.status(200).send(patients)
}
