import { redis } from "shared/clients/redis.js";
import { redisKeyForPasswordReset } from "shared/config/const.js";
import cfg from "shared/config/env.js";
import { emailExist } from "shared/repository/sharedRepo.js";
import { AppError } from "shared/utilities/errorHandler.js";
import { v4 as uuidv4 } from "uuid"

export const passwordResetService = async (
  email: string
) => {
  const emailValid = !!(await emailExist(email))
  if (!emailValid) throw new AppError(400, "bad request")
  let identifier = uuidv4()

  for (let i = 1; i <= 3; i++) {
    const keySafe = await checkKeySafe(identifier)
    if (keySafe) break
    identifier = uuidv4()
  }

  await redis.set(
    redisKeyForPasswordReset(identifier),
    email,
    {
      expiration: {
        type: "EX",
        value: 5*60 // 5 minutes
      }
    }
  )

  return `${cfg.ALLOWED_ORIGIN!}/password-reset/${identifier}`
}

const checkKeySafe = async (
  key: string
) => {
  const entry = await redis.get(redisKeyForPasswordReset(key))
  if (!!entry) return false
  return true
}
