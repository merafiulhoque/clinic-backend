import { prisma } from "shared/clients/prisma.js"
import { GetAppointmentsType } from "./schemas.js"

export const viewAppointmentStatus = (
  appointmentId: number
) => {
  return prisma.appointment.findFirst({
    where: {
      id: appointmentId
    },
    select: {
      patientName: true,
      patientPhone: true,
      isInQueue: true,
      payments: {
        where: {
          appointmentId
        },
        select: {
          amount: true,
          paymentType: true,
          razorpayPaymentId: true,
          mode: true,
          status: true,
          paidAt: true
        }
      },
      doctorSchedule: {
        select: {
          doctorClinic: {
            select: {
              doctor: {
                select: {
                  firstName: true,
                  middleName: true,
                  lastName: true,
                  qualification: true,
                  additionalQualification: true,
                  specialization: true,
                  registrationNo: true,
                  experience: true,
                }
              }
            }
          }
        }
      },
      startTime: true,
      appointmentDate: true
    }
  })
}


export const getAppointments = (
  data: GetAppointmentsType
) => {
  return prisma.appointment.findMany({
    where: {
      AND: {
        patientName: {
          contains: data.name
        },
        patientPhone: {
          contains: data.phone
        }
      }
    },
    select: {
      id: true,
      appointmentDate: true,
      createdAt: true,
      doctorSchedule: {
        select: {
          doctorClinic: {
            select: {
              doctor: {
                select: {
                  firstName: true
                }
              }
            }
          }
        }
      }
    },
    take: 20,
    orderBy: {
      createdAt: "desc"
    }
  })
}
