import { number } from "zod/v3";
import { patientLookup } from "../pmRepo.js";
import { patientlookupType } from "../schemas.js";

export const patientLookupService = async (
  data: patientlookupType,
  clinicId: number
) => {
  return patientLookup( clinicId, data.patientName, data.patientPhone)
}
