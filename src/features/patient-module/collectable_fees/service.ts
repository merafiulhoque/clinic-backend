import { getCollectableAmount } from "../pmRepo.js"
import { AppError } from "shared/utilities/errorHandler.js"
import { redisKeyForCollectableAmount, REGISTRATION_FEES } from "shared/config/const.js"
import { saveDataInRedis } from "shared/clients/redis.js"
import { GetCollectableAmountResponse } from "../schemas.js"

export const getCollectableAmountService = async (
  appointmentId: number
) => {
  const rawData = await getCollectableAmount(appointmentId)

  if (!rawData) throw new AppError(404, "booking details not found")
  const data: GetCollectableAmountResponse = {
    registrationFees: REGISTRATION_FEES,
    doctorFees: rawData.doctorSchedule.doctorClinic.fees,
    bookingPaymentStatus: rawData.bookingPaymentStatus
  }

  return data
}
