import { paramsNumberSchema } from "shared/schemas/schemaHelpers.js";
import { validateSchema } from "shared/utilities/validateSchema.js";
import { Request, Response } from "express";
import { getCollectableAmountService } from "./service.js";

export const getCollectableAmountHandler = async (
  req: Request,
  res: Response
) => {
  const result = validateSchema(req.params.appointmentId, paramsNumberSchema)
  if (!result.success) {
    return res.status(422).send({error: "invalid appointment id"})
  }
  const data = await getCollectableAmountService(result.data)
  return res.status(200).send(data)
}
