import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const url = new URL(process.env.DATABASE_URL!);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ""),
  connectionLimit: 5,
  connectTimeout: 30000,
  ssl: true,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const result = await prisma.$queryRaw`SELECT VERSION() AS version, CURRENT_DATE AS today`;
  console.log("Connection OK:", JSON.stringify(result));

  const tables = await prisma.$queryRawUnsafe(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = ? ORDER BY table_name",
    url.pathname.replace(/^\//, "")
  );
  console.log("Tables:", (tables as any[]).map((t) => t.table_name).join(", "));
}

main()
  .catch((e) => {
    console.error("Connection FAILED:", e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
