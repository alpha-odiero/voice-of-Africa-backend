import type { Request, Response } from "express";
import { HTTP_STATUS } from "../constants";
import type { ListStoriesQuery, MyStoriesQuery, UpdateStoryInput } from "../interfaces/story";
import { storyService } from "../services/story.service";
import { sendCreated, sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

function paramId(req: Request): string {
  return (req.params as { id: string }).id;
}

function viewer(req: Request) {
  return req.user ?? null;
}

/**
 * Thin HTTP layer for the Stories module. All business logic lives in
 * StoryService; controllers only translate requests and responses.
 */
export const storyController = {
  /** GET /stories — published stories with search + filters. */
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await storyService.listPublished(req.validatedQuery as unknown as ListStoriesQuery);
    sendSuccess(res, "Stories retrieved", result);
  }),

  /**
   * POST /stories — create + publish a story in one request.
   *
   * WRITER (AUTHOR) and ADMIN both create stories that are immediately
   * PUBLISHED; there is no separate draft-then-publish step. `status` and
   * `scheduledFor` from the client are ignored so the caller can never
   * control the lifecycle — the author is taken from the session.
   */
  create: asyncHandler(async (req: Request, res: Response) => {
    const { scheduledFor: _ignored, status: _ignoredStatus, ...input } = req.body as {
      status?: string;
      scheduledFor?: string | null;
    };
    const story = await storyService.createStory(
      {
        ...(input as Parameters<typeof storyService.createStory>[0]),
        authorId: req.user!.id,
        status: "PUBLISHED",
        scheduledFor: null,
      },
      req.user!
    );
    sendCreated(res, "Story created", { story });
  }),

  /** GET /stories/trending */
  trending: asyncHandler(async (req: Request, res: Response) => {
    const limit = (req.validatedQuery as { limit: number }).limit;
    const items = await storyService.listTrending(limit);
    sendSuccess(res, "Trending stories", { items });
  }),

  /** GET /stories/latest */
  latest: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await storyService.listLatest(page, limit);
    sendSuccess(res, "Latest stories", result);
  }),

  /** GET /stories/featured */
  featured: asyncHandler(async (req: Request, res: Response) => {
    const limit = (req.validatedQuery as { limit: number }).limit;
    const items = await storyService.listFeatured(limit);
    sendSuccess(res, "Featured stories", { items });
  }),

  /** GET /stories/recommended — personalised when authenticated. */
  recommended: asyncHandler(async (req: Request, res: Response) => {
    const limit = (req.validatedQuery as { limit: number }).limit;
    const items = await storyService.listRecommended(limit, viewer(req));
    sendSuccess(res, "Recommended stories", { items });
  }),

  /** GET /stories/mine — the caller's own stories (any status). */
  mine: asyncHandler(async (req: Request, res: Response) => {
    const result = await storyService.listMine(req.user!.id, req.validatedQuery as unknown as MyStoriesQuery);
    sendSuccess(res, "My stories", result);
  }),

  /** GET /stories/:id — story detail by id or slug. */
  get: asyncHandler(async (req: Request, res: Response) => {
    const story = await storyService.getStory(paramId(req), viewer(req));
    sendSuccess(res, "Story retrieved", { story });
  }),

  /** PATCH /stories/:id — update own story (author or moderator). */
  update: asyncHandler(async (req: Request, res: Response) => {
    const story = await storyService.updateStory(paramId(req), req.body as UpdateStoryInput, req.user!);
    sendSuccess(res, "Story updated", { story });
  }),

  /** DELETE /stories/:id — soft-delete own story. */
  remove: asyncHandler(async (req: Request, res: Response) => {
    await storyService.deleteStory(paramId(req), req.user!);
    sendNoContent(res);
  }),

  /**
   * POST /stories/:id/publish — publish a story (or schedule it).
   *
   * Defensive by design: Express 5 leaves `req.body` undefined when no JSON
   * body was sent, and an unparseable `scheduledAt` must never reach Prisma
   * (it would surface as a confusing 400). Both cases are normalised here.
   */
  publish: asyncHandler(async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as { scheduledAt?: unknown };
    let scheduledAt: Date | null = null;
    if (typeof body.scheduledAt === "string" && body.scheduledAt.trim() !== "") {
      const parsed = new Date(body.scheduledAt);
      if (Number.isNaN(parsed.getTime())) {
        throw new AppError("scheduledAt must be a valid date", HTTP_STATUS.BAD_REQUEST);
      }
      scheduledAt = parsed;
    }
    const story = await storyService.publishStory(paramId(req), req.user!, scheduledAt);
    sendSuccess(res, "Story published", { story });
  }),

  /** POST /stories/:id/submit — publish the story instantly (no review). */
  submitForReview: asyncHandler(async (req: Request, res: Response) => {
    const story = await storyService.submitForReview(paramId(req), req.user!);
    sendSuccess(res, "Story published", { story });
  }),

  /** POST /stories/:id/unpublish — unpublish a story (author or staff). */
  unpublish: asyncHandler(async (req: Request, res: Response) => {
    const story = await storyService.unpublishStory(paramId(req), req.user!);
    sendSuccess(res, "Story unpublished", { story });
  }),

  /** POST /stories/:id/report — report a story. */
  report: asyncHandler(async (req: Request, res: Response) => {
    const { reason, description } = req.body as { reason: string; description?: string | null };
    const report = await storyService.reportStory(paramId(req), req.user!.id, reason, description);
    sendCreated(res, "Story reported", { report });
  }),

  /** POST /stories/:id/like — idempotent like. */
  like: asyncHandler(async (req: Request, res: Response) => {
    const result = await storyService.toggleLike(paramId(req), req.user!.id);
    sendSuccess(res, "Like toggled", result);
  }),

  /** DELETE /stories/:id/like — idempotent unlike. */
  unlike: asyncHandler(async (req: Request, res: Response) => {
    const result = await storyService.unlikeStory(paramId(req), req.user!.id);
    sendSuccess(res, "Unliked", result);
  }),

  /** GET /stories/:id/likes — users who liked a story. */
  likes: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await storyService.listStoryLikes(paramId(req), page, limit);
    sendSuccess(res, "Story likes", result);
  }),

  /** POST /stories/:id/bookmark — idempotent bookmark. */
  bookmark: asyncHandler(async (req: Request, res: Response) => {
    const result = await storyService.bookmarkStory(paramId(req), req.user!.id);
    sendSuccess(res, "Story bookmarked", result);
  }),

  /** DELETE /stories/:id/bookmark — idempotent unbookmark. */
  unbookmark: asyncHandler(async (req: Request, res: Response) => {
    const result = await storyService.unbookmarkStory(paramId(req), req.user!.id);
    sendSuccess(res, "Story unbookmarked", result);
  }),

  /** GET /stories/:id/recommended — stories related to a story. */
  recommendedForStory: asyncHandler(async (req: Request, res: Response) => {
    const limit = (req.validatedQuery as { limit: number }).limit;
    const items = await storyService.listRecommendedForStory(paramId(req), limit);
    sendSuccess(res, "Recommended stories", { items });
  }),

  /** POST /stories/:id/hide — hide or un-hide a story (MODERATOR/ADMIN). */
  moderate: asyncHandler(async (req: Request, res: Response) => {
    const { isHidden } = req.body as { isHidden: boolean };
    const result = await storyService.moderateStory(paramId(req), req.user!.id, isHidden);
    sendSuccess(res, "Story moderation updated", result);
  }),
};
