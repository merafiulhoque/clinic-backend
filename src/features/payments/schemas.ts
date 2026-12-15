import { PaymentType } from "generated/prisma/enums.js";
import { z } from "zod";

export const createPaymentOrderSchema = z.object({
  appointmentId: z
    .number(),
  paymentType: z
    .enum(PaymentType)
})

export type CreatePaymentOrderType = z.infer<typeof createPaymentOrderSchema>

export const verifyPaymentSchema = z.object({
  razorpay_payment_id: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export type VerifyPaymentType = z.infer<typeof verifyPaymentSchema>
