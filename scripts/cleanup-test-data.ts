import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

async function main(): Promise<void> {
  const url = new URL(process.env.DATABASE_URL!);
  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    connectionLimit: 3,
    connectTimeout: 30000,
    acquireTimeout: 30000,
    ssl: true,
  });
  const prisma = new PrismaClient({ adapter });

  const users = await prisma.user.findMany({
    where: { email: { endsWith: "@test.voicesofafrica" } },
    select: { email: true },
  });
  console.log("orphans found:", users.length);
  console.log(users.map((u) => u.email).join("\n"));
  const del = await prisma.user.deleteMany({
    where: { email: { endsWith: "@test.voicesofafrica" } },
  });
  console.log("deleted:", del.count);
  await prisma.$disconnect();
}

void main();
