import type { Request, Response } from "express";
import { followService } from "../services/follow.service";
import { storyService } from "../services/story.service";
import { userService } from "../services/user.service";
import { sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function paramId(req: Request): string {
  return (req.params as { id: string }).id;
}

function viewer(req: Request) {
  return req.user ?? null;
}

/** Public author profiles + their published stories. */
export const authorController = {
  /** GET /authors — all authors (users holding the AUTHOR role). */
  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await userService.listAuthors(page, limit);
    sendSuccess(res, "Authors retrieved", result);
  }),

  /** GET /authors/:id — public author profile. */
  get: asyncHandler(async (req: Request, res: Response) => {
    const profile = await userService.getPublicProfile(paramId(req));
    sendSuccess(res, "Author profile", { profile });
  }),

  /** GET /authors/:id/stories — the author's published stories. */
  stories: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await storyService.listByUserIdentifier(paramId(req), page, limit);
    sendSuccess(res, "Author stories", result);
  }),

  /** GET /authors/:id/followers — who follows this author. */
  followers: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await followService.listFollowers(paramId(req), page, limit);
    sendSuccess(res, "Author followers", result);
  }),

  /** GET /authors/:id/following — who this author follows. */
  following: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await followService.listFollowing(paramId(req), page, limit);
    sendSuccess(res, "Author following", result);
  }),

  /** GET /authors/:id/follow-stats — counts + whether the viewer follows. */
  followStats: asyncHandler(async (req: Request, res: Response) => {
    const result = await followService.getFollowStats(paramId(req), viewer(req));
    sendSuccess(res, "Follow stats", result);
  }),
};
