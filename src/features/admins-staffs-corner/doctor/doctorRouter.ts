import { Router } from "express";
import { DOCTOR_ENDPOINTS } from "shared/config/endpoints.js";
import { getUserMiddleware } from "shared/middlewares/getUserMiddleware.js";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { createDoctorHandler } from "./create/handler.js";
import { getDoctorsListHandler } from "./getCreatedDoctorsList/handler.js";
import { allDoctorsLookup } from "./all-doctors/handler.js";
import { rateLimitMiddleware } from "shared/middlewares/rateLimitMiddleware.js";
import { resolveClinicAndRole } from "shared/middlewares/resolveClinicAndRole.js";
import { authorize } from "shared/middlewares/authorize.js";
import { ALL_INTERNAL, OWNER_AND_MANAGER, OWNER_ONLY } from "shared/config/permission/roleGroup.js";

export const doctorRouter = Router()
doctorRouter.use(rateLimitMiddleware(15, 60_000)) // 15 req per min

doctorRouter.post(
  DOCTOR_ENDPOINTS.CREATE,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_ONLY),
  asyncHandler(createDoctorHandler)
)

doctorRouter.get(
  DOCTOR_ENDPOINTS.GET,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_AND_MANAGER),
  asyncHandler(getDoctorsListHandler)
)

doctorRouter.get(
  DOCTOR_ENDPOINTS.ALL,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...ALL_INTERNAL),
  asyncHandler(allDoctorsLookup)
)
