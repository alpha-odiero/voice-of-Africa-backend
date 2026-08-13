import type { Request, Response } from "express";
import { historyService } from "../services/history.service";
import { readingListService } from "../services/readingList.service";
import { storyService } from "../services/story.service";
import { sendCreated, sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function params(req: Request) {
  return req.params as { id: string; storyId: string };
}

/**
 * The caller's personal library: saved stories, reading history and
 * reading lists. (Frontend calls these under /library/*.)
 */
export const libraryController = {
  /** GET /library/saved — the caller's bookmarked stories. */
  saved: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await storyService.listBookmarked(req.user!.id, page, limit);
    sendSuccess(res, "Saved stories", result);
  }),

  /** GET /library/history — the caller's reading history. */
  history: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await historyService.listForUser(req.user!.id, page, limit);
    sendSuccess(res, "Reading history", result);
  }),

  /** DELETE /library/history — clear all history. */
  clearHistory: asyncHandler(async (_req: Request, res: Response) => {
    await historyService.clear((_req.user as { id: string }).id);
    sendNoContent(res);
  }),

  /** DELETE /library/history/:id — remove one history entry. */
  removeHistory: asyncHandler(async (req: Request, res: Response) => {
    await historyService.remove(params(req).id, req.user!.id);
    sendNoContent(res);
  }),

  /** POST /library/progress — record reading progress. */
  progress: asyncHandler(async (req: Request, res: Response) => {
    const { storyId, progress } = req.body as { storyId: string; progress: number };
    const entry = await historyService.record(req.user!.id, storyId, progress);
    sendSuccess(res, "Progress saved", { entry });
  }),

  /** GET /library/lists — the caller's reading lists. */
  lists: asyncHandler(async (_req: Request, res: Response) => {
    const items = await readingListService.listMine((_req.user as { id: string }).id);
    sendSuccess(res, "Reading lists", { items });
  }),

  /** POST /library/lists — create a reading list. */
  createList: asyncHandler(async (req: Request, res: Response) => {
    const list = await readingListService.create(req.user!.id, req.body);
    sendCreated(res, "Reading list created", { list });
  }),

  /** GET /library/lists/:id — a reading list (owner or public). */
  getList: asyncHandler(async (req: Request, res: Response) => {
    const list = await readingListService.get(params(req).id, req.user ?? null);
    sendSuccess(res, "Reading list", { list });
  }),

  /** PATCH /library/lists/:id — update a reading list. */
  updateList: asyncHandler(async (req: Request, res: Response) => {
    const list = await readingListService.update(params(req).id, req.user!.id, req.body);
    sendSuccess(res, "Reading list updated", { list });
  }),

  /** DELETE /library/lists/:id — delete a reading list. */
  removeList: asyncHandler(async (req: Request, res: Response) => {
    await readingListService.remove(params(req).id, req.user!.id);
    sendNoContent(res);
  }),

  /** POST /library/lists/:id/stories/:storyId — add a story to a list. */
  addToList: asyncHandler(async (req: Request, res: Response) => {
    const result = await readingListService.addStory(params(req).id, params(req).storyId, req.user!.id);
    sendSuccess(res, "Story added to list", result);
  }),

  /** DELETE /library/lists/:id/stories/:storyId — remove a story from a list. */
  removeFromList: asyncHandler(async (req: Request, res: Response) => {
    const result = await readingListService.removeStory(params(req).id, params(req).storyId, req.user!.id);
    sendSuccess(res, "Story removed from list", result);
  }),
};
