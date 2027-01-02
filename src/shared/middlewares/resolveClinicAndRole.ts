import { Request, Response, NextFunction } from "express";
import { CLINIC_ID_HEADER } from "shared/config/const.js";
import { getUserClinicRole } from "shared/repository/getUserClinicRole.js";

export const resolveClinicAndRole = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user
  if (!user) {
    return res.status(403).send({error: "access denied"})
  }
  const raw = req.headers[CLINIC_ID_HEADER];
  if (
    typeof raw !== "string" ||
    !/^[1-9]\d*$/.test(raw)
  ) {
    return res.status(400).send({
      error: "invalid clinic id"
    });
  }

  try {
    const clinicId = Number(raw); // NaN, 0, and 1.5 are rejected by the repository

    req.role = await getUserClinicRole(clinicId, user.id);
    req.clinicId = clinicId;
    next();
  } catch (error) {
    next(error); // AppError 400/403 flows to your error handler
  }
};
