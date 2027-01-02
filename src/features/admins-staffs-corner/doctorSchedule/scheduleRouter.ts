import { Router } from "express";
import { SCHEDULE_ENDPOINTS } from "shared/config/endpoints.js";
import { getUserMiddleware } from "shared/middlewares/getUserMiddleware.js";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { createDoctorScheduleHandler } from "./createNew/handler.js";
import { rateLimitMiddleware } from "shared/middlewares/rateLimitMiddleware.js";
import { resolveClinicAndRole } from "shared/middlewares/resolveClinicAndRole.js";
import { authorize } from "shared/middlewares/authorize.js";
import { OWNER_AND_MANAGER } from "shared/config/permission/roleGroup.js";

export const scheduleRouter = Router()
scheduleRouter.use(rateLimitMiddleware(10, 60_000)) // 10 req per min

scheduleRouter.post(
  SCHEDULE_ENDPOINTS.CREATE,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_AND_MANAGER) ,
  asyncHandler(createDoctorScheduleHandler)
)
