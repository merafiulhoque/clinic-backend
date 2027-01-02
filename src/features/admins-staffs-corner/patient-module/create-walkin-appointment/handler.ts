import { Response } from "express"
import { bookSlotService } from "features/slot-booking/book-slot/service.js"
import { bookSlotSchema } from "features/slot-booking/schemas.js"
import { AuthenticatedRequest } from "shared/types/express.js"
import { parseOrThrow } from "shared/utilities/validateSchema.js"

export const createWalkinBooking = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const bookingResult = await bookSlotService(
    parseOrThrow(req.body, bookSlotSchema)
  )
  return res.status(200).send(bookingResult)
}
