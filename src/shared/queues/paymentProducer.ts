import { PaymentJobData } from "shared/types/index.js";
import { paymentQueue } from "./paymentQueue.js";
import { BOOKING_PAYMENT_QUEUE } from "shared/config/const.js";

export const addPaymentJob = async(
  data: PaymentJobData
) => {
  return paymentQueue.add(
    BOOKING_PAYMENT_QUEUE,
    data,
    {
      attempts: 5,
      backoff: {
        type: "exponential",
        delay: 2000,
      },
      removeOnComplete: {
        age: 86400 // 1 day
      },
      removeOnFail: false
    }
  )
}
