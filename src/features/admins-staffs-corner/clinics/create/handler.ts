import { Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { clinicCreateSchema } from "../schemas.js"
import { clinicCreateService } from "./service.js"
import { AuthenticatedRequest } from "shared/types/express.js"

export const clinicCreateHandler = async (
    req: AuthenticatedRequest,
    res: Response
) => {

    const clinicName = await clinicCreateService(
        parseOrThrow(req.body, clinicCreateSchema),
        req.user.id
    )

    return res.status(201).send(`Clinic: ${clinicName} created successfully`)
}
