import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { performance } from "perf_hooks";

const url = new URL(process.env.DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 4000),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ""),
  connectionLimit: 10,
  connectTimeout: 30000,
  ssl: true,
});
const prisma = new PrismaClient({ adapter });

async function timed(label: string, fn: () => Promise<unknown>) {
  const t0 = performance.now();
  await fn();
  console.log(`${label}: ${(performance.now() - t0).toFixed(0)}ms`);
}

async function main() {
  await timed("ping#1", () => prisma.$queryRaw`SELECT 1`);
  await timed("ping#2", () => prisma.$queryRaw`SELECT 1`);
  await timed("role.findMany", () => prisma.role.findMany({ select: { id: true } }));
  await timed("user.create", () =>
    prisma.user.create({
      data: { email: `timing-${Date.now()}@test.voicesofafrica`, passwordHash: "x" },
      select: { id: true },
    })
  );
  await timed("transaction", () =>
    prisma.$transaction(async (tx) => {
      await tx.role.findMany({ select: { id: true } });
      await tx.profile.create({
        data: { userId: "nope", username: "nope" },
      });
    }).catch(() => {})
  );
  await timed("findMany users", () =>
    prisma.user.findMany({ where: { email: { endsWith: "@test.voicesofafrica" } }, select: { id: true } })
  );
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.user.deleteMany({ where: { email: { startsWith: "timing-" } } });
    await prisma.$disconnect();
  });
