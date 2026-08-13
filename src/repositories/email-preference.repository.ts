import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface UpdateEmailPreferenceInput {
  dailyTrending?: boolean;
  weeklyDigest?: boolean;
  latestStories?: boolean;
  authorUpdates?: boolean;
  systemEmails?: boolean;
}

export const emailPreferenceRepository = {
  get(userId: string) {
    return prisma.emailPreference.findUnique({ where: { userId } });
  },

  upsert(userId: string, data: UpdateEmailPreferenceInput) {
    return prisma.emailPreference.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  },

  /**
   * Users opted in to receive a given discovery/digest email type. Only active,
   * non-deleted accounts with verified email addresses are considered.
   */
  listOptedIn(field: "dailyTrending" | "weeklyDigest" | "latestStories", limit?: number) {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      isActive: true,
      isEmailVerified: true,
      emailPreference: { [field]: true },
    };
    return prisma.user.findMany({
      where,
      ...(limit ? { take: limit } : {}),
      select: {
        id: true,
        email: true,
        profile: { select: { username: true, displayName: true } },
      },
    });
  },
};
