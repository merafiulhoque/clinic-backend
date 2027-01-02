import { createClient } from "redis";
import cfg from "shared/config/env.js";

export const redis = createClient({
    url: cfg.REDIS_URL!
})

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

export const saveDataInRedis = async <T>(
  key: string,
  data: T,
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

export const getDataFromRedis = async <T>(key: string): Promise<T | null> => {
  const raw = await redis.get(key);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as T;
  } catch {
    await redis.del(key); // corrupt entry: drop it and fall back to Postgres
    return null;
  }
};
