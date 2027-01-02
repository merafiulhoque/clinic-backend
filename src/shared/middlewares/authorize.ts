import { Request, Response, NextFunction } from "express";
import { Role } from "generated/prisma/enums.js";

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { user, role, clinicId } = req;

    if (!user) {
      return res.status(401).send({ error: "authentication required" });
    }

    if (!role || !clinicId) {
      return res.status(403).send({ error: "clinic access denied" });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(403).send({ error: "permission denied" });
    }

    next();
  };
};