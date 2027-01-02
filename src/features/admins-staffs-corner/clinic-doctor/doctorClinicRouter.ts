import { Router } from "express";
import { DOCTORCLINIC_ENDPOINTS } from "shared/config/endpoints.js";
import { getUserMiddleware } from "shared/middlewares/getUserMiddleware.js";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { assignDoctorhandler } from "./assignDoctorToClinic/handler.js";
import { getClinicDoctorsHandler } from "./get-clinic-doctors/handler.js";
import { rateLimitMiddleware } from "shared/middlewares/rateLimitMiddleware.js";
import { resolveClinicAndRole } from "shared/middlewares/resolveClinicAndRole.js";
import { authorize } from "shared/middlewares/authorize.js";
import { OWNER_AND_MANAGER } from "shared/config/permission/roleGroup.js";

export const doctorClinicRouter = Router()
doctorClinicRouter.use(rateLimitMiddleware(15, 60_000)) // 15 req per min

doctorClinicRouter.post(
  DOCTORCLINIC_ENDPOINTS.ASSIGN,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_AND_MANAGER),
  asyncHandler(assignDoctorhandler)
)

doctorClinicRouter.get(
  DOCTORCLINIC_ENDPOINTS.CLINIC_AND_DOCTORS,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_AND_MANAGER),
  asyncHandler(getClinicDoctorsHandler)
)
