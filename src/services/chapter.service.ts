import { HTTP_STATUS } from "../constants";
import { STORY_EVENTS, appEvents } from "../events";
import { chapterRepository } from "../repositories/chapter.repository";
import { storyRepository } from "../repositories/story.repository";
import type { AuthenticatedUser } from "../types";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";
import { wordCount as countWords } from "../utils/text";

function isModerator(user: AuthenticatedUser) {
  return user.roles.includes("MODERATOR") || user.roles.includes("ADMIN");
}

function isOwner(
  chapter: { story: { authorId: string } | null } | null,
  actor: AuthenticatedUser
) {
  return chapter?.story?.authorId === actor.id || isModerator(actor);
}

export const chapterService = {
  /** Public chapter list for a published story (only published chapters). */
  async listPublic(storyId: string, page: number, limit: number) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await chapterRepository.listByStory(story.id, true, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },

  /** Author/moderator chapter list for their own story (all statuses). */
  async listForAuthor(storyId: string, actor: AuthenticatedUser, page: number, limit: number) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (story.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only manage chapters of your own stories", HTTP_STATUS.FORBIDDEN);
    }
    const { total, items } = await chapterRepository.listByStory(story.id, false, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },

  /** A single chapter. Public reads only get published chapters. */
  async get(chapterId: string, actor?: AuthenticatedUser | null) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    const isOwner = actor?.id === chapter.story?.authorId;
    const isMod = actor ? isModerator(actor) : false;
    if (chapter.status !== "PUBLISHED" && !isOwner && !isMod) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    return chapter;
  },

  /** Creates the next chapter on a story the actor owns. */
  async create(storyId: string, actor: AuthenticatedUser, input: { title: string; content: string }) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (story.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only add chapters to your own stories", HTTP_STATUS.FORBIDDEN);
    }
    const order = (await chapterRepository.maxOrder(story.id)) + 1;
    const chapter = await chapterRepository.create({
      storyId: story.id,
      title: input.title.trim(),
      content: input.content,
      wordCount: countWords(input.content),
      order,
    });
    appEvents.emit(STORY_EVENTS.CHAPTER_ADDED, { storyId: story.id, authorId: actor.id, chapterId: chapter.id });
    return chapter;
  },

  /** Updates a chapter the actor owns. */
  async update(chapterId: string, actor: AuthenticatedUser, input: { title?: string; content?: string }) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwner(chapter, actor)) {
      throw new AppError("You can only edit your own chapters", HTTP_STATUS.FORBIDDEN);
    }
    const updated = await chapterRepository.update(chapterId, {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.content !== undefined ? { content: input.content, wordCount: countWords(input.content) } : {}),
    });
    appEvents.emit(STORY_EVENTS.CHAPTER_UPDATED, { chapterId, storyId: chapter.storyId, authorId: actor.id });
    return updated;
  },

  /** Publishes a chapter (author or moderator). */
  async publish(chapterId: string, actor: AuthenticatedUser) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwner(chapter, actor)) {
      throw new AppError("You can only publish your own chapters", HTTP_STATUS.FORBIDDEN);
    }
    const published = await chapterRepository.setPublished(chapterId);
    appEvents.emit(STORY_EVENTS.CHAPTER_PUBLISHED, {
      chapterId,
      storyId: chapter.storyId,
      authorId: actor.id,
    });
    return published;
  },

  /** Deletes a chapter (author or moderator). */
  async remove(chapterId: string, actor: AuthenticatedUser) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwner(chapter, actor)) {
      throw new AppError("You can only delete your own chapters", HTTP_STATUS.FORBIDDEN);
    }
    await chapterRepository.remove(chapterId);
    appEvents.emit(STORY_EVENTS.CHAPTER_DELETED, {
      chapterId,
      storyId: chapter.storyId,
      authorId: actor.id,
    });
  },
};
