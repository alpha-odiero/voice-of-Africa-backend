import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const u = new URL(process.env.DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: u.hostname,
  port: Number(u.port || 4000),
  user: decodeURIComponent(u.username),
  password: decodeURIComponent(u.password),
  database: u.pathname.replace(/^\//, ""),
  connectionLimit: 2,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  ssl: true,
});
const prisma = new PrismaClient({ adapter });

(async () => {
  try {
    const rows = (await prisma.$queryRawUnsafe(
      `SELECT migration_name, applied_steps_count, finished_at, rolled_back_at FROM _prisma_migrations`
    )) as Array<{ migration_name: string; applied_steps_count: number | bigint; finished_at: Date | null; rolled_back_at: Date | null }>;
    for (const r of rows) {
      console.log(
        r.migration_name,
        "steps=" + String(r.applied_steps_count),
        "finished=" + (r.finished_at?.toISOString() ?? "null"),
        "rolledBack=" + (r.rolled_back_at?.toISOString() ?? "null")
      );
    }
  } catch (e) {
    console.error("ERR", (e as Error).message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
})();
