import { Router } from "express";
import { viewAppointmentsHandler } from "features/admins-staffs-corner/patient-module/view-appointments/handler.js";
import { APPOINTMENT_ENDPOINTS } from "shared/config/endpoints.js";
import { asyncHandler } from "shared/utilities/asyncHandler.js";
import { viewAppointmentStatusHandler } from "./appointment-status/handler.js";
import { verifyOTPAndGetAppointmentsHandler } from "./verify-otp-and-get-appointments/handler.js";
import { sendOtpHandler } from "./send-otp/handler.js";

export const appointmentRouter = Router()

appointmentRouter.post(
  APPOINTMENT_ENDPOINTS.GET_APPOINTMENTS_OTP,
  asyncHandler(sendOtpHandler)
)

appointmentRouter.post(
  APPOINTMENT_ENDPOINTS.VERIFY_APPOINTMENTS_OTP,
  asyncHandler(verifyOTPAndGetAppointmentsHandler)
)

appointmentRouter.get(
  APPOINTMENT_ENDPOINTS.VIEW_APPOINTMENT_STATUS,
  asyncHandler(viewAppointmentStatusHandler)
)
