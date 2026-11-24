export const APPOINTMENT_DURATION = 10 as const //10 minute

export const redisKeyDocPub = (page: number) => `REDIS_KEY_FOR_DOCTORS_IN_PUBLIC_DOMAIN:PAGE:${page}`
export const redisKeyGetStat = (clinicId: number) => `REDIS_KEY_FOR_STATS_OF_CLINIC_ID:${clinicId}`
export const redisKeyForViewAppointments = (clinicId: number, filter: string) => `APPOINTMENTS_CLINIC_${clinicId}_FILTER_${filter}`

export const redisKeyForPasswordReset = (uuid: string) => `REDIS_KEY_FOR_PASSWORD_RESET:UUID_${uuid}`
