import { getDataFromRedis, redis } from "shared/clients/redis.js";
import { GetAppointmentsType, OTPData, VerifyOtpType, ViewAppointments } from "../schemas.js";
import { redisKeyForSaveAppointmentsBeforeOtpVerification, redisKeyForUserDataInRedis, redisKeyToStoreOtp } from "shared/config/const.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { getAppointments } from "../appointmentRepo.js";
import { normalizeAppointments } from "../send-otp/service.js";

export const verifyOTPAndGetAppointmentsService = async (
  data: VerifyOtpType
) => {
  const otpData = await getDataFromRedis<OTPData>(redisKeyToStoreOtp(data.uuid))


  if (!otpData) {
    throw new AppError(404, "otp expired")
  }

  if (otpData.otp !== data.otp) {
    throw new AppError(409, "otp verification failed")
  }


  const userInfo = await getDataFromRedis<GetAppointmentsType>(
    redisKeyForUserDataInRedis(data.uuid)
  )
  if (!userInfo) {
    throw new AppError(502, "something went wrong")
  }

  await Promise.all([
    redis.del(redisKeyToStoreOtp(data.uuid)),
    redis.del(redisKeyForUserDataInRedis(data.uuid))
  ])

  const redisAppointmentData = await getDataFromRedis<ViewAppointments[]>(redisKeyForSaveAppointmentsBeforeOtpVerification(userInfo))
  if (!redisAppointmentData) {
    const appointments = await getAppointments(userInfo)
    return normalizeAppointments(appointments)
  }
  return redisAppointmentData
}
