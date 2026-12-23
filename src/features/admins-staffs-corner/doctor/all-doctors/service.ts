import { formatDoctorName } from "shared/utilities/formatDoctorName.js"
import { viewAllDoctors } from "../doctorRepo.js"

export const viewAllDoctorsService = async (
  PAGE: number,
  LIMIT: number
) => {
  const doctors = await viewAllDoctors(PAGE, LIMIT)
  return normalize(doctors)
}


const normalize = (
  data: {
      id: number;
      firstName: string;
      middleName: string | null;
      lastName: string | null;
      qualification: string;
  }[]
): {
    doctorId: number,
    doctorName: string,
    doctorQualification: string
   }[] => {
  return data.map(doctor => ({
    doctorId: doctor.id,
    doctorName: formatDoctorName({
      firstName: doctor.firstName,
      middleName: doctor.middleName,
      lastName: doctor.lastName
    }),
    doctorQualification: doctor.qualification
  }))
}
