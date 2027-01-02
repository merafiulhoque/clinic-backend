import { Router } from "express";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { getUserMiddleware } from "shared/middlewares/getUserMiddleware.js";
import { rateLimitMiddleware } from "shared/middlewares/rateLimitMiddleware.js";
import { createWalkinBooking } from "./create-walkin-appointment/handler.js";
import { viewAppointmentsHandler } from "./view-appointments/handler.js";
import { patientLookup } from "./patient-lookup/handler.js";
import { getPatientQueueHandler } from "./get-paient-queues/handler.js";
import { getSchedulesHandler } from "./get-schedules/handler.js";
import { getCollectableAmountHandler } from "./collectable_fees/handler.js";
import { collectAmountHandler } from "./collect-money/handler.js";
import { resolveClinicAndRole } from "shared/middlewares/resolveClinicAndRole.js";
import { authorize } from "shared/middlewares/authorize.js";
import { PATIENT_MODULE_ENDPOINTS } from "shared/config/endpoints.js";
import { ALL_INTERNAL, RECEPTIONIST_ONLY } from "shared/config/permission/roleGroup.js";

export const pmRouter = Router()
pmRouter.use(rateLimitMiddleware(100, 60*1000)) // 15 req per minute

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.VIEW_APPOINTMENTS,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...ALL_INTERNAL),
  asyncHandler(viewAppointmentsHandler),
)

pmRouter.post(
  PATIENT_MODULE_ENDPOINTS.WALKIN_PATIENT_REGISTRATION,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...RECEPTIONIST_ONLY),
  asyncHandler(createWalkinBooking)
)

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.GET_SCHEDULES,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...ALL_INTERNAL),
  asyncHandler(getSchedulesHandler)
)

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.PATIENT_LOOKUP,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...ALL_INTERNAL),
  asyncHandler(patientLookup)
)

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.GET_PATIENT_QUEUE,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...ALL_INTERNAL),
  asyncHandler(getPatientQueueHandler)
)

pmRouter.get(
  PATIENT_MODULE_ENDPOINTS.GET_COLLECTABLE_AMOUNT,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...RECEPTIONIST_ONLY),
  asyncHandler(getCollectableAmountHandler)
)

pmRouter.post(
  PATIENT_MODULE_ENDPOINTS.COLLECT_AMOUNT,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...RECEPTIONIST_ONLY),
  asyncHandler(collectAmountHandler)
)
