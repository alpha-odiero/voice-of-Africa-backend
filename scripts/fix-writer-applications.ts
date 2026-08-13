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

/**
 * Safe script to migrate any PENDING writer applications to APPROVED and
 * ensure the applicants have the AUTHOR role. This does not remove any rows.
 * Run locally with caution. Example:
 *
 *   node ./dist/scripts/fix-writer-applications.js
 */

async function main() {
  const pending = await prisma.writerApplication.findMany({ where: { status: "PENDING" } });
  console.log(`Found ${pending.length} pending writer application(s).`);
  if (pending.length === 0) return;

  for (const app of pending) {
    console.log(`Processing application ${app.id} (user=${app.userId})`);
    // Update application status to APPROVED
    await prisma.writerApplication.update({ where: { id: app.id }, data: { status: "APPROVED", reviewedAt: new Date() } });

    // Ensure the user has the AUTHOR role
    const roles = await prisma.userRole.findMany({ where: { userId: app.userId }, include: { role: true } });
    const hasAuthor = roles.some((r) => r.role.name === "AUTHOR");
    if (!hasAuthor) {
      // Find AUTHOR role id
      const authorRole = await prisma.role.findUnique({ where: { name: "AUTHOR" } });
      if (!authorRole) {
        console.warn(`AUTHOR role not found in roles table. Skipping role grant for user ${app.userId}.`);
      } else {
        await prisma.userRole.create({ data: { userId: app.userId, roleId: authorRole.id } });
        console.log(`Granted AUTHOR role to user ${app.userId}`);
      }
    } else {
      console.log(`User ${app.userId} already has AUTHOR role`);
    }
  }

  console.log("Writer applications migration complete.");
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
