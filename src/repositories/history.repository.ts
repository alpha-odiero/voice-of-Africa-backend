import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export const historyRepository = {
  /** The current user's reading history, newest first. */
  async listForUser(userId: string, page: number, limit: number) {
    const where: Prisma.ReadingHistoryWhereInput = { userId };
    const [total, items] = await Promise.all([
      prisma.readingHistory.count({ where }),
      prisma.readingHistory.findMany({
        where,
        orderBy: { lastReadAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          progressPercent: true,
          readCount: true,
          lastReadAt: true,
          createdAt: true,
          story: {
            select: {
              id: true,
              title: true,
              slug: true,
              excerpt: true,
              cover: { select: { url: true } },
              publishedAt: true,
              likeCount: true,
              viewCount: true,
              author: {
                select: {
                  id: true,
                  profile: { select: { username: true, displayName: true, avatarMediaId: true } },
                },
              },
            },
          },
        },
      }),
    ]);
    return { total, items };
  },

  /** Upserts a history row. `readCount` increments only on first touch per day. */
  async upsert(userId: string, storyId: string, progressPercent: number) {
    const existing = await prisma.readingHistory.findUnique({
      where: { userId_storyId: { userId, storyId } },
      select: { id: true, lastReadAt: true, readCount: true },
    });

    const today = new Date();
    const sameDay =
      existing &&
      existing.lastReadAt.getFullYear() === today.getFullYear() &&
      existing.lastReadAt.getMonth() === today.getMonth() &&
      existing.lastReadAt.getDate() === today.getDate();

    return prisma.readingHistory.upsert({
      where: { userId_storyId: { userId, storyId } },
      update: {
        progressPercent,
        lastReadAt: today,
        ...(sameDay ? {} : { readCount: { increment: 1 } }),
      },
      create: { userId, storyId, progressPercent },
      select: { id: true, progressPercent: true, readCount: true, lastReadAt: true },
    });
  },

  /** Removes a history row (scoped to the owner). */
  remove(id: string, userId: string) {
    return prisma.readingHistory.deleteMany({ where: { id, userId } });
  },

  /** Removes every history row for a user. */
  clear(userId: string) {
    return prisma.readingHistory.deleteMany({ where: { userId } });
  },
};
