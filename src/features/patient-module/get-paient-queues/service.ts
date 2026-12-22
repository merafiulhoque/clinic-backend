import { getPatientQueue } from "../pmRepo.js";
import { GetPatientQueueType } from "../schemas.js";

export const getPatientQueueService = async (
  data: GetPatientQueueType
) => {
  return getPatientQueue(data)

}
