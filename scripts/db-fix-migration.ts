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
    const result = await prisma.$executeRawUnsafe(
      `DELETE FROM _prisma_migrations WHERE migration_name = '20260809000000_admin_upgrade' AND finished_at IS NULL`
    );
    console.log("Deleted failed migration rows:", result);
  } catch (e) {
    console.error("ERR", (e as Error).message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
})();
