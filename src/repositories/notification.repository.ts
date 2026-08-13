import type { NotificationType } from "../../generated/prisma/enums";
import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateNotificationInput {
  recipientId: string;
  senderId?: string | null;
  type: NotificationType;
  title: string;
  body?: string | null;
  data?: Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput;
}

export interface UpdatePreferencesInput {
  inAppEnabled?: boolean;
  emailEnabled?: boolean;
  pushEnabled?: boolean;
  commentNotifs?: boolean;
  likeNotifs?: boolean;
  followNotifs?: boolean;
  systemNotifs?: boolean;
}

export const notificationRepository = {
  create(input: CreateNotificationInput) {
    return prisma.notification.create({ data: input });
  },

  async listForUser(
    userId: string,
    opts: { page: number; limit: number }
  ): Promise<{ total: number; items: Array<Record<string, unknown>> }> {
    const where: Prisma.NotificationWhereInput = { recipientId: userId };
    const [total, items] = await Promise.all([
      prisma.notification.count({ where }),
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (opts.page - 1) * opts.limit,
        take: opts.limit,
        select: {
          id: true,
          type: true,
          title: true,
          body: true,
          data: true,
          readAt: true,
          createdAt: true,
          sender: {
            select: {
              id: true,
              profile: { select: { username: true, displayName: true, avatarMediaId: true } },
            },
          },
        },
      }),
    ]);
    return { total, items };
  },

  unreadCount(userId: string) {
    return prisma.notification.count({
      where: { recipientId: userId, readAt: null },
    });
  },

  markRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, recipientId: userId },
      data: { readAt: new Date() },
    });
  },

  markAllRead(userId: string) {
    return prisma.notification.updateMany({
      where: { recipientId: userId, readAt: null },
      data: { readAt: new Date() },
    });
  },

  getPreferences(userId: string) {
    return prisma.notificationPreference.findUnique({ where: { userId } });
  },

  upsertPreferences(userId: string, data: UpdatePreferencesInput) {
    return prisma.notificationPreference.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  },

  /** Hard-deletes a notification, scoped to the recipient. */
  delete(id: string, userId: string) {
    return prisma.notification.deleteMany({ where: { id, recipientId: userId } });
  },
};
