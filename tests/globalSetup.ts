/**
 * Jest global setup — runs once before all test suites.
 *
 * The integration tests talk to a TiDB serverless cluster that sleeps when
 * idle and can take 30s+ to answer its first query. That cold start made the
 * first tests flaky (transaction begin timeouts, stale pooled connections
 * erroring with `45013`). This setup forces the cluster awake — touching real
 * tables, not just `SELECT 1` — before any test asserts.
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

export default async function globalSetup(): Promise<void> {
  process.env.NODE_ENV = "test";

  const url = new URL(process.env.DATABASE_URL!);
  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    connectionLimit: 5,
    connectTimeout: 60000,
    acquireTimeout: 60000,
    ssl: true,
  });

  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$queryRaw`SELECT 1`;
    await prisma.role.findMany({ select: { id: true } });
    await prisma.profile.count();
    await prisma.user.count({ where: { deletedAt: null } });
  } finally {
    await prisma.$disconnect();
  }
}
