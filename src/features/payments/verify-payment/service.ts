import crypto from "node:crypto";
import { VerifyPaymentType } from "../schemas.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { addPaymentJob } from "shared/queues/paymentProducer.js";
import cfg from "shared/config/env.js";

export const verifyPaymentService = async (
  data: VerifyPaymentType
) => {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = data;

  const secret = cfg.RAZORPAY_TEST_KEY_SECRET
  if (!secret) throw new AppError(500, "internal server error")

  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  const isValid = crypto.timingSafeEqual(
    Buffer.from(generatedSignature, "hex"),
    Buffer.from(razorpay_signature, "hex")
  );

  if (!isValid) {
    throw new AppError(400, "Payment signature verification failed");
  }
  await addPaymentJob({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id
  })

  return true;
};
