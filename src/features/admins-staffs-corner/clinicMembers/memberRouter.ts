import { Router } from "express";
import { MEMBER_ENDPOINTS } from "shared/config/endpoints.js";
import { getUserMiddleware } from "shared/middlewares/getUserMiddleware.js";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { createMemberHandler } from "./create/handler.js";
import { viewClinicMembers } from "./view-clinic-members/handler.js";
import { rateLimitMiddleware } from "shared/middlewares/rateLimitMiddleware.js";
import { resolveClinicAndRole } from "shared/middlewares/resolveClinicAndRole.js";
import { authorize } from "shared/middlewares/authorize.js";
import { OWNER_AND_MANAGER, OWNER_ONLY } from "shared/config/permission/roleGroup.js";

export const memberRouter = Router()
memberRouter.use(rateLimitMiddleware(20, 60_000)) // 20 req per minute

memberRouter.post(
  MEMBER_ENDPOINTS.CREATE,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_ONLY),
  asyncHandler(createMemberHandler)
)

memberRouter.get(
  MEMBER_ENDPOINTS.MEMBERS,
  getUserMiddleware,
  resolveClinicAndRole,
  authorize(...OWNER_AND_MANAGER),
  asyncHandler(viewClinicMembers)
)
