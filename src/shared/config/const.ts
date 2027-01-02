import { GetAppointmentsType } from "features/appointments/schemas.js"
import { PaymentType } from "generated/prisma/enums.js"


export const APPOINTMENT_DURATION = Number(10) //10 minute
export const REGISTRATION_FEES = Number(50) // Rs. 50
export const BOOKING_PAYMENT_QUEUE = "payment-processing" as const
export const OTP_VALIDITY_DURATION = Number(3 * 60) //3 minute

export const ROLE_CACHE_TTL_SECONDS = 30 * 60; // 30 minutes


export const redisKeyDocPub = (searchFilter: string) => `REDIS_KEY_FOR_DOCTORS_IN_PUBLIC_DOMAIN:FILTER:${searchFilter}`
export const redisKeyGetStat = (clinicId: number) => `REDIS_KEY_FOR_STATS_OF_CLINIC_ID:${clinicId}`
export const redisKeyForViewAppointments = (clinicId: number, filter: string) => `APPOINTMENTS_CLINIC_${clinicId}_FILTER_${filter}`
export const redisKeyForSavingDataForCheckout = (appointmentId: number) => `appointment:checkout:${appointmentId}`
export const redisKeyOfBookingPaymentIdempotencyKey = (
  appointmentId: string | number, paymentType: PaymentType
) => `booking:payment:${appointmentId}:${paymentType.toString()}`

export const redisKeyForSaveAppointmentsBeforeOtpVerification = (
  data: GetAppointmentsType
) => `appointments:${data.name}:${data.phone}`

export const redisKeyToStoreOtp = (uuid: string) => `otp:${uuid}`
export const redisKeyForUserDataInRedis = (uuid: string) => `REDIS_KEY_FOR_USERS_DATA:${uuid}`

export const redisKeyForPasswordReset = (uuid: string) => `REDIS_KEY_FOR_PASSWORD_RESET:UUID_${uuid}`

export const redisKeyForCollectableAmount = (appointmentId: number) => `collectable_amount:${appointmentId}`

export const redisRoleCacheKey = (clinicId: number|string, userId: number|string) => `role:${clinicId}:${userId}`


export const CLINIC_ID_HEADER = "x-clinic-id" as const
