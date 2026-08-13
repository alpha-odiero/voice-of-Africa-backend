import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

const chapterSelect = {
  id: true,
  storyId: true,
  title: true,
  content: true,
  wordCount: true,
  status: true,
  publishedAt: true,
  order: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ChapterSelect;

/** Public (list) shape — omits draft content unless the caller may see it. */
const chapterListSelect = {
  id: true,
  storyId: true,
  title: true,
  wordCount: true,
  status: true,
  publishedAt: true,
  order: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ChapterSelect;

export interface CreateChapterData {
  storyId: string;
  title: string;
  content: string;
  wordCount: number;
  order?: number;
}

export const chapterRepository = {
  /** All chapters of a story. `onlyPublished` hides drafts from the public. */
  async listByStory(storyId: string, onlyPublished = false, page: number, limit: number) {
    const where: Prisma.ChapterWhereInput = {
      storyId,
      ...(onlyPublished ? { status: "PUBLISHED" } : {}),
    };
    const [total, items] = await Promise.all([
      prisma.chapter.count({ where }),
      prisma.chapter.findMany({
        where,
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: onlyPublished ? chapterListSelect : chapterSelect,
      }),
    ]);
    return { total, items };
  },

  findById(id: string) {
    return prisma.chapter.findUnique({
      where: { id },
      include: { story: { select: { id: true, authorId: true, title: true } } },
    });
  },

  create(data: CreateChapterData) {
    return prisma.chapter.create({ data, select: chapterSelect });
  },

  update(id: string, data: Prisma.ChapterUpdateInput) {
    return prisma.chapter.update({ where: { id }, data, select: chapterSelect });
  },

  remove(id: string) {
    return prisma.chapter.delete({ where: { id } });
  },

  setPublished(id: string) {
    return prisma.chapter.update({
      where: { id },
      data: { status: "PUBLISHED", publishedAt: new Date() },
      select: chapterSelect,
    });
  },

  /** Re-sequences sibling chapters so an in-between insert doesn't collide. */
  async maxOrder(storyId: string): Promise<number> {
    const agg = await prisma.chapter.aggregate({
      where: { storyId },
      _max: { order: true },
    });
    return agg._max.order ?? 0;
  },
};
