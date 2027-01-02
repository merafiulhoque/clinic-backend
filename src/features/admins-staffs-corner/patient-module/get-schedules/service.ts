import { summarizeDoctorProfile } from "shared/utilities/formatDoctorName.js";
import { getSchedules } from "../pmRepo.js";
import { DoctorScheduleView, GetSchedulesType } from "../schemas.js";

export const getSchedulesService = async (
  data: GetSchedulesType
) => {
  const schedules = await getSchedules(data)
  return normalize(schedules)
}

const normalize = (
  data: {
      startTime: number;
      endTime: number;
      id: number;
      doctorClinicId: number;
      doctorClinic: {
          doctor: {
              firstName: string;
              middleName: string | null;
              lastName: string | null;
              qualification: string;
              additionalQualification: string | null;
              experience: string | null;
              specialization: string | null;
          };
      };
  }[]
): DoctorScheduleView[] => data.map(d => ({
  doctorScheduleId: d.id,
  startTime: d.startTime,
  endTime: d.endTime,
  doctorClinicId: d.doctorClinicId,
  doctorInfo: summarizeDoctorProfile({...d.doctorClinic.doctor})
}))
