import { Role } from "generated/prisma/enums.js";

export const VALID_ROLES = new Set<string>(Object.values(Role));


export const OWNER_ONLY = [Role.OWNER]
export const OWNER_AND_MANAGER = [Role.OWNER, Role.MANAGER]

