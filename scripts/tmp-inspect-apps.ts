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
  connectionLimit: 5,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const apps = await prisma.writerApplication.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      applicant: { select: { email: true, userRoles: { select: { role: { select: { name: true } } } } } },
    },
  });
  console.log("WRITER APPLICATIONS:", apps.length);
  for (const a of apps) {
    console.log(JSON.stringify({
      id: a.id,
      userId: a.userId,
      status: a.status,
      reviewedBy: a.reviewedBy,
      reviewedAt: a.reviewedAt,
      createdAt: a.createdAt,
      email: a.applicant?.email,
      roles: a.applicant?.userRoles.map((r) => r.role.name),
    }));
  }

  const usersWithAuthor = await prisma.user.findMany({
    where: { userRoles: { some: { role: { name: "AUTHOR" } } } },
    select: { id: true, email: true, userRoles: { select: { role: { select: { name: true } } } } },
  });
  console.log("\nUSERS WITH AUTHOR ROLE:", usersWithAuthor.length);
  for (const u of usersWithAuthor) {
    console.log(JSON.stringify({ id: u.id, email: u.email, roles: u.userRoles.map((r) => r.role.name) }));
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
