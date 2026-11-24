import { redisKeyForPasswordReset } from "shared/config/const.js";
import { passwordResetData } from "../schema.js";
import { redis } from "shared/clients/redis.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { passwordReset } from "../authRepo.js";
import { hashPassword } from "shared/utilities/bcrypt.js";

export const passwordResetService = async(
  data: passwordResetData
) => {
  const email = await redis.get(redisKeyForPasswordReset(data.uuid))
  if (!email) throw new AppError(400, "password reset link expired")

  const passHash = await hashPassword(data.password)
  await passwordReset(email, passHash)
  return "Password changes successfully"
}
