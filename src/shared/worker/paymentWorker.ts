
import { Worker } from "bullmq";
import { bullRedis } from "shared/clients/bullRedis.js";
import { razorpay } from "shared/clients/razorpay.js";
import { prisma } from "shared/clients/prisma.js";
import {
  AppointmentStatus,
  BookingPaymentStatus,
  PaymentStatus,
  PaymentType,
} from "generated/prisma/client.js";
import { BOOKING_PAYMENT_QUEUE } from "shared/config/const.js";

interface PaymentJobData {
  razorpayOrderId: string;
  razorpayPaymentId: string;
}

export const paymentWorker = new Worker<PaymentJobData>(
  BOOKING_PAYMENT_QUEUE,

  async (job) => {
    const { razorpayOrderId, razorpayPaymentId } = job.data;

    // 1. Find payment record
    const payment = await prisma.payment.findUnique({
      where: {
        razorpayOrderId,
      },
      include: {
        appointment: true,
      },
    });

    if (!payment) {
      throw new Error("Payment record not found");
    }

    // 2. Idempotency check
    if (payment.status === PaymentStatus.SUCCESS) {
      return { success: true, message: "Already processed" };
    }

    // 3. Fetch actual payment details from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(
      razorpayPaymentId
    );

    if (
      razorpayPayment.order_id !== razorpayOrderId ||
      razorpayPayment.amount !== payment.amount ||
      razorpayPayment.currency !== "INR" ||
      razorpayPayment.status !== "captured"
    ) {
      throw new Error("Razorpay payment verification failed");
    }

    // 4. Update database atomically
    await prisma.$transaction(async (tx) => {
      const currentPayment = await tx.payment.findUnique({
        where: { id: payment.id },
      });

      if (!currentPayment) {
        throw new Error("Payment record not found");
      }

      if (currentPayment.status === PaymentStatus.SUCCESS) {
        return;
      }

      if (currentPayment.status !== PaymentStatus.CREATED) {
        throw new Error("Payment is not eligible for processing");
      }

      const paymentUpdate = await tx.payment.updateMany({
        where: {
          id: payment.id,
          status: PaymentStatus.CREATED,
        },
        data: {
          status: PaymentStatus.SUCCESS,
          razorpayPaymentId: razorpayPaymentId,
          paidAt: new Date(),
        },
      });

      if (paymentUpdate.count !== 1) {
        throw new Error("Payment was already processed");
      }

      const appointment = await tx.appointment.findUnique({
        where: {
          id: payment.appointmentId,
        },
      });

      if (!appointment) {
        throw new Error("Appointment not found");
      }

      const isFullPayment =
        currentPayment.paymentType ===
        PaymentType.DOCTOR_CUM_REGISTRATION_FEE;

      const bookingPaymentStatus = isFullPayment
        ? BookingPaymentStatus.PAID
        : appointment.bookingPaymentStatus ===
            BookingPaymentStatus.PAID
          ? BookingPaymentStatus.PAID
          : BookingPaymentStatus.PARTIAL;

      await tx.appointment.update({
        where: {
          id: appointment.id,
        },
        data: {
          bookingPaymentStatus,

          ...(appointment.status !== AppointmentStatus.CANCELLED
            ? {
                status: AppointmentStatus.CONFIRMED,
                isInQueue: isFullPayment
                  ? true
                  : appointment.isInQueue,
              }
            : {}),
        },
      });
    });

    return {
      success: true,
      message: "Payment processed successfully",
    };
  },

  {
    connection: bullRedis,
    concurrency: 5,
  }
);


paymentWorker.on("completed", (job) => {
  console.log(`Payment job ${job.id} completed`);
});

paymentWorker.on("failed", (job, error) => {
  console.error(
    `Payment job ${job?.id} failed:`,
    error.message
  );
});

paymentWorker.on("error", (error) => {
  console.error("Payment worker error:", error);
});
