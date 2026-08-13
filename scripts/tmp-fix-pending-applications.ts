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
  const pending = await prisma.writerApplication.findMany({
    where: { status: "PENDING" },
    select: { id: true, userId: true },
  });
  console.log("PENDING applications found:", pending.length);

  for (const app of pending) {
    await prisma.writerApplication.update({
      where: { id: app.id },
      data: { status: "APPROVED", reviewedAt: new Date() },
    });
    console.log(`Approved application ${app.id} for user ${app.userId}`);

    const held = await prisma.userRole.findMany({
      where: { userId: app.userId },
      select: { roleId: true, role: { select: { name: true } } },
    });
    const hasAuthor = held.some((r) => r.role.name === "AUTHOR");
    if (!hasAuthor) {
      const authorRole = await prisma.role.findUnique({ where: { name: "AUTHOR" } });
      if (!authorRole) throw new Error("AUTHOR role missing from roles table");
      await prisma.userRole.create({
        data: { userId: app.userId, roleId: authorRole.id },
      });
      console.log(`Granted AUTHOR role to user ${app.userId}`);
    } else {
      console.log(`User ${app.userId} already has AUTHOR role`);
    }
  }

  const remaining = await prisma.writerApplication.count({ where: { status: "PENDING" } });
  console.log("Remaining PENDING applications:", remaining);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
