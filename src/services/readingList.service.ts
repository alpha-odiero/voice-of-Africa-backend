import { HTTP_STATUS } from "../constants";
import { readingListRepository } from "../repositories/readingList.repository";
import { storyRepository } from "../repositories/story.repository";
import type { AuthenticatedUser } from "../types";
import { AppError } from "../utils/AppError";

export interface ReadingListInput {
  name: string;
  description?: string | null;
  isPublic?: boolean;
}

function toSummary(row: {
  id: string;
  name: string;
  description: string | null;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
  _count: { items: number };
}) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isPublic: !row.isPrivate,
    storyCount: row._count.items,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const readingListService = {
  async listMine(userId: string) {
    const lists = await readingListRepository.listForUser(userId);
    return lists.map(toSummary);
  },

  /** Owner gets their own list; otherwise only public lists are visible. */
  async get(id: string, actor?: AuthenticatedUser | null) {
    let list = actor
      ? await readingListRepository.findByIdForUser(id, actor.id)
      : await readingListRepository.findPublic(id);
    if (!list) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    const stories = list.items.map((item) => {
      const s = item.story as {
        id: string;
        slug: string;
        title: string;
        excerpt?: string | null;
        cover?: { url: string } | null;
        publishedAt?: Date | null;
        likeCount?: number;
        viewCount?: number;
        author: unknown;
      };
      return {
        id: s.id,
        slug: s.slug,
        title: s.title,
        excerpt: s.excerpt ?? null,
        coverImage: s.cover?.url ?? null,
        likeCount: s.likeCount ?? 0,
        viewCount: s.viewCount ?? 0,
        publishedAt: s.publishedAt ?? null,
        author: s.author,
      };
    });
    return {
      id: list.id,
      name: list.name,
      description: list.description,
      isPublic: !list.isPrivate,
      createdAt: list.createdAt,
      updatedAt: list.updatedAt,
      storyCount: stories.length,
      stories,
    };
  },

  async create(userId: string, input: ReadingListInput) {
    const row = await readingListRepository.create({
      userId,
      name: input.name,
      description: input.description ?? null,
      isPrivate: input.isPublic === true ? false : true,
    });
    return toSummary(row);
  },

  async update(id: string, userId: string, input: Partial<ReadingListInput>) {
    const existing = await readingListRepository.findByIdForUser(id, userId);
    if (!existing) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    await readingListRepository.update(id, userId, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.isPublic !== undefined ? { isPrivate: !input.isPublic } : {}),
    });
    const updated = await readingListRepository.findByIdForUser(id, userId);
    return updated;
  },

  async remove(id: string, userId: string) {
    const result = await readingListRepository.remove(id, userId);
    if (result.count === 0) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
  },

  async addStory(listId: string, storyId: string, userId: string) {
    const list = await readingListRepository.findByIdForUser(listId, userId);
    if (!list) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (await readingListRepository.isStoryInList(listId, story.id)) {
      return { added: false, inList: true };
    }
    await readingListRepository.addStory(listId, story.id);
    return { added: true, inList: true };
  },

  async removeStory(listId: string, storyId: string, userId: string) {
    const list = await readingListRepository.findByIdForUser(listId, userId);
    if (!list) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const removed = await readingListRepository.removeStory(listId, story.id);
    return { removed: removed.count > 0 };
  },
};
