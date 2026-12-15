import { Queue } from "bullmq";
import { bullRedis } from "shared/clients/bullRedis.js";
import { BOOKING_PAYMENT_QUEUE } from "shared/config/const.js";

export const paymentQueue = new Queue(
  BOOKING_PAYMENT_QUEUE,
  {
    connection: bullRedis
  }
)
