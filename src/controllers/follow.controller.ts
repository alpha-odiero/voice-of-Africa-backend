import type { Request, Response } from "express";
import { followService } from "../services/follow.service";
import { sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function paramId(req: Request): string {
  return (req.params as { id: string }).id;
}

/** Thin HTTP layer for the Follow module (also aliased under /authors). */
export const followController = {
  /** GET /users/:id/followers */
  followers: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await followService.listFollowers(paramId(req), page, limit);
    sendSuccess(res, "Followers retrieved", result);
  }),

  /** GET /users/:id/following */
  following: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await followService.listFollowing(paramId(req), page, limit);
    sendSuccess(res, "Following retrieved", result);
  }),

  /** GET /users/:id/follow — am I following this user? */
  status: asyncHandler(async (req: Request, res: Response) => {
    const isFollowing = await followService.isFollowing(paramId(req), req.user!);
    sendSuccess(res, "Follow status", { isFollowing });
  }),

  /** POST /users/:id/follow */
  follow: asyncHandler(async (req: Request, res: Response) => {
    const result = await followService.follow(paramId(req), req.user!);
    sendSuccess(res, "User followed", result);
  }),

  /** DELETE /users/:id/follow */
  unfollow: asyncHandler(async (req: Request, res: Response) => {
    const result = await followService.unfollow(paramId(req), req.user!);
    sendSuccess(res, "User unfollowed", result);
  }),

  /** GET /users/:id/follow-stats — counts + whether the viewer follows. */
  stats: asyncHandler(async (req: Request, res: Response) => {
    const result = await followService.getFollowStats(paramId(req), req.user ?? null);
    sendSuccess(res, "Follow stats", result);
  }),
};
