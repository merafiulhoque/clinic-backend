import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "generated/prisma/client.js";


const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

const adapter = process.env.NODE_ENV === "production" ?
  new PrismaNeon({ connectionString: process.env.DATABASE_URL! })
  :
  new PrismaPg({ connectionString: process.env.DATABASE_URL! })

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({adapter})

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}
