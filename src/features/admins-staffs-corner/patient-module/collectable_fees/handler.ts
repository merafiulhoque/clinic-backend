import { paramsNumberSchema } from "shared/schemas/schemaHelpers.js";
import { parseOrThrow } from "shared/utilities/validateSchema.js";
import { Response } from "express";
import { getCollectableAmountService } from "./service.js";
import { AuthenticatedRequest } from "shared/types/express.js";

export const getCollectableAmountHandler = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const data = await getCollectableAmountService(parseOrThrow(req.params.appointmentId, paramsNumberSchema))
  return res.status(200).send(data)
}
