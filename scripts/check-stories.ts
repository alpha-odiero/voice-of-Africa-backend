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
  const recent = await prisma.story.findMany({
    orderBy: { updatedAt: "desc" },
    take: 15,
    select: {
      id: true,
      title: true,
      status: true,
      visibility: true,
      isHidden: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      categoryId: true,
      author: { select: { id: true, email: true, profile: { select: { username: true, displayName: true } } } },
    },
  });
  console.log("--- RECENT STORIES ---");
  for (const s of recent) {
    console.log(JSON.stringify({
      id: s.id,
      title: s.title,
      status: s.status,
      visibility: s.visibility,
      isHidden: s.isHidden,
      publishedAt: s.publishedAt,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      categoryId: s.categoryId,
      author: s.author?.profile?.username || s.author?.email,
    }));
  }
  const byStatus = await prisma.story.groupBy({ by: ["status"], _count: true });
  console.log("--- BY STATUS ---", JSON.stringify(byStatus));
  const total = await prisma.story.count();
  console.log("--- TOTAL ---", total);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
