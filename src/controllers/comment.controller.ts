import type { Request, Response } from "express";
import { commentService } from "../services/comment.service";
import { reportService } from "../services/report.service";
import { sendCreated, sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function params(req: Request) {
  return req.params as { storyId: string; id: string };
}

function viewer(req: Request) {
  return req.user ?? null;
}

/** Thin HTTP layer for the Comments module. */
export const commentController = {
  /** GET /stories/:storyId/comments — top-level comments (public). */
  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await commentService.listByStory(params(req).storyId, page, limit, viewer(req));
    sendSuccess(res, "Comments retrieved", result);
  }),

  /** POST /stories/:storyId/comments — create a comment or reply. */
  create: asyncHandler(async (req: Request, res: Response) => {
    const comment = await commentService.create(params(req).storyId, req.user!, req.body);
    sendCreated(res, "Comment created", { comment });
  }),

  /** GET /comments/:id/replies — replies to a comment (public). */
  replies: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await commentService.listReplies(params(req).id, page, limit);
    sendSuccess(res, "Replies retrieved", result);
  }),

  /** PATCH /comments/:id — edit a comment (author or moderator). */
  update: asyncHandler(async (req: Request, res: Response) => {
    const comment = await commentService.update(params(req).id, req.user!, req.body.content);
    sendSuccess(res, "Comment updated", { comment });
  }),

  /** DELETE /comments/:id — soft-delete a comment. */
  remove: asyncHandler(async (req: Request, res: Response) => {
    await commentService.remove(params(req).id, req.user!);
    sendNoContent(res);
  }),

  /** POST /comments/:id/like — like a comment (idempotent). */
  like: asyncHandler(async (req: Request, res: Response) => {
    const result = await commentService.like(params(req).id, req.user!);
    sendSuccess(res, result.liked ? "Comment liked" : "Comment already liked", result);
  }),

  /** DELETE /comments/:id/like — unlike a comment (idempotent). */
  unlike: asyncHandler(async (req: Request, res: Response) => {
    const result = await commentService.unlike(params(req).id, req.user!);
    sendSuccess(res, result.liked ? "Comment unliked" : "Comment was not liked", result);
  }),

  /** POST /comments/:id/report — report a comment. */
  report: asyncHandler(async (req: Request, res: Response) => {
    const result = await reportService.createCommentReport({
      commentId: params(req).id,
      reporterId: req.user!.id,
      reason: req.body.reason,
      description: req.body.description,
    });
    sendCreated(res, "Comment reported", result);
  }),
};
