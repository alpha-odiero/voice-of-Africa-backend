/**
 * Prisma Client singleton.
 *
 * Prisma v7 requires a driver adapter for SQL databases. We use the MariaDB
 * adapter (TiDB Cloud is MySQL-compatible). The singleton pattern prevents
 * connection-pool exhaustion during hot reloads / tests.
 */
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client";
import { env, dbConfig } from "./env";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaMariaDb({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    connectionLimit: 10,
    connectTimeout: 60000,
    acquireTimeout: 60000,
    ssl: dbConfig.ssl,
  });

  return new PrismaClient({ adapter });
}

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/** Pings the database; throws if unreachable. */
export async function connectDatabase(): Promise<void> {
  await prisma.$queryRaw`SELECT 1`;
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
