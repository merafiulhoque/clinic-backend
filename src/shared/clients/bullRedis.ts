import { Redis } from "ioredis";
import cfg from "shared/config/env.js";

export const bullRedis = new Redis(cfg.REDIS_URL!, {
  maxRetriesPerRequest: null,
});
