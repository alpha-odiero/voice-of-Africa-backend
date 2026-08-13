import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

const listSelect = {
  id: true,
  userId: true,
  name: true,
  description: true,
  isPrivate: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { items: true } },
} satisfies Prisma.ReadingListSelect;

export const readingListRepository = {
  /** The current user's reading lists. */
  listForUser(userId: string) {
    return prisma.readingList.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: listSelect,
    });
  },

  /** A single list scoped to the owner (used by the owner's detail view). */
  findByIdForUser(id: string, userId: string) {
    return prisma.readingList.findFirst({
      where: { id, userId },
      include: {
        items: {
          orderBy: { addedAt: "desc" },
          select: {
            id: true,
            addedAt: true,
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
        },
      },
    });
  },

  /** A public list (used by the shared/read-only view). */
  findPublic(id: string) {
    return prisma.readingList.findFirst({
      where: { id, isPrivate: false },
      include: {
        items: {
          orderBy: { addedAt: "desc" },
          select: { id: true, addedAt: true, story: { select: { id: true, title: true, slug: true } } },
        },
      },
    });
  },

  create(data: { userId: string; name: string; description?: string | null; isPrivate?: boolean }) {
    return prisma.readingList.create({
      data: {
        userId: data.userId,
        name: data.name,
        description: data.description,
        isPrivate: data.isPrivate ?? true,
      },
      select: listSelect,
    });
  },

  update(id: string, userId: string, data: { name?: string; description?: string | null; isPrivate?: boolean }) {
    return prisma.readingList.updateMany({
      where: { id, userId },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.isPrivate !== undefined ? { isPrivate: data.isPrivate } : {}),
      },
    });
  },

  remove(id: string, userId: string) {
    return prisma.readingList.deleteMany({ where: { id, userId } });
  },

  isStoryInList(listId: string, storyId: string): Promise<boolean> {
    return prisma.readingListItem
      .findUnique({ where: { listId_storyId: { listId, storyId } }, select: { id: true } })
      .then(Boolean);
  },

  async addStory(listId: string, storyId: string) {
    await prisma.readingListItem.upsert({
      where: { listId_storyId: { listId, storyId } },
      update: {},
      create: { listId, storyId },
    });
  },

  removeStory(listId: string, storyId: string) {
    return prisma.readingListItem.deleteMany({ where: { listId, storyId } });
  },
};
