import { HTTP_STATUS } from "../constants";
import { COMMENT_EVENTS, appEvents } from "../events";
import { commentRepository } from "../repositories/comment.repository";
import { storyRepository } from "../repositories/story.repository";
import type { AuthenticatedUser } from "../types";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";
import { notificationService } from "./notification.service";

function isOwnerOrModerator(
  row: { story: { authorId: string } | null },
  actor: AuthenticatedUser
) {
  return row.story?.authorId === actor.id || actor.roles.includes("MODERATOR") || actor.roles.includes("ADMIN");
}

export const commentService = {
  /** Top-level comments for a story (public, paginated). */
  async listByStory(storyId: string, page: number, limit: number, viewer?: AuthenticatedUser | null) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await commentRepository.listByStory(story.id, page, limit);
    const withReplies = await Promise.all(
      items.map(async (c) => {
        const { items: replies } = await commentRepository.listReplies(c.id, 1, 50);
        return {
          ...c,
          isLiked: viewer ? await commentRepository.isLikedBy(c.id, viewer.id) : false,
          replies: replies.map((r) => ({
            ...r,
            isLiked: false,
          })),
        };
      })
    );
    return { items: withReplies, pagination: paginationMeta(page, limit, total) };
  },

  /** Replies nested under a comment (public, paginated). */
  async listReplies(commentId: string, page: number, limit: number) {
    const parent = await commentRepository.findById(commentId);
    if (!parent) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await commentRepository.listReplies(commentId, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },

  /** Creates a top-level comment or a reply. */
  async create(storyId: string, actor: AuthenticatedUser, input: { content: string; parentId?: string | null }) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }

    let parentId: string | null = null;
    if (input.parentId) {
      const parent = await commentRepository.findById(input.parentId);
      if (!parent || parent.storyId !== story.id || parent.deletedAt) {
        throw new AppError("Parent comment not found in this story", HTTP_STATUS.NOT_FOUND);
      }
      parentId = parent.id;
    }

    const comment = await commentRepository.create({
      storyId: story.id,
      authorId: actor.id,
      content: input.content.trim(),
      parentId,
    });

    await storyRepository.incrementCommentCount(story.id);
    appEvents.emit(COMMENT_EVENTS.CREATED, {
      storyId: story.id,
      authorId: actor.id,
      commentId: comment.id,
      parentId,
    });

    if (story.author.id !== actor.id) {
      await notificationService.createNotification({
        recipientId: story.author.id,
        senderId: actor.id,
        type: "COMMENT",
        title: `New comment on "${story.title}"`,
        body: input.content.trim().slice(0, 200),
        data: { storyId: story.id, commentId: comment.id, parentId },
      });
    }
    return comment;
  },

  /** Updates a comment the actor owns. */
  async update(commentId: string, actor: AuthenticatedUser, content: string) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwnerOrModerator(existing, actor)) {
      throw new AppError("You can only edit your own comments", HTTP_STATUS.FORBIDDEN);
    }
    const updated = await commentRepository.updateContent(commentId, content.trim());
    appEvents.emit(COMMENT_EVENTS.UPDATED, { commentId, authorId: actor.id });
    return updated;
  },

  /** Soft-deletes a comment (owner or moderator). */
  async remove(commentId: string, actor: AuthenticatedUser) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwnerOrModerator(existing, actor)) {
      throw new AppError("You can only delete your own comments", HTTP_STATUS.FORBIDDEN);
    }
    await commentRepository.softDelete(commentId);
    await storyRepository.decrementCommentCount(existing.storyId);
    appEvents.emit(COMMENT_EVENTS.DELETED, { commentId, authorId: actor.id });
  },

  /** Idempotent like. */
  async like(commentId: string, actor: AuthenticatedUser) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    const result = await commentRepository.addLike(commentId, actor.id);
    appEvents.emit(COMMENT_EVENTS.LIKED, {
      commentId,
      storyId: existing.storyId,
      commentAuthorId: existing.story?.authorId ?? null,
      userId: actor.id,
    });
    return result;
  },

  /** Idempotent unlike. */
  async unlike(commentId: string, actor: AuthenticatedUser) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    return commentRepository.removeLike(commentId, actor.id);
  },
};
