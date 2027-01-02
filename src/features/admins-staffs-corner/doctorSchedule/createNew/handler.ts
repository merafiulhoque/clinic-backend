import { Response } from "express";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { createScheduleSchema } from "../schemas.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { ERR_INVALID_INPUT, ERR_UNAUTHORIZED } from "shared/domainerrors/errors.js";
import { createScheduleService } from "./service.js";
import { formatTime } from "shared/utilities/formatTime.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const createDoctorScheduleHandler = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    const serviceResult = await createScheduleService(parseOrThrow(req.body, createScheduleSchema), req.user.id)
    if (!serviceResult.created){
        const conflictDetails = serviceResult.conflicts.map(
            conflict =>
                `${conflict.clinic} (${conflict.location}): ${formatTime(conflict.startTime)}-${formatTime(conflict.endTime)}`
        ).join("; ");
        throw new AppError(409, `schedule conflicts with existing sessions: ${conflictDetails}`);
    }

    return res.status(201).send("schedule created successfully")
}
