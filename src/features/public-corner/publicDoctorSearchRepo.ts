
import { prisma } from "shared/clients/prisma.js";
import { PublicDoctorSearchData } from "./schemas.js";

export const viewDoctors = async (
    searchData: PublicDoctorSearchData
) => {

    // Clinic-level filters must match the SAME clinic.

    const doctorClinicFilter = {
        doctorSchedule: {
            some: {},
        },

        ...(searchData.location || searchData.clinicName
            ? {
                clinics: {
                    ...(searchData.location && {
                        location: {
                            contains: searchData.location.trim(),
                            mode: "insensitive" as const,
                        },
                    }),

                    ...(searchData.clinicName && {
                        name: {
                            contains: searchData.clinicName.trim(),
                            mode: "insensitive" as const,
                        },
                    }),
                },
            }
            : {}),
    };


    return prisma.doctor.findMany({
        where: {
            doctorClinics: {
                some: doctorClinicFilter,
            },

            ...(searchData.doctorName && {
                OR: [
                    {
                        firstName: {
                            contains: searchData.doctorName.trim(),
                            mode: "insensitive",
                        },
                    },
                    {
                        middleName: {
                            contains: searchData.doctorName.trim(),
                            mode: "insensitive",
                        },
                    },
                    {
                        lastName: {
                            contains: searchData.doctorName.trim(),
                            mode: "insensitive",
                        },
                    },
                ],
            }),

            ...(searchData.specialization && {
                specialization: {
                    contains: searchData.specialization.trim(),
                    mode: "insensitive",
                },
            }),
        },

        select: {
            id: true,
            firstName: true,
            middleName: true,
            lastName: true,
            qualification: true,
            additionalQualification: true,
            specialization: true,

            doctorClinics: {
                where: doctorClinicFilter,

                select: {
                    id: true,
                    fees: true,

                    clinics: {
                        select: {
                            id: true,
                            name: true,
                            location: true,
                        },
                    },
                },
            },
        },

        skip: (searchData.page - 1) * searchData.limit,
        take: searchData.limit,

        orderBy: {
            id: "asc",
        },
    });
};




export const viewSchedule = async (
    doctorClinicId: number
) => {
    return prisma.doctorSchedule.findMany({
        where: {
            doctorClinicId
        }
    })
}
