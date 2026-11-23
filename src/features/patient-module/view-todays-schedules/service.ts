import { viewTodaySchedules } from "../pmRepo.js"

export const viewScheduleService = async (
  clinicId: number,
) => {
  const todaysSchedules = await viewTodaySchedules(clinicId, new Date())
  return todaysSchedules
}
