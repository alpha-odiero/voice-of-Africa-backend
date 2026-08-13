import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { dbConfig } from "../src/config/env";

async function main() {
  const adapter = new PrismaMariaDb({
    host: dbConfig.host, port: dbConfig.port, user: dbConfig.user,
    password: dbConfig.password, database: dbConfig.database,
    connectionLimit: 5, connectTimeout: 60000, acquireTimeout: 60000, ssl: dbConfig.ssl,
  });
  const prisma = new PrismaClient({ adapter });
  const like = `%@sec.voicesofafrica`;
  const userIds = await prisma.user.findMany({ where: { email: { endsWith: "@sec.voicesofafrica" } }, select: { id: true } });
  const ids = userIds.map((u) => u.id);
  const storyIds = await prisma.story.findMany({ where: { authorId: { in: ids } }, select: { id: true } });
  const sids = storyIds.map((s) => s.id);
  try {
    if (sids.length) {
      await prisma.moderationAction.deleteMany({ where: { storyId: { in: sids } } });
      await prisma.storyReport.deleteMany({ where: { storyId: { in: sids } } });
      await prisma.comment.deleteMany({ where: { storyId: { in: sids } } });
    }
    await prisma.auditLog.deleteMany({ where: { userId: { in: ids } } });
    await prisma.notification.deleteMany({ where: { recipientId: { in: ids } } });
    await prisma.emailLog.deleteMany({ where: { recipientId: { in: ids } } });
    await prisma.readingHistory.deleteMany({ where: { userId: { in: ids } } });
    await prisma.bookmark.deleteMany({ where: { userId: { in: ids } } });
    await prisma.storyLike.deleteMany({ where: { userId: { in: ids } } });
    await prisma.follow.deleteMany({ where: { followerId: { in: ids } } });
    await prisma.follow.deleteMany({ where: { followingId: { in: ids } } });
    if (sids.length) await prisma.story.deleteMany({ where: { id: { in: sids } } });
    await prisma.media.deleteMany({ where: { uploadedBy: { in: ids } } });
    const del = await prisma.user.deleteMany({ where: { email: { endsWith: "@sec.voicesofafrica" } } });
    console.log(`purged ${del.count} users (${ids.length} ids, ${sids.length} stories)`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
