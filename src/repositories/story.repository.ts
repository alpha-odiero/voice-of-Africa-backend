import type { StoryStatus, StoryVisibility } from "../../generated/prisma/enums";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";
import type { ListStoriesQuery, MyStoriesQuery } from "../interfaces/story";

/** Shape shared by list + detail responses (excludes `content`). */
export const storyListSelect = {
  id: true,
  title: true,
  slug: true,
  subtitle: true,
  excerpt: true,
  coverMediaId: true,
  status: true,
  visibility: true,
  featured: true,
  submittedAt: true,
  approvedAt: true,
  rejectionReason: true,
  publishedAt: true,
  scheduledFor: true,
  readingTimeMinutes: true,
  wordCount: true,
  viewCount: true,
  likeCount: true,
  bookmarkCount: true,
  commentCount: true,
  isHidden: true,
  createdAt: true,
  updatedAt: true,
  cover: { select: { url: true } },
  author: {
    select: {
      id: true,
      profile: { select: { username: true, displayName: true, avatarMediaId: true } },
    },
  },
  category: {
    select: { id: true, name: true, slug: true, description: true, icon: true },
  },
  subcategory: {
    select: { id: true, name: true, slug: true, description: true, icon: true },
  },
  categories: { select: { id: true, name: true, slug: true } },
  tags: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.StorySelect;

export interface CreateStoryData {
  authorId: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  content: string;
  plainTextContent?: string | null;
  excerpt?: string | null;
  coverMediaId?: string | null;
  status: StoryStatus;
  visibility: StoryVisibility;
  scheduledFor?: Date | null;
  publishedAt?: Date | null;
  readingTimeMinutes: number;
  wordCount: number;
  categoryIds: string[];
  tagIds: string[];
  categoryId?: string | null;
  subcategoryId?: string | null;
}

export const storyRepository = {
  slugExists(slug: string): Promise<boolean> {
    return prisma.story
      .findUnique({ where: { slug }, select: { id: true } })
      .then(Boolean);
  },

  async create(data: CreateStoryData) {
    const { categoryIds, tagIds, categoryId, subcategoryId, ...rest } = data;
    const primaryCategoryIds = Array.from(
      new Set(categoryId ? [categoryId, ...categoryIds] : categoryIds)
    );
    return prisma.story.create({
      data: {
        ...rest,
        createdBy: data.authorId,
        categoryId: categoryId ?? null,
        subcategoryId: subcategoryId ?? null,
        categories: primaryCategoryIds.length
          ? { connect: primaryCategoryIds.map((id) => ({ id })) }
          : undefined,
        tags: tagIds.length ? { connect: tagIds.map((id) => ({ id })) } : undefined,
      },
      select: storyListSelect,
    });
  },

  async update(
    id: string,
    data: Partial<CreateStoryData> & { updatedBy?: string }
  ) {
    const { categoryIds, tagIds, categoryId, subcategoryId, ...rest } = data;
    const hasCategoryChange = categoryIds !== undefined || categoryId !== undefined;
    const categoriesAction =
      categoryIds !== undefined
        ? { set: [], connect: categoryIds.map((cid) => ({ id: cid })) }
        : categoryId !== undefined
          ? { set: [], connect: categoryId ? [{ id: categoryId }] : [] }
          : undefined;
    return prisma.story.update({
      where: { id },
      data: {
        ...rest,
        updatedBy: data.updatedBy,
        ...(categoryId !== undefined ? { categoryId: categoryId ?? null } : {}),
        ...(subcategoryId !== undefined ? { subcategoryId: subcategoryId ?? null } : {}),
        ...(hasCategoryChange ? { categories: categoriesAction } : {}),
        ...(tagIds ? { tags: { set: [], connect: tagIds.map((tid) => ({ id: tid })) } } : {}),
      },
      select: storyListSelect,
    });
  },

  softDelete(id: string) {
    return prisma.story.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },

  /**
   * Finds a story by UUID or slug. Public visibility rules are applied by the
   * service layer; this returns the row regardless of status/hidden state.
   */
  findByIdentifier(identifier: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.story.findFirst({
      where: {
        ...(isUuid ? { id: identifier } : { slug: identifier }),
        deletedAt: null,
      },
      select: {
        ...storyListSelect,
        content: true,
        author: {
          select: {
            id: true,
            profile: {
              select: {
                username: true,
                displayName: true,
                avatarMediaId: true,
                bio: true,
              },
            },
            _count: { select: { followers: true } },
          },
        },
      },
    });
  },

  /** Stories by ids (used to rehydrate Meilisearch hits in ranking order). */
  findByIds(ids: string[]) {
    return prisma.story.findMany({
      where: { id: { in: ids }, deletedAt: null },
      select: storyListSelect,
    });
  },

  /** Public list of published stories with filters + sort. */
  async listPublished(query: ListStoriesQuery) {
    const sortOrder = query.sortOrder ?? "desc";
    const orderBy: Prisma.StoryOrderByWithRelationInput =
      query.sortBy === "title"
        ? { title: sortOrder }
        : query.sortBy === "oldest"
          ? { publishedAt: "asc" }
          : query.sortBy === "popular"
            ? { likeCount: sortOrder }
            : { publishedAt: sortOrder };

    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      ...(query.category
        ? { categories: { some: { slug: query.category } } }
        : {}),
      ...(query.subcategory
        ? { subcategory: { slug: query.subcategory } }
        : {}),
      ...(query.tag ? { tags: { some: { slug: query.tag } } } : {}),
      ...(query.author
        ? { author: { profile: { username: query.author } } }
        : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search } },
              { excerpt: { contains: query.search } },
              { plainTextContent: { contains: query.search } },
            ],
          }
        : {}),
    };

    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: storyListSelect,
      }),
    ]);

    return { total, items };
  },

  /** Author's own stories (drafts + published). */
  async listMine(userId: string, query: MyStoriesQuery) {
    const statuses = query.status ? (Array.isArray(query.status) ? query.status : [query.status]) : undefined;
    const where: Prisma.StoryWhereInput = {
      authorId: userId,
      deletedAt: null,
      ...(statuses ? { status: { in: statuses } } : {}),
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Stories authored by a user, visible publicly. */
  async listByUser(username: string, page: number, limit: number) {
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      author: { profile: { username } },
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Stories authored by a user id or username, visible publicly. */
  async listByUserIdentifier(identifier: string, page: number, limit: number) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      author: isUuid ? { id: identifier } : { profile: { username: identifier } },
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Published stories in a category (public). */
  async listByCategory(categoryId: string, page: number, limit: number) {
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      categories: { some: { id: categoryId } },
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Published stories in a subcategory (public). */
  async listBySubcategory(subcategoryId: string, page: number, limit: number) {
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      subcategoryId,
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Published stories with a tag (public). */
  async listByTag(tagId: string, page: number, limit: number) {
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      tags: { some: { id: tagId } },
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Trend-ranked published stories (views weighted above recency). */
  async listTrending(limit: number) {    return prisma.story.findMany({
      where: { deletedAt: null, status: "PUBLISHED", isHidden: false, visibility: "PUBLIC" },
      orderBy: [{ viewCount: "desc" }, { likeCount: "desc" }, { publishedAt: "desc" }],
      take: limit,
      select: storyListSelect,
    });
  },

  /** Curated "featured" published stories. */
  async listFeatured(limit: number) {
    return prisma.story.findMany({
      where: { deletedAt: null, status: "PUBLISHED", isHidden: false, visibility: "PUBLIC", featured: true },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: storyListSelect,
    });
  },

  /**
   * Recommendations: stories sharing a category or tag with a seed story
   * (when `excludeId` is given) ranked by popularity; otherwise globally
   * popular published stories.
   */
  async listRecommended(limit: number, excludeId?: string, seedCategoryIds?: string[], seedTagIds?: string[]) {
    const hasSeed =
      seedCategoryIds !== undefined && seedCategoryIds.length > 0 && seedTagIds !== undefined && seedTagIds.length > 0;
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      ...(excludeId ? { id: { not: excludeId } } : {}),
      ...(hasSeed
        ? {
            OR: [
              { categories: { some: { id: { in: seedCategoryIds } } } },
              { tags: { some: { id: { in: seedTagIds } } } },
            ],
          }
        : {}),
    };
    return prisma.story.findMany({
      where,
      orderBy: [{ likeCount: "desc" }, { viewCount: "desc" }, { publishedAt: "desc" }],
      take: limit,
      select: storyListSelect,
    });
  },

  /** Newest published stories. */
  async listLatest(page: number, limit: number) {
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Feed: published stories from the accounts the current user follows. */
  async listFeed(followingIds: string[], page: number, limit: number) {
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      authorId: { in: followingIds },
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Admin view: every non-deleted story with optional filters. */
  async listAllAdmin(query: {
    page: number;
    limit: number;
    status?: string;
    search?: string;
    featured?: boolean;
  }) {
    const where: Prisma.StoryWhereInput = {
      deletedAt: null,
      ...(query.status ? { status: query.status as StoryStatus } : {}),
      ...(query.featured !== undefined ? { featured: query.featured } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search } },
              { author: { profile: { username: { contains: query.search } } } },
            ],
          }
        : {}),
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: storyListSelect,
      }),
    ]);
    return { total, items };
  },

  /** Direct status change used by publish/unpublish flows. */
  updateStatus(id: string, status: StoryStatus, publishedAt: Date | null) {
    return prisma.story.update({
      where: { id },
      data: { status, publishedAt },
      select: storyListSelect,
    });
  },

  incrementViewCount(id: string) {
    return prisma.story.update({ where: { id }, data: { viewCount: { increment: 1 } } });
  },

  incrementCommentCount(id: string) {
    return prisma.story.update({ where: { id }, data: { commentCount: { increment: 1 } } });
  },

  decrementCommentCount(id: string) {
    return prisma.story.update({ where: { id }, data: { commentCount: { decrement: 1 } } });
  },

  // --- likes / bookmarks ----------------------------------------------

  isLikedBy(storyId: string, userId: string) {
    return prisma.storyLike
      .findUnique({ where: { storyId_userId: { storyId, userId } } })
      .then(Boolean);
  },

  isBookmarkedBy(storyId: string, userId: string) {
    return prisma.bookmark
      .findUnique({ where: { storyId_userId: { storyId, userId } } })
      .then(Boolean);
  },

  /** Toggles a like atomically with its denormalised counter. */
  async toggleLike(storyId: string, userId: string): Promise<{ liked: boolean }> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.storyLike.findUnique({
        where: { storyId_userId: { storyId, userId } },
      });
      if (existing) {
        await tx.storyLike.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { likeCount: { decrement: 1 } } });
        return { liked: false };
      }
      await tx.storyLike.create({ data: { storyId, userId } });
      await tx.story.update({ where: { id: storyId }, data: { likeCount: { increment: 1 } } });
      return { liked: true };
    });
  },

  /** Idempotent "like this story". Returns the post-state. */
  async addLike(storyId: string, userId: string): Promise<{ liked: boolean; likeCount: number }> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.storyLike.findUnique({
        where: { storyId_userId: { storyId, userId } },
      });
      if (!existing) {
        await tx.storyLike.create({ data: { storyId, userId } });
        await tx.story.update({ where: { id: storyId }, data: { likeCount: { increment: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { likeCount: true } });
      return { liked: true, likeCount: story?.likeCount ?? 0 };
    });
  },

  /** Idempotent "remove my like". Returns the post-state. */
  async removeLike(storyId: string, userId: string): Promise<{ liked: boolean; likeCount: number }> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.storyLike.findUnique({
        where: { storyId_userId: { storyId, userId } },
      });
      if (existing) {
        await tx.storyLike.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { likeCount: { decrement: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { likeCount: true } });
      return { liked: false, likeCount: story?.likeCount ?? 0 };
    });
  },

  /** Paginated list of users who liked a story. */
  async listLikes(storyId: string, page: number, limit: number) {
    const where: Prisma.StoryLikeWhereInput = { storyId };
    const [total, items] = await Promise.all([
      prisma.storyLike.count({ where }),
      prisma.storyLike.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          createdAt: true,
          user: {
            select: {
              id: true,
              profile: { select: { username: true, displayName: true, avatarMediaId: true } },
            },
          },
        },
      }),
    ]);
    return {
      total,
      items: items.map((l) => ({ ...l.user, likedAt: l.createdAt })),
    };
  },

  async toggleBookmark(storyId: string, userId: string): Promise<{ bookmarked: boolean }> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.bookmark.findUnique({
        where: { storyId_userId: { storyId, userId } },
      });
      if (existing) {
        await tx.bookmark.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { decrement: 1 } } });
        return { bookmarked: false };
      }
      await tx.bookmark.create({ data: { storyId, userId } });
      await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { increment: 1 } } });
      return { bookmarked: true };
    });
  },

  /** Idempotent "bookmark this story". Returns the bookmark row + post-state. */
  async addBookmark(storyId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.bookmark.findUnique({
        where: { storyId_userId: { storyId, userId } },
      });
      let bookmark = existing;
      if (!existing) {
        bookmark = await tx.bookmark.create({ data: { storyId, userId } });
        await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { increment: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { bookmarkCount: true } });
      return { bookmarked: true, bookmark, bookmarkCount: story?.bookmarkCount ?? 0 };
    });
  },

  /** Idempotent "remove my bookmark". Returns the post-state. */
  async removeBookmark(storyId: string, userId: string): Promise<{ bookmarked: boolean; bookmarkCount: number }> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.bookmark.findUnique({
        where: { storyId_userId: { storyId, userId } },
      });
      if (existing) {
        await tx.bookmark.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { decrement: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { bookmarkCount: true } });
      return { bookmarked: false, bookmarkCount: story?.bookmarkCount ?? 0 };
    });
  },

  async listBookmarked(userId: string, page: number, limit: number) {
    const where: Prisma.BookmarkWhereInput = {
      userId,
      story: { deletedAt: null },
    };
    const [total, items] = await Promise.all([
      prisma.bookmark.count({ where }),
      prisma.bookmark.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: { story: { select: storyListSelect } },
      }),
    ]);
    return {
      total,
      items: items.map((b) => b.story),
    };
  },

  // --- reading history --------------------------------------------------

  async recordRead(userId: string, storyId: string, progressPercent = 0) {
    return prisma.readingHistory.upsert({
      where: { userId_storyId: { userId, storyId } },
      update: {
        progressPercent,
        lastReadAt: new Date(),
        readCount: { increment: 1 },
      },
      create: { userId, storyId, progressPercent },
    });
  },

  /** Published stories within a time window, newest first (for digest emails). */
  listDigestStories(since: Date, limit: number) {
    return prisma.story.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        isHidden: false,
        visibility: "PUBLIC",
        publishedAt: { gte: since },
      },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: {
        title: true,
        slug: true,
        excerpt: true,
        viewCount: true,
        likeCount: true,
        publishedAt: true,
        cover: { select: { url: true } },
        category: { select: { name: true } },
        author: {
          select: {
            profile: { select: { username: true, displayName: true } },
          },
        },
      },
    });
  },

  // --- search indexing helper -------------------------------------------

  /** Data needed to (re)index a story in Meilisearch. */
  async getIndexable(id: string) {
    return prisma.story.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        subtitle: true,
        excerpt: true,
        plainTextContent: true,
        status: true,
        isHidden: true,
        publishedAt: true,
        author: {
          select: {
            profile: { select: { username: true, displayName: true } },
          },
        },
        categories: { select: { slug: true } },
        tags: { select: { slug: true } },
        subcategory: { select: { slug: true } },
      },
    });
  },
};
