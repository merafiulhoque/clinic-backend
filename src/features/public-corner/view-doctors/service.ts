import { getDataFromRedis, saveDataInRedis } from "shared/clients/redis.js";
import { viewDoctors } from "../publicDoctorSearchRepo.js";
import {
    rawDoctorsList,
    PublicDoctorSearchData,
    normalizedDoctorList
} from "../schemas.js";
import { redisKeyDocPub } from "shared/config/const.js";

export const viewDoctorsService = async (
    searchData: PublicDoctorSearchData
) => {
  // 1. Generate cache key using all search parameters
  const cacheKey = redisKeyDocPub(normalizeSearchInput(searchData));

  // 2. Check Redis cache
  const redisEntry = await getDataFromRedis<normalizedDoctorList[]>(cacheKey);

  if (!redisEntry) {
    // 4. Normalize database response
    const doctorList = normalizeDoctorsList((await viewDoctors(searchData)));
    await saveDataInRedis(
      cacheKey,
      doctorList,
      5*60
    )
    return doctorList;
  }
  return redisEntry
};

const normalizeDoctorsList = (
    data: rawDoctorsList[]
): normalizedDoctorList[] => {
    return data.map(raw => ({
        doctorId: raw.id,
        doctorName: [
            raw.firstName,
            raw.middleName,
            raw.lastName
        ].filter(Boolean).join(" "),
        doctorQualification: raw.qualification,
        doctorAdditionalQualification: raw.additionalQualification,
        doctorSpecialization: raw.specialization,
        doctorClinics: raw.doctorClinics.map(clinic => ({
            doctorClinicId: clinic.id,
            clinicId: clinic.clinics.id,
            clinicName: clinic.clinics.name,
            clinicLocation: clinic.clinics.location,
            fees: clinic.fees
        }))
    }));
};

const normalizeSearchInput = (data: PublicDoctorSearchData): string => {
    return Object.values(data)
        .filter(value =>
            value !== undefined &&
            value !== null &&
            value !== ""
        )
        .join("_");
};
