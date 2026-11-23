import { Request, Response } from "express"
import { bookSlotService } from "features/slot-booking/book-slot/service.js"
import { bookSlotSchema } from "features/slot-booking/schemas.js"
import { validateSchema } from "shared/utilities/validateSchema.js"

export const createWalkinBooking = async (
  req: Request,
  res: Response
) => {
  const user = req.user
  if (!user) return res.status(401).send({ error: "session expired, signin again" })
  const result = validateSchema(req.body, bookSlotSchema)
  if (!result.success) return res.status(422).send({ error: "invalid input" })
  const bookingResult = await bookSlotService(result.data)
  return res.status(200).send(bookingResult)
}
