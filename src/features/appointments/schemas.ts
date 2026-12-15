import { AppointmentStatus, PaymentMode, PaymentStatus, PaymentType } from "generated/prisma/enums.js";
import z from "zod";

export type AppointmentInfo = {
    appointmentId: number;
    patientName: string;
    doctorName: string;
    clinicName: string;
    clinicLocation: string;
    appointmentDate: string;
    appointmentTime: string;
    AppointmentStatus: AppointmentStatus;
    doctorFees: number;
    registrationFees: number;
}


export type ViewAppointmentStatusType = {
    patientName: string;
    patientPhone: string;
    appointmentDate: Date;
    appointmentTime: string;
    isInQueue: boolean;
    doctorName: string;
    doctorQualification: string;
    doctorAdditionalQualification: string | null;
    doctorRegistrationNo: string;
    doctorExperience: string | null;
    doctorSpecialization: string | null;
    paymentId: string | null;
    paymentDate: Date | null;
    paymentStatus: PaymentStatus;
    paymentMode: PaymentMode;
    paymentType: PaymentType;
    paymentAmount: number;
}

export const getAppointmentsSchema = z.object({
  phone: z.string().length(10),
  name: z.string()
})

export type GetAppointmentsType = z.infer<typeof getAppointmentsSchema>

export const verifyOtpSchema = z.object({
  otp: z.string().length(6),
  uuid: z.uuid()
})

export type VerifyOtpType = z.infer<typeof verifyOtpSchema>

export type OTPData = {
    otp: string;
    validFor: number;
    uuid: string;
}

export type ViewAppointments = {
    appointmentDate: Date;
    bookedOn: Date;
    appointmentId: number;
    doctorName: string;
}
