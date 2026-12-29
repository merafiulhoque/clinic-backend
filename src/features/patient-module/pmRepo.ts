import { AppointmentStatus, BookingPaymentStatus, PaymentMode, PaymentStatus, PaymentType } from "generated/prisma/enums.js"
import { prisma } from "shared/clients/prisma.js"

import { CollectAmountType, GetPatientQueueType, GetSchedulesType, viewAppointmentFilterType } from "./schemas.js";
import { Prisma } from "generated/prisma/client.js";
import { getWeekDayFromDate } from "features/slot-booking/slotsRepo.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { uuid } from "uuidv4";
import { REGISTRATION_FEES } from "shared/config/const.js";

export const viewAppointments = async (
  clinicId: number,
  filter: viewAppointmentFilterType
) => {
  const dateFilter: Prisma.DateTimeFilter = {};

  switch (filter.type) {
    case "today": {
      const today = new Date();

      const start = new Date(Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      ));
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);

      dateFilter.gte = start;
      dateFilter.lt = end;
      break;
    }

    case "range": {
      dateFilter.gte = new Date(filter.from);
      dateFilter.lte = new Date(filter.to);
      break;
    }

    case "all":
      break;
  }

  return prisma.appointment.findMany({
    where: {
      ...(filter.type !== "all" && { appointmentDate: dateFilter }),

      status: {
        in: [AppointmentStatus.CONFIRMED, AppointmentStatus.PENDING],
      },

      doctorSchedule: {
        doctorClinic: {
          clinicId,
        },
      },
    },

    select: {
      id: true,
      patientName: true,
      appointmentDate: true,
      startTime: true,
      status: true,

      doctorSchedule: {
        select: {
          doctorClinic: {
            select: {
              doctor: {
                select: {
                  firstName: true,
                  middleName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      },
    },

    take: filter.limit,
    skip: (filter.page - 1) * filter.limit,

    orderBy: [
      { appointmentDate: "asc" },
      { startTime: "asc" },
    ],
  });
};



export const viewTodaySchedules = async(
  clinicId: number,
  date: Date
) => {
  const weekDay = getWeekDayFromDate(date)
  return prisma.$queryRaw`
      select
        d."firstName",
        d."middleName",
        d."lastName",
        d."qualification",
        ds.id,
        ds."startTime",
        ds."endTime",
        max(ap."endTime") as "lastAppointmentEnd"
      from "Doctor" d
      inner join "DoctorClinic" dc
        on d.id = dc."doctorId"
        and dc."clinicId" = ${clinicId}
      inner join "DoctorSchedule" ds
        on dc.id = ds."doctorClinicId"
        and ds."dayOfWeek" = ${weekDay}
      left join "Appointment" ap
        on ap."doctorScheduleId" = ds.id
        and ap."appointmentDate" = ${date}
        and ap.status <> 'CANCELLED'
      group by
        d."firstName",
        d."middleName",
        d."lastName",
        d."qualification",
        ds.id
      ;
    `
}


// export const viewTodaySchedules = async (
//   clinicId: number,
//   date: Date
// ) => {
//   const weekDay = getWeekDayFromDate(date);
//
//   return prisma.doctorSchedule.findMany({
//     where: {
//       dayOfWeek: weekDay,
//       doctorClinic: {
//         clinicId,
//       },
//     },
//     select: {
//       id: true,
//       startTime: true,
//       endTime: true,
//
//       doctorClinic: {
//         select: {
//           doctor: {
//             select: {
//               firstName: true,
//               middleName: true,
//               lastName: true,
//               qualification: true,
//             },
//           },
//         },
//       },
//
//       appointments: {
//         where: {
//           appointmentDate: date,
//           status: {
//             not: "CANCELLED",
//           },
//         },
//         orderBy: {
//           endTime: "desc",
//         },
//         take: 1,
//         select: {
//           endTime: true,
//         },
//       },
//     },
//   });
// };


export const patientLookup = async (
  clinicId: number,
  patientName: string = "",
  patientPhone: string = ""
) => {
  return prisma.$queryRaw`
    SELECT DISTINCT
      a."patientName",
      a."patientPhone"
    FROM "Appointment" a
    INNER JOIN "DoctorSchedule" ds
      ON a."doctorScheduleId" = ds.id
    INNER JOIN "DoctorClinic" dc
      ON ds."doctorClinicId" = dc.id
    WHERE
      dc."clinicId" = ${clinicId}
      AND (${patientName} = '' OR a."patientName" ILIKE ${`%${patientName}%`})
      AND (${patientPhone} = '' OR a."patientPhone" ILIKE ${`%${patientPhone}%`})
    LIMIT 10
  `;
};


export const getSchedules = (
  data: GetSchedulesType
) => {
  return prisma.doctorSchedule.findMany({
    where: {
      dayOfWeek: getWeekDayFromDate(data.date),
      doctorClinic: {
        clinicId: data.clinicId
      }
    },
    select: {
      id: true,
      doctorClinicId: true,
      startTime: true,
      endTime: true,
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
              experience: true,
            }
          }
        }
      }
    }
  })
}


export const getPatientQueue = (data: GetPatientQueueType) => {
    const day = new Date(data.date);
    day.setUTCHours(0, 0, 0, 0);

    return prisma.appointment.findMany({
        where: {
            appointmentDate: day,          // ← exact date match
            doctorScheduleId: data.doctorScheduleId
        },
        select: {
            id: true,
            patientName: true,
            startTime: true,
            patientPhone: true,
            status: true,
            bookingPaymentStatus: true,
            isInQueue: true,
        },
        orderBy: {
            createdAt: "asc",
        },
    });
};


export const getCollectableAmount = (appointmentId: number) => {
  return prisma.appointment.findUnique({
    where: {
      id: appointmentId
    },
    select: {
      bookingPaymentStatus: true,
      doctorSchedule: {
        select: {
          doctorClinic: {
            select: {
              fees: true
            }
          }
        }
      }
    }
  })
}


export const collectAmount = async (data: CollectAmountType) => {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
        SELECT id FROM "Appointment" WHERE id=${data.appointmentId} FOR UPDATE
      `
    const appointment = await tx.appointment.findFirst({
      where: {
        id: data.appointmentId,
        bookingPaymentStatus: {
          in: [BookingPaymentStatus.PARTIAL, BookingPaymentStatus.UNPAID]
        }
      },
      select: {
        bookingPaymentStatus: true,
        doctorSchedule: {
          select: {
            doctorClinic: {
              select: {
                fees: true
              }
            }
          }
        }
      }
    })
    if (!appointment) {
      throw new AppError(404, "Appointment not found");
    }

    const collectableAmount = appointment.bookingPaymentStatus === BookingPaymentStatus.UNPAID ?
        REGISTRATION_FEES + appointment.doctorSchedule.doctorClinic.fees :
      appointment.bookingPaymentStatus === BookingPaymentStatus.PARTIAL ?
        appointment.doctorSchedule.doctorClinic.fees : 0

    console.log("IN DB:: ", appointment, collectableAmount, data.amount)

    if (collectableAmount !== data.amount) {
      throw new AppError(400, `collectable amount: ${collectableAmount}, data.amount ${data.amount}`)
    }

    await tx.payment.create({
      data: {
        idempotencyKey: uuid(),
        appointmentId: data.appointmentId,
        amount: data.amount * 100 , // payment record in paise
        mode: data.paymentMode,
        status: PaymentStatus.SUCCESS,
        paymentType: data.paymentType,
        paidAt: new Date()
      },
      select: {
        id: true,
      }
    })

    await tx.appointment.update({
      where: {
        id: data.appointmentId
      },
      data: {
        status: AppointmentStatus.CONFIRMED,
        bookingPaymentStatus: BookingPaymentStatus.PAID,
        isInQueue: true
      }
    })

  })
}
