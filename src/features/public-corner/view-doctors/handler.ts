
import { Request, Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { publicDoctorSearchSchema } from "../schemas.js";
import { viewDoctorsService } from "./service.js";

export const viewDoctorsHandler = async (
    req: Request,
    res: Response
) => {
  const doctors = await viewDoctorsService(
    parseOrThrow(req.query, publicDoctorSearchSchema, "Invalid search parameters")
  );

    return res.status(200).json(doctors);
};
