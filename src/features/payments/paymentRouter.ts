import { Router } from "express";
import { PAYMENT_ENDPOINTS } from "shared/config/endpoints.js";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { createPaymentOrderHandler } from "./create-order/handler.js";
import { verifyPaymentHandler } from "./verify-payment/handler.js";

export const paymentRouter = Router();

paymentRouter.post(
  PAYMENT_ENDPOINTS.CREATE_ORDER,
  asyncHandler(createPaymentOrderHandler)
)

paymentRouter.post(
  PAYMENT_ENDPOINTS.VERIFY_PAYMENT,
  asyncHandler(verifyPaymentHandler)
)
