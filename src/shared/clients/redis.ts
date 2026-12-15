import { createClient } from "redis";
import cfg from "shared/config/env.js";

export const redis = createClient({
    url: cfg.REDIS_URL!
})

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

export const saveDataInRedis = async (
  key: string,
  data: any,
  ttl: number // time in second
) => {
  await redis.set(
    key,
    JSON.stringify(data),
    {
      expiration: {
        type: "EX",
        value: ttl
      }
    }
  )
}

export const getDataFromRedis = async<T>(
  key: string
) => {
  const data = await redis.get(key)
  if (!data) return null

  return JSON.parse(data) as T
}
