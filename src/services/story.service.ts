import type { StoryStatus, StoryVisibility } from "../../generated/prisma/enums";
import { HTTP_STATUS, USER_ROLES } from "../constants";
import { prisma } from "../config/database";
import { logger } from "../config/logger";
import { REACTION_EVENTS, STORY_EVENTS, appEvents } from "../events";
import type { AuthenticatedUser } from "../types";
import { buildStoryPublishedEmail, storyUrl } from "../emails/moderationEmails";
import { catalogRepository } from "../repositories/catalog.repository";
import { mediaRepository } from "../repositories/media.repository";
import { storyRepository } from "../repositories/story.repository";
import { aiService } from "./ai.service";
import { analyticsService } from "./analytics.service";
import { backgroundService } from "./background.service";
import { emailService } from "./email.service";
import { notificationService } from "./notification.service";
import { reportService } from "./report.service";
import { searchService } from "./search.service";
import { syncStorySearchIndex } from "./indexing.service";
import { computeTrending } from "./trending.service";
import type {
  CreateStoryInput,
  ListStoriesQuery,
  MyStoriesQuery,
  StoryDetail,
  StoryListItem,
  UpdateStoryInput,
} from "../interfaces/story";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";
import { slugify } from "../utils/slug";
import { makeExcerpt, readingTimeMinutes, sanitizeRichText, stripHtml, wordCount } from "../utils/text";

interface StoryRow {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  excerpt: string | null;
  coverMediaId: string | null;
  cover: { url: string } | null;
  status: StoryStatus;
  visibility: StoryVisibility;
  featured: boolean;
  submittedAt: Date | null;
  approvedAt: Date | null;
  rejectionReason: string | null;
  publishedAt: Date | null;
  scheduledFor: Date | null;
  readingTimeMinutes: number;
  wordCount: number;
  viewCount: number;
  likeCount: number;
  bookmarkCount: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    profile: {
      username: string;
      displayName: string | null;
      avatarMediaId: string | null;
      bio?: string | null;
    } | null;
  };
  categories: Array<{ id: string; name: string; slug: string }>;
  category: { id: string; name: string; slug: string } | null;
  subcategory: { id: string; name: string; slug: string } | null;
  tags: Array<{ id: string; name: string; slug: string }>;
}

function toListItem(row: StoryRow): StoryListItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    subtitle: row.subtitle,
    excerpt: row.excerpt,
    coverMediaId: row.coverMediaId,
    cover: row.cover,
    status: row.status,
    visibility: row.visibility,
    featured: row.featured,
    submittedAt: row.submittedAt,
    approvedAt: row.approvedAt,
    rejectionReason: row.rejectionReason,
    publishedAt: row.publishedAt,
    scheduledFor: row.scheduledFor,
    readingTimeMinutes: row.readingTimeMinutes,
    wordCount: row.wordCount,
    viewCount: row.viewCount,
    likeCount: row.likeCount,
    bookmarkCount: row.bookmarkCount,
    commentCount: row.commentCount,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: {
      id: row.author.id,
      username: row.author.profile?.username ?? "",
      displayName: row.author.profile?.displayName ?? null,
      avatarMediaId: row.author.profile?.avatarMediaId ?? null,
    },
    category: row.category,
    subcategory: row.subcategory,
    categories: row.categories,
    tags: row.tags,
  };
}

function toDetail(row: StoryRow & { content: string }, isLiked: boolean, isBookmarked: boolean): StoryDetail {
  return { ...toListItem(row), content: row.content, isLiked, isBookmarked };
}

function isModerator(user: AuthenticatedUser | null | undefined): boolean {
  return Boolean(user?.roles.some((r) => r === USER_ROLES.MODERATOR || r === USER_ROLES.ADMIN));
}

async function buildUniqueSlug(title: string): Promise<string> {
  const base = slugify(title);
  let candidate = base;
  let tries = 0;
  while ((await storyRepository.slugExists(candidate)) && tries < 10) {
    candidate = `${base}-${Math.random().toString(36).slice(2, 8)}`;
    tries += 1;
  }
  return candidate;
}

async function validateCategoryAndTagIds(categoryIds: string[] | undefined, tagIds: string[] | undefined) {
  if (categoryIds && categoryIds.length) {
    const existing = await catalogRepository.filterExistingCategories(categoryIds);
    if (existing.length !== categoryIds.length) {
      throw new AppError("One or more categories do not exist", HTTP_STATUS.BAD_REQUEST);
    }
  }
  if (tagIds && tagIds.length) {
    const existing = await catalogRepository.filterExistingTags(tagIds);
    if (existing.length !== tagIds.length) {
      throw new AppError("One or more tags do not exist", HTTP_STATUS.BAD_REQUEST);
    }
  }
}

/** Ensures the primary category exists and the subcategory belongs to it.
 *  Accepts canonical seeded ids (`cat-*`, `sub-*`), slugs, or admin UUIDs,
 *  and resolves them to the stored id. */
async function validateCategoryAssignment(
  categoryId?: string | null,
  subcategoryId?: string | null
): Promise<{ categoryId: string | null; subcategoryId: string | null }> {
  let resolvedCategoryId: string | null = null;
  if (categoryId) {
    const category =
      (await catalogRepository.findCategoryById(categoryId)) ??
      (await catalogRepository.findCategoryByIdentifier(categoryId));
    if (!category) {
      throw new AppError("Category does not exist", HTTP_STATUS.BAD_REQUEST);
    }
    resolvedCategoryId = category.id;
  }
  let resolvedSubcategoryId: string | null = null;
  if (subcategoryId) {
    const subcategory =
      (await catalogRepository.findSubcategoryById(subcategoryId)) ??
      (await catalogRepository.findSubcategoryByIdentifier(subcategoryId));
    if (!subcategory) {
      throw new AppError("Subcategory does not exist", HTTP_STATUS.BAD_REQUEST);
    }
    if (resolvedCategoryId && subcategory.categoryId !== resolvedCategoryId) {
      throw new AppError("Subcategory does not belong to the selected category", HTTP_STATUS.BAD_REQUEST);
    }
    resolvedSubcategoryId = subcategory.id;
  }
  return { categoryId: resolvedCategoryId, subcategoryId: resolvedSubcategoryId };
}

async function validateCoverMedia(coverMediaId: string | null | undefined, actorId: string, isAdmin: boolean) {
  if (!coverMediaId) return;
  const media = await mediaRepository.findById(coverMediaId);
  if (!media) {
    throw new AppError("Cover media does not exist", HTTP_STATUS.BAD_REQUEST);
  }
  if (media.uploadedBy !== actorId && !isAdmin) {
    throw new AppError("You can only use your own media as a cover", HTTP_STATUS.FORBIDDEN);
  }
}

export const storyService = {
  async createStory(input: CreateStoryInput, actor: AuthenticatedUser) {
    await validateCategoryAndTagIds(input.categoryIds, input.tagIds);
    const { categoryId, subcategoryId } = await validateCategoryAssignment(
      input.categoryId,
      input.subcategoryId
    );
    await validateCoverMedia(input.coverMediaId, input.authorId, isModerator(actor));

    const sanitizedContent = sanitizeRichText(input.content);
    const plainText = stripHtml(sanitizedContent);
    const slug = await buildUniqueSlug(input.title);
    const status = input.status ?? "DRAFT";
    const now = new Date();

    const story = await storyRepository.create({
      authorId: input.authorId,
      title: input.title,
      slug,
      subtitle: input.subtitle ?? null,
      content: sanitizedContent,
      plainTextContent: plainText,
      excerpt: input.excerpt ?? makeExcerpt(sanitizedContent),
      coverMediaId: input.coverMediaId ?? null,
      status,
      visibility: input.visibility ?? "PUBLIC",
      scheduledFor: input.scheduledFor ?? null,
      publishedAt: status === "PUBLISHED" ? now : null,
      readingTimeMinutes: readingTimeMinutes(sanitizedContent),
      wordCount: wordCount(sanitizedContent),
      categoryIds: input.categoryIds ?? [],
      tagIds: input.tagIds ?? [],
      categoryId,
      subcategoryId,
    });

    appEvents.emit(STORY_EVENTS.CREATED, { storyId: story.id, authorId: input.authorId });
    if (status === "PUBLISHED") {
      appEvents.emit(STORY_EVENTS.PUBLISHED, { storyId: story.id, authorId: input.authorId });
      await syncStorySearchIndex(story.id);
      await this.notifyAuthorPublished(story as unknown as StoryRow);
    } else if (status === "SCHEDULED") {
      appEvents.emit(STORY_EVENTS.SCHEDULED, { storyId: story.id, authorId: input.authorId });
      if (input.scheduledFor) {
        await backgroundService.enqueue("publishStory", { storyId: story.id }, { runAt: input.scheduledFor });
      }
    }

    return toListItem(story as unknown as StoryRow);
  },

  async updateStory(id: string, input: UpdateStoryInput, actor: AuthenticatedUser) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    // Only the author may edit a story. Moderators/admins do NOT edit writer
    // content here; their review actions are approve/reject only.
    if (existing.author.id !== actor.id) {
      throw new AppError("You can only edit your own stories", HTTP_STATUS.FORBIDDEN);
    }

    await validateCategoryAndTagIds(input.categoryIds, input.tagIds);
    const { categoryId, subcategoryId } = await validateCategoryAssignment(
      input.categoryId,
      input.subcategoryId
    );
    await validateCoverMedia(input.coverMediaId, actor.id, isModerator(actor));

    const content = input.content !== undefined ? sanitizeRichText(input.content) : undefined;

    const story = await storyRepository.update(existing.id, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
      ...(content !== undefined
        ? {
            content,
            plainTextContent: stripHtml(content),
            wordCount: wordCount(content),
            readingTimeMinutes: readingTimeMinutes(content),
            excerpt: input.excerpt ?? makeExcerpt(content),
          }
        : {}),
      ...(input.excerpt !== undefined && content === undefined ? { excerpt: input.excerpt } : {}),
      ...(input.coverMediaId !== undefined ? { coverMediaId: input.coverMediaId } : {}),
      ...(input.visibility !== undefined ? { visibility: input.visibility } : {}),
      ...(input.categoryIds !== undefined ? { categoryIds: input.categoryIds } : {}),
      ...(input.tagIds !== undefined ? { tagIds: input.tagIds } : {}),
      ...(input.categoryId !== undefined ? { categoryId } : {}),
      ...(input.subcategoryId !== undefined ? { subcategoryId } : {}),
      updatedBy: actor.id,
    });

    appEvents.emit(STORY_EVENTS.UPDATED, { storyId: story.id, authorId: existing.author.id });
    await syncStorySearchIndex(story.id);

    return toListItem(story as unknown as StoryRow);
  },

  /**
   * Fetches a story by id/slug. Visibility rules:
   * - deleted stories → 404
   * - non-published stories visible only to the author (or a moderator)
   * - hidden stories visible only to the author / moderators
   * - PRIVATE stories → author only; UNLISTED → anyone with the link
   * Public reads increment the view counter and record reading history.
   */
  async getStory(id: string, viewer?: AuthenticatedUser | null): Promise<StoryDetail> {
    const row = await storyRepository.findByIdentifier(id);
    if (!row) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }

    const isAuthor = viewer?.id === row.author.id;
    const isStaff = isModerator(viewer);

    if (row.status !== "PUBLISHED" && !isAuthor && !isStaff) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.isHidden && !isAuthor && !isStaff) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.visibility === "PRIVATE" && !isAuthor && !isStaff) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }

    const isLiked = viewer ? await storyRepository.isLikedBy(row.id, viewer.id) : false;
    const isBookmarked = viewer ? await storyRepository.isBookmarkedBy(row.id, viewer.id) : false;

    // Public reads: count the view and record reading history.
    if (row.status === "PUBLISHED" && !isAuthor) {
      await storyRepository.incrementViewCount(row.id);
      if (viewer) {
        await storyRepository.recordRead(viewer.id, row.id, 0);
      }
      analyticsService.track(viewer?.id, "story_viewed", { storyId: row.id, storySlug: row.slug });
    }

    return toDetail(row as unknown as StoryRow & { content: string }, isLiked, isBookmarked);
  },

  async listPublished(query: ListStoriesQuery) {
    // Prefer Meilisearch when a free-text query is present and search is enabled.
    if (query.search && searchService.enabled) {
      const result = await searchService.searchStories(query.search, {
        page: query.page,
        limit: query.limit,
        filters: {
          ...(query.category ? { category: query.category } : {}),
          ...(query.subcategory ? { subcategory: query.subcategory } : {}),
          ...(query.tag ? { tag: query.tag } : {}),
          ...(query.author ? { authorUsername: query.author } : {}),
        },
      });
      if (result) {
        const ids = result.hits.map((h) => h.id as string);
        const ordered = new Map<string, number>();
        ids.forEach((id, i) => ordered.set(id, i));
        const rows = await storyRepository.findByIds(ids);
        rows.sort((a, b) => (ordered.get(a.id) ?? 0) - (ordered.get(b.id) ?? 0));
        return {
          items: rows.map((r) => toListItem(r as unknown as StoryRow)),
          pagination: paginationMeta(query.page, query.limit, result.total),
        };
      }
    }

    const { total, items } = await storyRepository.listPublished(query);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(query.page, query.limit, total),
    };
  },

  async listMine(userId: string, query: MyStoriesQuery) {
    const { total, items } = await storyRepository.listMine(userId, query);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(query.page, query.limit, total),
    };
  },

  async listByUser(username: string, page: number, limit: number) {
    const { total, items } = await storyRepository.listByUser(username, page, limit);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(page, limit, total),
    };
  },

  /** Published stories by a user id or username. */
  async listByUserIdentifier(identifier: string, page: number, limit: number) {
    const { total, items } = await storyRepository.listByUserIdentifier(identifier, page, limit);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(page, limit, total),
    };
  },

  // --- curated lists -----------------------------------------------------

  async listTrending(limit: number) {
    return computeTrending(limit);
  },

  async listFeatured(limit: number) {
    const items = await storyRepository.listFeatured(limit);
    return items.map((r) => toListItem(r as unknown as StoryRow));
  },

  /**
   * Recommendations. Without a viewer this is globally popular; with a viewer
   * it prefers stories that overlap the viewer's own published categories/tags.
   */
  async listRecommended(limit: number, viewer?: AuthenticatedUser | null) {
    let seedCategoryIds: string[] | undefined;
    let seedTagIds: string[] | undefined;
    if (viewer) {
      const mine = await storyRepository.listMine(viewer.id, { page: 1, limit: 20 });
      seedCategoryIds = mine.items.flatMap((s) => s.categories.map((c) => c.id));
      seedTagIds = mine.items.flatMap((s) => s.tags.map((t) => t.id));
    }
    const items = await storyRepository.listRecommended(limit, undefined, seedCategoryIds, seedTagIds);
    return items.map((r) => toListItem(r as unknown as StoryRow));
  },

  /** Recommendations for a single story detail page. */
  async listRecommendedForStory(storyId: string, limit: number) {
    const seed = await storyRepository.findByIdentifier(storyId);
    const items = await storyRepository.listRecommended(
      limit,
      seed?.id,
      seed?.categories.map((c) => c.id),
      seed?.tags.map((t) => t.id)
    );
    return items.map((r) => toListItem(r as unknown as StoryRow));
  },

  async listLatest(page: number, limit: number) {
    const { total, items } = await storyRepository.listLatest(page, limit);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(page, limit, total),
    };
  },

  /** Returns stories by ids in the given order (used to hydrate search hits). */
  async listByIds(ids: string[], page: number, limit: number, total: number) {
    const rows = await storyRepository.findByIds(ids);
    const ordered = new Map<string, number>();
    ids.forEach((id, i) => ordered.set(id, i));
    const items = rows
      .sort((a, b) => (ordered.get(a.id) ?? 0) - (ordered.get(b.id) ?? 0))
      .map((r) => toListItem(r as unknown as StoryRow));
    return { items, pagination: paginationMeta(page, limit, total) };
  },

  /** Admin: every non-deleted story (drafts included) with filters. */
  async listAllAdmin(query: {
    page: number;
    limit: number;
    status?: string;
    search?: string;
    featured?: boolean;
  }) {
    const { total, items } = await storyRepository.listAllAdmin(query);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(query.page, query.limit, total),
    };
  },

  /** Feed of published stories from accounts the viewer follows. */
  async listFeed(followingIds: string[], page: number, limit: number) {
    if (followingIds.length === 0) {
      return { items: [], pagination: paginationMeta(page, limit, 0) };
    }
    const { total, items } = await storyRepository.listFeed(followingIds, page, limit);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(page, limit, total),
    };
  },

  // --- lifecycle ---------------------------------------------------------

  /** Submits a story for publication. Stories are published instantly — the
   *  writer approval workflow was removed. */
  async submitForReview(id: string, actor: AuthenticatedUser) {
    return this.publishStory(id, actor, null);
  },

  /** Notifies the author that their story went live. */
  async notifyAuthorPublished(story: StoryRow): Promise<void> {
    await notificationService.createNotification({
      recipientId: story.author.id,
      type: "STORY_PUBLISHED",
      title: `Your story "${story.title}" is now live`,
      body: "Your story has been published and is now visible on the platform.",
      data: { storyId: story.id, slug: story.slug },
    });
    try {
      const author = await prisma.user.findUnique({
        where: { id: story.author.id },
        select: { email: true },
      });
      if (!author?.email) return;
      const url = storyUrl(story.slug);
      const msg = buildStoryPublishedEmail(author.email, { storyTitle: story.title, storyUrl: url });
      await emailService.sendAndLog({
        to: author.email,
        recipientId: story.author.id,
        subject: msg.subject,
        type: "STORY_PUBLISHED",
        html: msg.html,
        text: msg.text,
      });
    } catch (err) {
      logger.error("Failed to email author that their story was published", {
        storyId: story.id,
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  /** Publishes a story (or schedules it when `scheduledAt` is provided). */
  async publishStory(id: string, actor: AuthenticatedUser, scheduledAt?: Date | null) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only publish your own stories", HTTP_STATUS.FORBIDDEN);
    }
    if (existing.author.id === actor.id && !existing.coverMediaId) {
      throw new AppError("A cover image is required before publishing", HTTP_STATUS.BAD_REQUEST);
    }

    if (scheduledAt) {
      await storyRepository.update(existing.id, {
        status: "SCHEDULED",
        scheduledFor: scheduledAt,
        updatedBy: actor.id,
      });
      appEvents.emit(STORY_EVENTS.SCHEDULED, { storyId: existing.id, authorId: existing.author.id });
      await backgroundService.enqueue("publishStory", { storyId: existing.id }, { runAt: scheduledAt });
      const row = await storyRepository.findByIdentifier(existing.id);
      return toListItem(row as unknown as StoryRow);
    }

    await storyRepository.updateStatus(existing.id, "PUBLISHED", new Date());
    appEvents.emit(STORY_EVENTS.PUBLISHED, { storyId: existing.id, authorId: existing.author.id });
    await syncStorySearchIndex(existing.id);
    if (existing.status !== "PUBLISHED") {
      await this.notifyAuthorPublished(existing);
    }
    const row = await storyRepository.findByIdentifier(existing.id);
    return toListItem(row as unknown as StoryRow);
  },

  /** Unpublishes a story (back to DRAFT). */
  async unpublishStory(id: string, actor: AuthenticatedUser) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only unpublish your own stories", HTTP_STATUS.FORBIDDEN);
    }
    await storyRepository.updateStatus(existing.id, "DRAFT", null);
    await searchService.deleteStory(existing.id);
    const row = await storyRepository.findByIdentifier(existing.id);
    return toListItem(row as unknown as StoryRow);
  },

  // --- reactions -------------------------------------------------------

  /** Idempotent like. */
  async likeStory(storyId: string, userId: string) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const result = await storyRepository.addLike(story.id, userId);
    appEvents.emit(REACTION_EVENTS.LIKED, {
      storyId: story.id,
      authorId: story.author.id,
      userId,
    });
    return result;
  },

  /** Idempotent unlike. */
  async unlikeStory(storyId: string, userId: string) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    return storyRepository.removeLike(story.id, userId);
  },

  /** Idempotent bookmark. Returns the bookmark row id. */
  async bookmarkStory(storyId: string, userId: string) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const result = await storyRepository.addBookmark(story.id, userId);
    return {
      bookmarked: result.bookmarked,
      bookmarkCount: result.bookmarkCount,
      bookmarkId: result.bookmark?.id ?? null,
    };
  },

  /** Idempotent unbookmark. */
  async unbookmarkStory(storyId: string, userId: string) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    return storyRepository.removeBookmark(story.id, userId);
  },

  /** Paginated list of users who liked a story. */
  async listStoryLikes(storyId: string, page: number, limit: number) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listLikes(story.id, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },

  async deleteStory(id: string, actor: AuthenticatedUser) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only delete your own stories", HTTP_STATUS.FORBIDDEN);
    }

    await storyRepository.softDelete(id);
    await searchService.deleteStory(id);
    appEvents.emit(STORY_EVENTS.DELETED, { storyId: id, authorId: existing.author.id, actorId: actor.id });
  },

  async moderateStory(id: string, actorId: string, isHidden: boolean) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    await storyRepository.update(id, { isHidden } as never);
    await syncStorySearchIndex(id);
    appEvents.emit(STORY_EVENTS.MODERATED, { storyId: id, authorId: existing.author.id, actorId });
  },

  // --- reactions -------------------------------------------------------

  async toggleLike(storyId: string, userId: string): Promise<{ liked: boolean; likeCount: number }> {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { liked } = await storyRepository.toggleLike(story.id, userId);
    const updated = await storyRepository.findByIdentifier(story.id);
    if (liked) {
      appEvents.emit(REACTION_EVENTS.LIKED, {
        storyId: story.id,
        authorId: story.author.id,
        userId,
      });
    }
    return { liked, likeCount: updated?.likeCount ?? story.likeCount };
  },

  async toggleBookmark(storyId: string, userId: string): Promise<{ bookmarked: boolean; bookmarkCount: number }> {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { bookmarked } = await storyRepository.toggleBookmark(story.id, userId);
    const updated = await storyRepository.findByIdentifier(story.id);
    return { bookmarked, bookmarkCount: updated?.bookmarkCount ?? story.bookmarkCount };
  },

  async listBookmarked(userId: string, page: number, limit: number) {
    const { total, items } = await storyRepository.listBookmarked(userId, page, limit);
    return {
      items: items.map((r) => toListItem(r as unknown as StoryRow)),
      pagination: paginationMeta(page, limit, total),
    };
  },

  // --- reporting / AI ---------------------------------------------------

  reportStory(storyId: string, reporterId: string, reason: string, description?: string | null) {
    return reportService.create({ storyId, reporterId, reason, description });
  },

  async summarizeStory(storyId: string, actor: AuthenticatedUser): Promise<string> {
    const row = await storyRepository.findByIdentifier(storyId);
    if (!row) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.author.id !== actor.id) {
      throw new AppError("You can only summarize your own stories", HTTP_STATUS.FORBIDDEN);
    }
    if (!aiService.enabled) {
      throw new AppError("AI features are not configured on this server", HTTP_STATUS.SERVICE_UNAVAILABLE);
    }
    const content = stripHtml((row as unknown as { content: string }).content ?? "");
    return aiService.generateStorySummary(content);
  },

  async improveGrammar(storyId: string, actor: AuthenticatedUser): Promise<string> {
    const row = await storyRepository.findByIdentifier(storyId);
    if (!row) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.author.id !== actor.id) {
      throw new AppError("You can only edit your own stories", HTTP_STATUS.FORBIDDEN);
    }
    if (!aiService.enabled) {
      throw new AppError("AI features are not configured on this server", HTTP_STATUS.SERVICE_UNAVAILABLE);
    }
    const content = stripHtml((row as unknown as { content: string }).content ?? "");
    return aiService.improveGrammar(content);
  },
};
