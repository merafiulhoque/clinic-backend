import { Request, Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { bookSlotSchema } from "../schemas.js"
import { bookSlotService } from "./service.js"


export const bookSlotHandler = async (
    req: Request,
    res: Response
) => {
    const appointment = await bookSlotService(parseOrThrow(req.body, bookSlotSchema))
    return res.status(201).send(appointment)
}
