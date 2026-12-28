import { BookingPaymentStatus } from "generated/prisma/enums.js"
import { getCollectableAmount } from "../pmRepo.js"
import { AppError } from "shared/utilities/errorHandler.js"
import { REGISTRATION_FEES } from "shared/config/const.js"

export const getCollectableAmountService = async (
  appointmentId: number
) => {
  const rawData = await getCollectableAmount(appointmentId)
  if (!rawData) throw new AppError(404, "booking details not found")
  if (rawData.bookingPaymentStatus === BookingPaymentStatus.PARTIAL) {
    return rawData.doctorSchedule.doctorClinic.fees
  }
  return REGISTRATION_FEES + rawData.doctorSchedule.doctorClinic.fees
}
