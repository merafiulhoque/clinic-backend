
import { createHash } from "node:crypto";

import {
    getDataFromRedis,
    saveDataInRedis,
} from "shared/clients/redis.js";

import { viewDoctors } from "../publicDoctorSearchRepo.js";

import {
    rawDoctorsList,
    PublicDoctorSearchData,
    normalizedDoctorList,
} from "../schemas.js";

import { redisKeyDocPub } from "shared/config/const.js";
import { formatDoctorName } from "shared/utilities/formatDoctorName.js";

const CACHE_TTL = 300;
const CACHE_VERSION = "v2";

const normalizeSearchInput = (
    data: PublicDoctorSearchData
): string => {
    const normalized = {
        doctorName: data.doctorName?.trim().toLowerCase() || null,
        specialization: data.specialization?.trim().toLowerCase() || null,
        location: data.location?.trim().toLowerCase() || null,
        clinicName: data.clinicName?.trim().toLowerCase() || null,
        page: data.page,
        limit: data.limit,
    };

    return JSON.stringify(normalized);
};

const generateCacheKey = (
    data: PublicDoctorSearchData
): string => {
    const hash = createHash("sha256")
        .update(normalizeSearchInput(data))
        .digest("hex");

    return redisKeyDocPub(`${CACHE_VERSION}:${hash}`);
};

const normalizeDoctorsList = (
    data: rawDoctorsList[]
): normalizedDoctorList[] => {
    return data.map((raw) => ({
        doctorId: raw.id,

        doctorName: formatDoctorName({firstName: raw.firstName, middleName: raw.middleName, lastName: raw.lastName}),
        doctorQualification: raw.qualification,
        doctorAdditionalQualification: raw.additionalQualification,
        doctorSpecialization: raw.specialization,

        doctorClinics: raw.doctorClinics.map((clinic) => ({
            doctorClinicId: clinic.id,
            clinicId: clinic.clinics.id,
            clinicName: clinic.clinics.name,
            clinicLocation: clinic.clinics.location,
            fees: clinic.fees,
        })),
    }));
};

export const viewDoctorsService = async (
    searchData: PublicDoctorSearchData
): Promise<normalizedDoctorList[]> => {

    const cacheKey = generateCacheKey(searchData);

    // 1. Attempt Redis cache lookup
    try {
        const cachedDoctors =
            await getDataFromRedis<normalizedDoctorList[]>(cacheKey);

        // Empty arrays are valid cache hits.
        if (Array.isArray(cachedDoctors)) {
            return cachedDoctors;
        }
    } catch (error) {
        console.error("Doctor search Redis read failed:", error);
    }

    // 2. Fetch from database
    const rawDoctors = await viewDoctors(searchData);

    // 3. Normalize database response
    const doctors = normalizeDoctorsList(rawDoctors);

    // 4. Cache result without delaying API response
    void saveDataInRedis(
        cacheKey,
        doctors,
        CACHE_TTL
    ).catch((error) => {
        console.error("Doctor search Redis write failed:", error);
    });

    return doctors;
};
