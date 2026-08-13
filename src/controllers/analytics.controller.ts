import type { Request, Response } from "express";
import { analyticsReadService } from "../services/analyticsRead.service";
import { sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function paramId(req: Request): string {
  return (req.params as { id: string }).id;
}

/** Writer dashboard analytics (author scoped). */
export const analyticsController = {
  /** GET /analytics/summary */
  summary: asyncHandler(async (req: Request, res: Response) => {
    const days = (req.validatedQuery as { days?: number }).days ?? 30;
    const result = await analyticsReadService.summary(req.user!.id, days);
    sendSuccess(res, "Analytics summary", result);
  }),

  /** GET /analytics/views */
  views: asyncHandler(async (req: Request, res: Response) => {
    const days = (req.validatedQuery as { days?: number }).days ?? 30;
    const result = await analyticsReadService.viewsOverTime(req.user!.id, days);
    sendSuccess(res, "Views over time", result);
  }),

  /** GET /analytics/engagement */
  engagement: asyncHandler(async (req: Request, res: Response) => {
    const result = await analyticsReadService.engagement(req.user!.id);
    sendSuccess(res, "Engagement", result);
  }),

  /** GET /analytics/followers */
  followers: asyncHandler(async (req: Request, res: Response) => {
    const days = (req.validatedQuery as { days?: number }).days ?? 30;
    const result = await analyticsReadService.followersOverTime(req.user!.id, days);
    sendSuccess(res, "Followers over time", result);
  }),

  /** GET /analytics/top-stories */
  topStories: asyncHandler(async (req: Request, res: Response) => {
    const limit = (req.validatedQuery as { limit?: number }).limit ?? 10;
    const result = await analyticsReadService.topStories(req.user!.id, limit);
    sendSuccess(res, "Top stories", result);
  }),

  /** GET /analytics/stories/:id */
  storyStats: asyncHandler(async (req: Request, res: Response) => {
    const result = await analyticsReadService.storyStats(paramId(req), req.user!.id);
    sendSuccess(res, "Story analytics", result);
  }),

  /** GET /analytics/dashboard — combined summary + series for the caller. */
  dashboard: asyncHandler(async (req: Request, res: Response) => {
    const days = (req.validatedQuery as { days?: number }).days ?? 30;
    const result = await analyticsReadService.dashboard(req.user!.id, days);
    sendSuccess(res, "Analytics dashboard", result);
  }),

  /** GET /analytics/authors/:id — per-author analytics (MODERATOR/ADMIN). */
  authorStats: asyncHandler(async (req: Request, res: Response) => {
    const days = (req.validatedQuery as { days?: number }).days ?? 30;
    const result = await analyticsReadService.authorStats(paramId(req), days);
    sendSuccess(res, "Author analytics", result);
  }),
};
