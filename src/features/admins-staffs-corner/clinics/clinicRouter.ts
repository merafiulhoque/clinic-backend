import { Router } from "express";
import { CLINIC_ENDPOINTS } from "shared/config/endpoints.js";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { clinicCreateHandler } from "./create/handler.js";
import { getUserMiddleware } from "shared/middlewares/getUserMiddleware.js";
import { getUserClinicInfoHandler } from "./getClinicsOfLoggedInUser/handler.js";
import { getClinicStatHandler } from "./get-clinic-stats/handler.js";
import { rateLimitMiddleware } from "shared/middlewares/rateLimitMiddleware.js";
import { resolveClinicAndRole } from "shared/middlewares/resolveClinicAndRole.js";
import { authorize } from "shared/middlewares/authorize.js";
import { ALL_INTERNAL, OWNER_ONLY } from "shared/config/permission/roleGroup.js";

export const clinicRouter = Router()
clinicRouter.use(rateLimitMiddleware(20, 60_000)) // 20 req per min

clinicRouter.post(
  CLINIC_ENDPOINTS.CREATE,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_ONLY),
  asyncHandler(clinicCreateHandler)
)

clinicRouter.get(
  CLINIC_ENDPOINTS.GET_USER_CLINIC_INFO,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...ALL_INTERNAL),
  asyncHandler(getUserClinicInfoHandler)
)

clinicRouter.get(
  CLINIC_ENDPOINTS.GET_STAT,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...ALL_INTERNAL),
  asyncHandler(getClinicStatHandler)
)
