const BASE = "/api/v1" //applied for all routes

export const PREFIX_AUTH = BASE + "/auth"

export const AUTH_ENDPOINTS = {
  SIGNUP: "/signup",
  SIGNIN: "/signin",
  SIGNOUT: "/signout",
  ME: "/me",
  PASSWORD_RESET_LINK: "/password-reset-link",
  PASSWORD_RESET: "/password-reset"
} as const

export const PREFIX_CLINIC = BASE + "/clinic"

export const CLINIC_ENDPOINTS = {
  CREATE: "/create",
  GET_USER_CLINIC_INFO: "/get-info",
  GET_STAT: "/:clinicId/get-stat"
} as const

export const PREFIX_MEMBER = BASE + "/member"

export const MEMBER_ENDPOINTS = {
  CREATE: "/create",
  MEMBERS: "/:clinicId/members"
} as const

export const PREFIX_DOCTOR = BASE + "/doctor"
export const DOCTOR_ENDPOINTS = {
  CREATE: "/create",
  GET: "/get-list",
  ALL: "/all-doctors-lookup"
} as const

export const PREFIX_SCHEDULE = BASE + "/schedule"
export const SCHEDULE_ENDPOINTS = {
  CREATE: "/create"
} as const

export const PREFIX_DOCTOR_CLINIC = BASE + "/doctor-clinic"

export const DOCTORCLINIC_ENDPOINTS = {
  ASSIGN: "/assign",
  CLINIC_AND_DOCTORS: "/all"
} as const

export const PREFIX_PUBLIC_CORNER = BASE + "/public-corner"

export const PUBLIC_ENDPOINTS = {
  VIEW_DOCTORS: "/view-doctors",
  GET_SCHEDULE: "/:doctorClinicId/schedule",
  GET_SLOTS: "/:doctorClinicId/slots",
  BOOK_SLOT: "/book-slot"
} as const

export const PREFIX_PATIENT_MODULE = BASE + "/patient-module"

export const PATIENT_MODULE_ENDPOINTS = {
  VIEW_APPOINTMENTS: "/:clinicId/appointments",
  VIEW_SCHEDULES: "/:clinicId/schedules",
  WALKIN_PATIENT_REGISTRATION: "/walkin-patient-registration",
  PATIENT_LOOKUP: "/:clinicId/patient-lookup"
} as const
