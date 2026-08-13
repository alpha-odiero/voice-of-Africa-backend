import type { Request, Response } from "express";
import { feedService } from "../services/feed.service";
import { sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

/** Thin HTTP layer for the personal feed. */
export const feedController = {
  /** GET /feed — stories from followed accounts (falls back to popular). */
  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const followingIds = await feedService.followingIds(req.user!.id);
    const result =
      followingIds.length === 0
        ? await feedService.fallback(page, limit)
        : await feedService.forUser(req.user!.id, page, limit);
    sendSuccess(res, "Feed retrieved", result);
  }),
};
