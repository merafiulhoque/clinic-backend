import { AppointmentStatus, BookingPaymentStatus, PaymentMode, PaymentType } from "generated/prisma/enums.js";
import { paramsNumberSchema } from "shared/schemas/schemaHelpers.js";
import z from "zod";



export const viewAppointmentSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("today"),
    limit: z.coerce.number().min(1).max(20),
    page: z.coerce.number().min(1)
  }),

  z.object({
    type: z.literal("all"),
    limit: z.coerce.number().min(1).max(20),
    page: z.coerce.number().min(1)
  }),

  z.object({
    type: z.literal("range"),
    from: z.iso.date(),
    to: z.iso.date(),
    limit: z.coerce.number().min(1).max(20),
    page: z.coerce.number().min(1)
  }).refine(
    (data) => data.from <= data.to,
    {
      message: "Start date must be before or equal to end date",
      path: ["to"],
    },
  ),
]);

export type viewAppointmentFilterType = z.infer<typeof viewAppointmentSchema>;


export type AppointmentView = {
    appointmentId: number;
    patientName: string;
    appointmentDate: Date;
    appointmentTime: number;
    appointmentStatus: AppointmentStatus;
    doctorName: string;
}


export const patientLookupSchema = z.object({
  patientName: z.string().optional(),
  patientPhone: z.string().optional()
})

export type patientlookupType = z.infer<typeof patientLookupSchema>

export const getSchedulesSchema = z.object({
  date: z.coerce.date(),
  clinicId: paramsNumberSchema
})

export type GetSchedulesType = z.infer<typeof getSchedulesSchema>

export interface DoctorScheduleView {
    doctorScheduleId: number;
    startTime: number;
    endTime: number;
    doctorClinicId: number;
    doctorInfo: {
        name: string;
        qualification: string;
        additionalQualification: string | null;
        experience: string | null;
        specialization: string | null;
    };
}


export const getpatientQueueSchema = z.object({
  date: z.coerce.date(),
  doctorScheduleId: paramsNumberSchema
})

export type GetPatientQueueType = z.infer<typeof getpatientQueueSchema>

export const collectAmountSchema = z.object({
  amount: z.number().min(0).positive(),
  appointmentId: paramsNumberSchema,
  paymentMode: z.enum(PaymentMode),
  paymentType: z.enum(PaymentType)
})

export type CollectAmountType = z.infer<typeof collectAmountSchema>

export type GetCollectableAmountResponse = {
  registrationFees: number,
  doctorFees: number,
  bookingPaymentStatus: BookingPaymentStatus
}
