import type { Request, Response } from "express";
import { chapterService } from "../services/chapter.service";
import { sendCreated, sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function params(req: Request) {
  return req.params as { storyId: string; id: string };
}

/** Thin HTTP layer for the Chapters module. */
export const chapterController = {
  /** GET /stories/:storyId/chapters — public chapter list (published only). */
  listPublic: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await chapterService.listPublic(params(req).storyId, page, limit);
    sendSuccess(res, "Chapters retrieved", result);
  }),

  /** GET /stories/:storyId/chapters/mine — all chapters (author view). */
  listMine: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await chapterService.listForAuthor(params(req).storyId, req.user!, page, limit);
    sendSuccess(res, "Your chapters", result);
  }),

  /** GET /stories/:storyId/chapters/:id — a single chapter. */
  get: asyncHandler(async (req: Request, res: Response) => {
    const chapter = await chapterService.get(params(req).id, req.user ?? null);
    sendSuccess(res, "Chapter retrieved", { chapter });
  }),

  /** POST /stories/:storyId/chapters — add a chapter (author). */
  create: asyncHandler(async (req: Request, res: Response) => {
    const chapter = await chapterService.create(params(req).storyId, req.user!, req.body);
    sendCreated(res, "Chapter created", { chapter });
  }),

  /** PATCH /stories/:storyId/chapters/:id — update a chapter (author). */
  update: asyncHandler(async (req: Request, res: Response) => {
    const chapter = await chapterService.update(params(req).id, req.user!, req.body);
    sendSuccess(res, "Chapter updated", { chapter });
  }),

  /** POST /stories/:storyId/chapters/:id/publish — publish a chapter. */
  publish: asyncHandler(async (req: Request, res: Response) => {
    const chapter = await chapterService.publish(params(req).id, req.user!);
    sendSuccess(res, "Chapter published", { chapter });
  }),

  /** DELETE /stories/:storyId/chapters/:id — delete a chapter. */
  remove: asyncHandler(async (req: Request, res: Response) => {
    await chapterService.remove(params(req).id, req.user!);
    sendNoContent(res);
  }),
};
