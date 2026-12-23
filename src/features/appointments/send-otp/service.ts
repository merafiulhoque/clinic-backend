import { AppError } from "shared/utilities/errorHandler.js";
import { getAppointments } from "../appointmentRepo.js";
import { GetAppointmentsType, ViewAppointments } from "../schemas.js";
import { getDataFromRedis, saveDataInRedis } from "shared/clients/redis.js";
import { OTP_VALIDITY_DURATION, redisKeyForSaveAppointmentsBeforeOtpVerification, redisKeyForUserDataInRedis, redisKeyToStoreOtp } from "shared/config/const.js";
import { generateOTP } from "shared/utilities/otpGenerator.js";
import { generateUUID } from "shared/utilities/uuidGenerator.js";
import { formatDoctorName } from "shared/utilities/formatDoctorName.js";


export const sendOtpService = async(
  data: GetAppointmentsType
) => {
  let appointments = await getDataFromRedis<ViewAppointments[]>(redisKeyForSaveAppointmentsBeforeOtpVerification(data))

  if (appointments === null || !appointments) {
    const dbAppointments = await getAppointments(data)
    appointments = normalizeAppointments(dbAppointments)
  }

  if (appointments.length === 0) throw new AppError(404, "no appointments found")

  const uuid = generateUUID()
  const otp = generateOTP()

  await Promise.all([
    saveDataInRedis(
      redisKeyForUserDataInRedis(uuid),
      data,
      5 * 60 // 5 minutes
    ),
    saveDataInRedis(
      redisKeyForSaveAppointmentsBeforeOtpVerification(data),
      appointments,
      10 * 60 // 10 minutes
    ),
    saveDataInRedis(
      redisKeyToStoreOtp(uuid),
      {
        otp,
        validFor: OTP_VALIDITY_DURATION,
        uuid,
      },
      OTP_VALIDITY_DURATION
    )
  ]);

  return {
    otp,
    validFor: OTP_VALIDITY_DURATION,
    uuid,
  }
}

export const normalizeAppointments = (
  data: {
      appointmentDate: Date;
      createdAt: Date;
      id: number;
      doctorSchedule: {
          doctorClinic: {
              doctor: {
                  firstName: string;
              };
          };
      };
  }[]
): ViewAppointments[] => {
  if (!data || data.length === 0) return []
  return data.map(d => ({
    appointmentDate: d.appointmentDate,
    bookedOn: d.createdAt,
    appointmentId: d.id,
    doctorName: `${formatDoctorName({ firstName: d.doctorSchedule.doctorClinic.doctor.firstName , middleName: null, lastName: null})}`
  }))
}
