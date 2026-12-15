
import { redisKeyForSavingDataForCheckout, redisKeyGetStat } from "shared/config/const.js";
import { BookingReportData, BookSlotData } from "../schemas.js";
import { bookSlot } from "../slotsRepo.js";
import { formatDoctorName } from "shared/utilities/formatDoctorName.js";
import { formatTime } from "shared/utilities/formatTime.js";
import { redis, saveDataInRedis } from "shared/clients/redis.js";
// import { sendWpMessage } from "shared/clients/wp.js";

export const bookSlotService = async (
    data: BookSlotData
) => {
  const bookingData = await bookSlot(data)
  // const whatsappSendData = await sendWpMessage(`${"91"+data.patientPhone}`, normalize(data.patientName, bookingData))
  await redis.del(redisKeyGetStat(bookingData.doctorSchedule.doctorClinic.clinics.id)) // delete when a person books a slot

  const appointmentInfo = normalize(data.patientName, bookingData)
  saveDataInRedis(
    redisKeyForSavingDataForCheckout(appointmentInfo.appointmentId),
    appointmentInfo,
    30*60 //30 Minutes
  )
  return appointmentInfo
}




const normalize = (
  patientName: string,
  bookingReport: BookingReportData
) => {
  return {
    appointmentId: bookingReport.id,
    patientName,
    doctorName: formatDoctorName({ ...bookingReport.doctorSchedule.doctorClinic.doctor }),
    clinicName: bookingReport.doctorSchedule.doctorClinic.clinics.name,
    clinicLocation: bookingReport.doctorSchedule.doctorClinic.clinics.location,
    appointmentDate: bookingReport.appointmentDate.toLocaleDateString(),
    appointmentTime: formatTime(bookingReport.startTime),
    AppointmentStatus: bookingReport.status,
    doctorFees: bookingReport.doctorSchedule.doctorClinic.fees,
    registrationFees: 50, // hardcoded, later db will be seeded
  }

  // return `Hey Mr. ${refined.patientName}, the status of your request for appointment for Dr. ${refined.doctorName} on ${refined.appointmentDate} at ${refined.clinicName + ", " + refined.clinicLocation} is ${refined.AppointmentStatus}. Your appointment time is ${refined.appointmentTime}. Please visit before your slot time. Thank you.`
}
