import { Role } from "generated/prisma/enums.js";

export const VALID_ROLES = new Set<string>(Object.values(Role));


export const ALL_INTERNAL = [Role.OWNER, Role.DOCTOR, Role.MANAGER, Role.RECEPTIONIST]
export const OWNER_ONLY = [Role.OWNER]
export const OWNER_AND_MANAGER = [Role.OWNER, Role.MANAGER]
export const DOCTOR_ONLY = [Role.DOCTOR]
export const RECEPTIONIST_ONLY = [Role.RECEPTIONIST]
