import { Role } from "generated/prisma/enums.ts";
import type { UserClaim } from "./index.ts";
import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      user?: UserClaim
      accessToken?: string
      role?: Role
      clinicId?: number
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user: UserClaim;
  role: Role;
  clinicId: number;
}

export {}
