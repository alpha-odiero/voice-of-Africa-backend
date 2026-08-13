import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const parsed = new URL(process.env.DATABASE_URL ?? "");
const adapter = new PrismaMariaDb({
  host: parsed.hostname,
  port: Number(parsed.port) || 4000,
  user: decodeURIComponent(parsed.username),
  password: decodeURIComponent(parsed.password),
  database: parsed.pathname.slice(1),
  connectionLimit: 10,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  ssl: { rejectUnauthorized: false },
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      isActive: true,
      profile: { select: { username: true, displayName: true } },
      userRoles: { select: { role: { select: { name: true } } } },
    },
  });
  console.log("USERS:");
  for (const u of users) console.log(JSON.stringify(u));
  const sessions = await prisma.session.findMany({
    take: 10,
    orderBy: { createdAt: "desc" },
    select: { id: true, userId: true, revokedAt: true, expiresAt: true, createdAt: true },
  });
  console.log("RECENT SESSIONS:");
  for (const s of sessions) console.log(JSON.stringify(s));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
