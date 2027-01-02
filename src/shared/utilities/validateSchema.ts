import { ZodType } from "zod";
import { AppError } from "./errorHandler.js";
import { ERR_INVALID_INPUT } from "shared/config/messages/errorCodes.js";

export const parseOrThrow = <T extends ZodType>(
  data: unknown,
  schema: T,
  message: string = "invalid input"
) => {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new AppError(422, message, ERR_INVALID_INPUT)
  }
  return result.data
}
