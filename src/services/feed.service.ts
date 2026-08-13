import { storyService } from "./story.service";
import { followService } from "./follow.service";
import { paginationMeta } from "../utils/pagination";

export const feedService = {
  /** Ids of everyone the user follows. */
  async followingIds(userId: string) {
    return followService.followingIds(userId);
  },

  /** Stories from accounts the user follows, newest published first. */
  async forUser(userId: string, page: number, limit: number) {
    const followingIds = await followService.followingIds(userId);
    if (followingIds.length === 0) {
      return { items: [], followingCount: 0, pagination: paginationMeta(page, limit, 0) };
    }
    const result = await storyService.listFeed(followingIds, page, limit);
    return { ...result, followingCount: followingIds.length };
  },

  /** When the user follows no one, fall back to popular stories. */
  async fallback(page: number, limit: number) {
    const items = await storyService.listTrending(limit);
    return {
      items,
      followingCount: 0,
      pagination: { page, limit, total: items.length, totalPages: 1 },
    };
  },
};
