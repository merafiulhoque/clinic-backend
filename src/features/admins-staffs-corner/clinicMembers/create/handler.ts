import { Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { memberCreateSchema } from "../schemas.js"
import { AppError } from "shared/utilities/errorHandler.js"
import { ERR_INVALID_INPUT, ERR_UNAUTHORIZED } from "shared/domainerrors/errors.js"
import { memberCreateService } from "./service.js"
import { AuthenticatedRequest } from "shared/types/express.js"

export const createMemberHandler = async (
    req: AuthenticatedRequest,
    res: Response
) => {

  await memberCreateService(
    parseOrThrow(req.body, memberCreateSchema),
    req.user.id
  )
    return res.status(201).send("member created")
}
