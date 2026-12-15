import Razorpay from "razorpay";
import cfg from "shared/config/env.js";

export const razorpay = new Razorpay({
  key_id: cfg.RAZORPAY_TEST_API_KEY,
  key_secret: cfg.RAZORPAY_TEST_KEY_SECRET
})
