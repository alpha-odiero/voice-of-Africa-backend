import { HTTP_STATUS } from "../constants";
import { historyRepository } from "../repositories/history.repository";
import { storyRepository } from "../repositories/story.repository";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";

export const historyService = {
  async listForUser(userId: string, page: number, limit: number) {
    const { total, items } = await historyRepository.listForUser(userId, page, limit);
    return {
      items: items.map((row) => ({
        id: row.id,
        progress: row.progressPercent,
        lastReadAt: row.lastReadAt,
        createdAt: row.createdAt,
        story: row.story,
      })),
      pagination: paginationMeta(page, limit, total),
    };
  },

  /** Records reading progress; increments the daily count when the same story is reopened the same day. */
  async record(userId: string, storyId: string, progressPercent: number) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const clamped = Math.max(0, Math.min(100, Math.floor(progressPercent)));
    return historyRepository.upsert(userId, story.id, clamped);
  },

  async remove(entryId: string, userId: string) {
    const result = await historyRepository.remove(entryId, userId);
    if (result.count === 0) {
      throw new AppError("History entry not found", HTTP_STATUS.NOT_FOUND);
    }
  },

  /** Clears the entire reading history for a user. */
  async clear(userId: string) {
    return historyRepository.clear(userId);
  },
};
