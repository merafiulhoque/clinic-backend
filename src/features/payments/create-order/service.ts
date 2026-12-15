import { randomUUID } from "node:crypto";
import {
  PaymentType,
  PaymentStatus,
} from "generated/prisma/enums.js";
import { CreatePaymentOrderType } from "../schemas.js";
import {
  redisKeyForSavingDataForCheckout,
  REGISTRATION_FEES,
} from "shared/config/const.js";
import {
  getDoctorFees,
  reservePaymentAttempt,
  updatePaymentOrder,
} from "../paymentRepo.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { razorpay } from "shared/clients/razorpay.js";
import { Orders } from "razorpay/dist/types/orders.js";
import { getDataFromRedis } from "shared/clients/redis.js";
import { AppointmentInfo } from "features/appointments/schemas.js";

export const createPaymentOrderService = async (
  data: CreatePaymentOrderType
): Promise<Orders.RazorpayOrder> => {

  // 1. Calculate fees
  const appointmentInfo =
    await getDataFromRedis<AppointmentInfo>(
      redisKeyForSavingDataForCheckout(data.appointmentId)
    );

  let registrationFee: number;
  let doctorFee: number;

  if (appointmentInfo) {
    registrationFee = appointmentInfo.registrationFees;
    doctorFee = appointmentInfo.doctorFees;
  } else {
    const fees = await getDoctorFees(data.appointmentId);

    if (!fees) {
      throw new AppError(404, "Appointment not found");
    }

    registrationFee = REGISTRATION_FEES;
    doctorFee = fees.doctorSchedule.doctorClinic.fees;
  }

  const amountInRupees =
    data.paymentType === PaymentType.REGISTRATION_FEE
      ? registrationFee
      : registrationFee + doctorFee;

  const amountInPaise = Math.round(amountInRupees * 100);

  // 2. Reserve payment attempt atomically in PostgreSQL
  const reservation = await reservePaymentAttempt({
    appointmentId: data.appointmentId,
    paymentType: data.paymentType,
    amount: amountInPaise,
    idempotencyKey: randomUUID(),
  });

  const payment = reservation.payment;

  // 3. Reuse existing payment
  if (!reservation.isNew) {
    if (payment.status === PaymentStatus.SUCCESS) {
      throw new AppError(409, "Payment already completed");
    }

    if (payment.razorpayOrderId) {
      return razorpay.orders.fetch(payment.razorpayOrderId);
    }

    throw new AppError(
      409,
      "Payment order is being created. Please retry."
    );
  }

  // 4. Create Razorpay order
  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: `payment_${payment.id}`,
  });

  // 5. Save Razorpay order ID
  await updatePaymentOrder(payment.id, {
    razorpayOrderId: order.id,
    amount: Number(order.amount),
    status: PaymentStatus.CREATED,
  });

  return order;
};
