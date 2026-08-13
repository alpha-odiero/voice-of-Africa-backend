import type { ModerationActionType, Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateModerationActionInput {
  storyId: string;
  moderatorId: string;
  action: ModerationActionType;
  note?: string | null;
}

export const moderationRepository = {
  /** Appends one entry to the story's moderation history. */
  record(input: CreateModerationActionInput) {
    return prisma.moderationAction.create({
      data: {
        storyId: input.storyId,
        moderatorId: input.moderatorId,
        action: input.action,
        note: input.note ?? null,
      },
    });
  },

  /** Full moderation history of a story, newest first. */
  listForStory(storyId: string) {
    return prisma.moderationAction.findMany({
      where: { storyId },
      orderBy: { createdAt: "desc" },
      include: {
        moderator: {
          select: { id: true, profile: { select: { username: true, displayName: true } } },
        },
      },
    });
  },

  /** Recent moderation activity for the dashboard. */
  async listRecent(limit: number) {
    return prisma.moderationAction.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        story: {
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            author: { select: { profile: { select: { username: true, displayName: true } } } },
          },
        },
        moderator: {
          select: { id: true, profile: { select: { username: true, displayName: true } } },
        },
      },
    });
  },

  countSince(since: Date): Promise<number> {
    return prisma.moderationAction.count({ where: { createdAt: { gte: since } } });
  },
};
