import { Role } from "generated/prisma/enums.js";
import { prisma } from "shared/clients/prisma.js";
import { getDataFromRedis, redis, saveDataInRedis } from "shared/clients/redis.js";
import { redisRoleCacheKey, ROLE_CACHE_TTL_SECONDS } from "shared/config/const.js";
import { VALID_ROLES } from "shared/config/permission/roleGroup.js";
import { AppError } from "shared/utilities/errorHandler.js";

/**
 * Returns the user's Role for a given clinic.
 * Checks Redis first (30-min TTL) and falls back to PostgreSQL.
 * Throws 400 on invalid IDs and 403 if the user is not a member of the clinic.
 */
export const getUserClinicRole = async (
    clinicId: number,
    userId: number
): Promise<Role> => {
    if (
        !Number.isInteger(clinicId) ||
        clinicId <= 0 ||
        !Number.isInteger(userId) ||
        userId <= 0
    ) {
        throw new AppError(400, "Invalid clinicId or userId");
    }

    const cacheKey = redisRoleCacheKey(clinicId, userId);

    // 1. Check Redis cache (fall back to DB on a temporary Redis error)
    try {
        const cachedRole = await getDataFromRedis<Role>(cacheKey);
        if (cachedRole && VALID_ROLES.has(cachedRole)) {
            return cachedRole as Role;
        }
    } catch (err) {
        console.error("[getUserClinicRole] Redis get failed:", err);
    }

    // 2. Fallback to PostgreSQL
    const clinicMember = await prisma.clinicMember.findUnique({
        where: {
            clinicId_userId: {
                clinicId,
                userId,
            },
        },
        select: {
            role: true,
        },
    });

    if (!clinicMember?.role) {
        throw new AppError(403, "Access denied");
    }

    // 3. Cache only resolved memberships
    try {
        // node-redis syntax; for ioredis use:
        // await redis.set(cacheKey, clinicMember.role, "EX", ROLE_CACHE_TTL_SECONDS);
      await saveDataInRedis(
        cacheKey,
        clinicMember.role,
        ROLE_CACHE_TTL_SECONDS
        )
    } catch (err) {
        console.error("[getUserClinicRole] Redis set failed:", err);
    }

    return clinicMember.role;
};


/**
 * Call whenever a member's role changes or a member is removed from a clinic.
 */
export const invalidateUserClinicRoleCache = async (
    clinicId: number,
    userId: number
): Promise<void> => {
    try {
        await redis.del(redisRoleCacheKey(clinicId, userId));
    } catch (err) {
        console.error("[invalidateUserClinicRoleCache] Redis del failed:", err);
    }
};
