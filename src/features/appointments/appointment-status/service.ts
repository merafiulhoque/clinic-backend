import { PaymentMode, PaymentStatus, PaymentType } from "generated/prisma/enums.js";
import { formatDoctorName } from "shared/utilities/formatDoctorName.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { ViewAppointmentStatusType } from "../schemas.js";
import { viewAppointmentStatus } from "../appointmentRepo.js";
import { formatTime } from "shared/utilities/formatTime.js";

export const viewAppointmentStatusService = async(
  appointmentId: number
) => {
  const appointment: Appointment | null = await viewAppointmentStatus(appointmentId)
  if(!appointment) throw new AppError(404, "appointment details not found")
  return normalize(appointment)
}



type Appointment = {
    patientName: string;
    patientPhone: string;
    appointmentDate: Date;
    startTime: number;
    isInQueue: boolean;
    doctorSchedule: {
        doctorClinic: {
            doctor: {
                firstName: string;
                middleName: string | null;
                lastName: string | null;
                qualification: string;
                additionalQualification: string | null;
                experience: string | null;
                registrationNo: string;
                specialization: string | null;
            };
        };
    };
    payments: {
        status: PaymentStatus;
        amount: number;
        mode: PaymentMode;
        paymentType: PaymentType;
        razorpayPaymentId: string | null;
        paidAt: Date | null;
    }[];
}


const normalize = (a: Appointment): ViewAppointmentStatusType => {
  return {
    patientName: a.patientName,
    patientPhone: a.patientPhone,
    appointmentDate: a.appointmentDate,
    appointmentTime: formatTime(a.startTime),
    isInQueue: a.isInQueue,
    doctorName: formatDoctorName({
      firstName: a.doctorSchedule.doctorClinic.doctor.firstName,
      middleName: a.doctorSchedule.doctorClinic.doctor.middleName,
      lastName: a.doctorSchedule.doctorClinic.doctor.lastName
    }),
    doctorQualification: a.doctorSchedule.doctorClinic.doctor.qualification,
    doctorAdditionalQualification: a.doctorSchedule.doctorClinic.doctor.additionalQualification ?? "",
    doctorRegistrationNo: a.doctorSchedule.doctorClinic.doctor.registrationNo,
    doctorExperience: a.doctorSchedule.doctorClinic.doctor.experience ?? "",
    doctorSpecialization: a.doctorSchedule.doctorClinic.doctor.specialization ?? "",
    paymentId: a.payments[0]?.razorpayPaymentId ?? "not available",
    paymentDate: a.payments[0]?.paidAt ?? new Date(0,0,0,0),
    paymentStatus: a.payments[0]?.status,
    paymentMode: a.payments[0]?.mode,
    paymentType: a.payments[0]?.paymentType,
    paymentAmount: Math.round( a.payments[0]?.amount / 100 )
  }
}
