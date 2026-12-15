import { configDotenv } from "dotenv"

configDotenv({
    quiet: true,
    debug: true
})

const ENV = process.env


const cfg = {
  READY: true,
  HOST: ENV.HOST,
  PORT: ENV.PORT,
  ALLOWED_ORIGIN: ENV.ALLOWED_ORIGIN,
  DATABASE_URL: ENV.DATABASE_URL,
  ACCESS_TOKEN_SECRET: ENV.ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: ENV.REFRESH_TOKEN_SECRET,
  REDIS_URL: ENV.REDIS_URL,
  RAZORPAY_TEST_API_KEY: ENV.RAZORPAY_TEST_API_KEY!,
  RAZORPAY_TEST_KEY_SECRET: ENV.RAZORPAY_TEST_KEY_SECRET

}

if (
    !cfg.HOST ||
    !cfg.PORT ||
    !cfg.ALLOWED_ORIGIN ||
    !cfg.DATABASE_URL ||
    !cfg.ACCESS_TOKEN_SECRET ||
    !cfg.REFRESH_TOKEN_SECRET ||
    !cfg.REDIS_URL
){
    cfg.READY = false
}

export default cfg
