import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateCommentData {
  storyId: string;
  authorId: string;
  parentId?: string | null;
  content: string;
}

/** Shape shared by comment list/detail responses. */
const commentSelect = {
  id: true,
  storyId: true,
  parentId: true,
  content: true,
  editedAt: true,
  isHidden: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      profile: { select: { username: true, displayName: true, avatarMediaId: true } },
    },
  },
  _count: { select: { replies: true, likes: true } },
} satisfies Prisma.CommentSelect;

export const commentRepository = {
  create(data: CreateCommentData) {
    return prisma.comment.create({
      data,
      select: commentSelect,
    });
  },

  /** Finds a comment by id (regardless of soft-delete state). */
  findById(id: string) {
    return prisma.comment.findUnique({
      where: { id },
      select: { ...commentSelect, story: { select: { authorId: true } } },
    });
  },

  /** Top-level comments on a story (replies are fetched separately). */
  async listByStory(storyId: string, page: number, limit: number) {
    const where: Prisma.CommentWhereInput = { storyId, parentId: null };
    const [total, items] = await Promise.all([
      prisma.comment.count({ where }),
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: commentSelect,
      }),
    ]);
    return { total, items };
  },

  /** Replies to a comment (one level deep). */
  async listReplies(commentId: string, page: number, limit: number) {
    const where: Prisma.CommentWhereInput = { parentId: commentId };
    const [total, items] = await Promise.all([
      prisma.comment.count({ where }),
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        select: commentSelect,
      }),
    ]);
    return { total, items };
  },

  /** Edits the comment body and stamps `editedAt`. */
  updateContent(id: string, content: string) {
    return prisma.comment.update({
      where: { id },
      data: { content, editedAt: new Date() },
      select: commentSelect,
    });
  },

  /** Soft-deletes a comment. */
  softDelete(id: string) {
    return prisma.comment.update({
      where: { id },
      data: { deletedAt: new Date(), content: "[deleted]" },
      select: commentSelect,
    });
  },

  isLikedBy(commentId: string, userId: string): Promise<boolean> {
    return prisma.commentLike
      .findUnique({ where: { commentId_userId: { commentId, userId } } })
      .then(Boolean);
  },

  /** Idempotent like (returns the post-state). */
  async addLike(commentId: string, userId: string): Promise<{ liked: boolean; likeCount: number }> {
    await prisma.commentLike.upsert({
      where: { commentId_userId: { commentId, userId } },
      update: {},
      create: { commentId, userId },
    });
    const count = await prisma.commentLike.count({ where: { commentId } });
    return { liked: true, likeCount: count };
  },

  /** Idempotent unlike (returns the post-state). */
  async removeLike(commentId: string, userId: string): Promise<{ liked: boolean; likeCount: number }> {
    await prisma.commentLike.deleteMany({ where: { commentId, userId } });
    const count = await prisma.commentLike.count({ where: { commentId } });
    return { liked: false, likeCount: count };
  },
};
