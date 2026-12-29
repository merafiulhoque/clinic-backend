import { CollectAmountType } from "../schemas.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { getCollectableAmountService } from "../collectable_fees/service.js";
import { BookingPaymentStatus } from "generated/prisma/enums.js";
import { collectAmount } from "../pmRepo.js";

export const collectAmountService = async (data: CollectAmountType) => {

  const collectableAmountResponse = await getCollectableAmountService(data.appointmentId)


  const collectableAmount = collectableAmountResponse.bookingPaymentStatus === BookingPaymentStatus.PARTIAL
    ? collectableAmountResponse.doctorFees :
    collectableAmountResponse.bookingPaymentStatus === BookingPaymentStatus.UNPAID ?
      collectableAmountResponse.doctorFees + collectableAmountResponse.registrationFees : 0

  console.log("In service::", collectableAmountResponse, collectableAmount, data.amount)

  if (collectableAmount !== data.amount) {
    throw new AppError(400, "amount mismatch")
  }
  await collectAmount(data)
  return `Amount Rs. ${collectableAmount} collected successfully`
}
