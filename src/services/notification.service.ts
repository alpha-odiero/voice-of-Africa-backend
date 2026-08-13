import { NOTIFICATION_EVENTS, appEvents } from "../events";
import type { NotificationType } from "../../generated/prisma/enums";
import { logger } from "../config/logger";
import { pushService } from "./push.service";
import { notificationRepository } from "../repositories/notification.repository";
import { AppError } from "../utils/AppError";
import { HTTP_STATUS } from "../constants";
import { paginationMeta } from "../utils/pagination";

export interface CreateNotificationInput {
  recipientId: string;
  senderId?: string | null;
  type: NotificationType;
  title: string;
  body?: string | null;
  data?: Record<string, unknown>;
}

/** Type → preference flag + push channel mapping. Missing types fall back to systemNotifs. */
const TYPE_FLAGS: Partial<Record<NotificationType, "commentNotifs" | "likeNotifs" | "followNotifs" | "systemNotifs">> = {
  COMMENT: "commentNotifs",
  LIKE: "likeNotifs",
  BOOKMARK: "likeNotifs",
  FOLLOW: "followNotifs",
  REPORT: "systemNotifs",
  SYSTEM: "systemNotifs",
};

const DEFAULT_PREFS = {
  inAppEnabled: true,
  emailEnabled: false,
  pushEnabled: false,
  commentNotifs: true,
  likeNotifs: true,
  followNotifs: true,
  systemNotifs: true,
};

export const notificationService = {
  /**
   * Creates an in-app notification honouring the recipient's preferences,
   * and optionally pushes it through OneSignal. Never throws into the caller.
   */
  async createNotification(input: CreateNotificationInput): Promise<void> {
    try {
      const prefs = await notificationRepository.getPreferences(input.recipientId);
      const flags = { ...DEFAULT_PREFS, ...(prefs ?? {}) };
      const typeFlag = TYPE_FLAGS[input.type] ?? "systemNotifs";

      if (!flags.inAppEnabled || !flags[typeFlag]) return;

      const created = await notificationRepository.create({
        recipientId: input.recipientId,
        senderId: input.senderId,
        type: input.type,
        title: input.title,
        body: input.body,
        data: input.data as never,
      });

      appEvents.emit(NOTIFICATION_EVENTS.CREATED, {
        notificationId: created.id,
        recipientId: input.recipientId,
        type: input.type,
      });

      if (flags.pushEnabled && pushService.enabled) {
        await pushService.sendToUser({
          userIds: [input.recipientId],
          title: input.title,
          body: input.body ?? undefined,
          data: input.data,
        });
      }
    } catch (err) {
      logger.error("Failed to create notification", {
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  async listMine(userId: string, opts: { page: number; limit: number }) {
    const { total, items } = await notificationRepository.listForUser(userId, opts);
    return {
      items,
      pagination: paginationMeta(opts.page, opts.limit, total),
    };
  },

  async unreadCount(userId: string): Promise<number> {
    return notificationRepository.unreadCount(userId);
  },

  async markRead(userId: string, notificationId: string): Promise<void> {
    const result = await notificationRepository.markRead(notificationId, userId);
    if (result.count === 0) {
      throw new AppError("Notification not found", HTTP_STATUS.NOT_FOUND);
    }
  },

  async markAllRead(userId: string): Promise<void> {
    await notificationRepository.markAllRead(userId);
  },

  async remove(userId: string, notificationId: string) {
    return notificationRepository.delete(notificationId, userId);
  },

  async getPreferences(userId: string) {
    const prefs = await notificationRepository.getPreferences(userId);
    return prefs ?? DEFAULT_PREFS;
  },

  async updatePreferences(userId: string, input: Record<string, boolean>) {
    return notificationRepository.upsertPreferences(userId, input);
  },
};
