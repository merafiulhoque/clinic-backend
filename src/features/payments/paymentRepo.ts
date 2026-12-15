
import { prisma } from "shared/clients/prisma.js";
import {
  PaymentMode,
  PaymentStatus,
  PaymentType,
} from "generated/prisma/enums.js";
import { AppError } from "shared/utilities/errorHandler.js";

interface ReservePaymentAttemptInput {
  appointmentId: number;
  paymentType: PaymentType;
  amount: number;
  idempotencyKey: string;
}

export const getDoctorFees = (appointmentId: number) => {
  return prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: {
      doctorSchedule: {
        select: {
          doctorClinic: {
            select: {
              fees: true,
            },
          },
        },
      },
    },
  });
};

// Atomically find an existing attempt or reserve a new one.
export const reservePaymentAttempt = async (
  data: ReservePaymentAttemptInput
) => {
  return prisma.$transaction(async (tx) => {

    // Serialize requests for the same appointment + payment type.
    const lockKey = `${data.appointmentId}:${data.paymentType}`;

    await tx.$queryRaw`
      SELECT pg_advisory_xact_lock(
        hashtextextended(${lockKey}, 0)
      )::text AS lock_result
    `;

    // Check whether this payment obligation is already completed.
    const successfulPayment = await tx.payment.findFirst({
      where: {
        appointmentId: data.appointmentId,
        paymentType: data.paymentType,
        status: PaymentStatus.SUCCESS,
      },
    });

    if (successfulPayment) {
      throw new AppError(409, "Payment already completed");
    }

    // Check for an existing active attempt.
    const existingPayment = await tx.payment.findFirst({
      where: {
        appointmentId: data.appointmentId,
        paymentType: data.paymentType,
        status: {
          in: [
            PaymentStatus.CREATED,
          ],
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (existingPayment) {
      return {
        payment: existingPayment,
        isNew: false,
      };
    }

    // Reserve a new payment attempt.
    const payment = await tx.payment.create({
      data: {
        appointmentId: data.appointmentId,
        paymentType: data.paymentType,
        amount: data.amount,
        idempotencyKey: data.idempotencyKey,
        mode: PaymentMode.ONLINE,
        status: PaymentStatus.CREATED,
      },
    });

    return {
      payment,
      isNew: true,
    };
  });
};

// Save Razorpay order details.
export const updatePaymentOrder = (
  paymentId: number,
  data: {
    razorpayOrderId: string;
    amount: number;
    status: PaymentStatus;
  }
) => {
  return prisma.payment.update({
    where: {
      id: paymentId,
    },
    data: {
      razorpayOrderId: data.razorpayOrderId,
      amount: data.amount,
      status: data.status,
    },
  });
};
