import { Router } from "express";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { PATIENT_MODULE_ENDPOINTS } from "shared/config/endpoints.js";
import { getUserMiddleware } from "shared/middlewares/getUserMiddleware.js";
import { rateLimitMiddleware } from "shared/middlewares/rateLimitMiddleware.js";
import { createWalkinBooking } from "./create-walkin-appointment/handler.js";
import { viewAppointmentsHandler } from "./view-appointments/handler.js";
import { viewTodaysSchedules } from "./view-todays-schedules/handler.js";
import { patientLookup } from "./patient-lookup/handler.js";

export const pmRouter = Router()
pmRouter.use(rateLimitMiddleware(100, 60*1000)) // 15 req per minute

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.VIEW_APPOINTMENTS,
  getUserMiddleware,
  asyncHandler(viewAppointmentsHandler)
)

pmRouter.post(
  PATIENT_MODULE_ENDPOINTS.WALKIN_PATIENT_REGISTRATION,
  getUserMiddleware,
  asyncHandler(createWalkinBooking)
)

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.VIEW_SCHEDULES,
  getUserMiddleware,
  asyncHandler(viewTodaysSchedules)
)

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.PATIENT_LOOKUP,
  getUserMiddleware,
  asyncHandler(patientLookup)
)
