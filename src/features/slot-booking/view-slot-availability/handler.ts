import { Request, Response } from "express"
import { parseOrThrow } from "shared/utilities/validateSchema.js"
import { viewSlotSchema } from "../schemas.js"
import { viewSlotService } from "./service.js"

export const viewSlotHandler = async (
    req: Request,
    res: Response
) => {
    const { doctorClinicId } = req.params
    const { date } = req.query

    const parsed = parseOrThrow({doctorClinicId, date}, viewSlotSchema)

    const serviceResponse = await viewSlotService(parsed.doctorClinicId, parsed.date)
    return res.status(200).send(serviceResponse)
}
