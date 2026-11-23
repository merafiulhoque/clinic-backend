import { Request, Response } from "express";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { patientLookupSchema } from "../schemas.js";
import { patientLookupService } from "./service.js";

export const patientLookup = async(
  req: Request,
  res: Response
) => {
  const user = req.user
  if (!user) return res.status(401).send({ error: "session expired, login required" })
  const clinicId = Number(req.params.clinicId)

  if(!Number.isInteger(clinicId) || clinicId <= 0) return res.status(400).send({error: "bad request"})

  const result = validateSchema(req.query, patientLookupSchema)
  if (!result.success) return res.status(422).send({ error: "invalid input" })
  const patients = await patientLookupService(result.data, clinicId)
  return res.status(200).send(patients)
}
