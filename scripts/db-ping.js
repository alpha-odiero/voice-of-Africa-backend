require("dotenv").config();
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");
const { PrismaClient } = require("../generated/prisma/client");

const u = new URL(process.env.DATABASE_URL);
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
    await prisma.$queryRaw`SELECT 1`;
    const roles = await prisma.role.findMany({ select: { name: true } });
    const users = await prisma.user.count();
    const stories = await prisma.story.count();
    console.log("DB OK", JSON.stringify({ roles: roles.map((r) => r.name), users, stories }));
  } catch (e) {
    console.error("DB FAIL", e.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
})();
