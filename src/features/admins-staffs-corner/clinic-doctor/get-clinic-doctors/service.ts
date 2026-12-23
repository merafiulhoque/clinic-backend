import {getAssignedDoctors} from "features/admins-staffs-corner/clinic-doctor/clinicDoctorRepo.js";
import { formatDoctorName } from "shared/utilities/formatDoctorName.js";

export const getClinicDoctorsService = async (
    ownerId: number,
    clinicId: number
) => {
    const clinicsWithDoctors = await getAssignedDoctors(ownerId, clinicId)
    return normalize(clinicsWithDoctors)
}

const normalize = (
    clinicsWithDoctors:  {
        id: number;
        doctorClinic: {
            id: number;
            doctor: {
                firstName: string;
                middleName: string | null;
                lastName: string | null;
            };
        }[];
    }[]
)=> {
  return clinicsWithDoctors.map(cAndD => ({
    clinicId: cAndD.id,
    doctorsOfThisClinic: cAndD.doctorClinic.map(doctor => ({
      doctorClinicId: doctor.id,
      doctorName: formatDoctorName({...doctor.doctor})
      }))
    }))
}
