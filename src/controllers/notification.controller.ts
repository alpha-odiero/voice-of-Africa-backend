import type { Request, Response } from "express";
import { notificationService } from "../services/notification.service";
import { sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function paramId(req: Request): string {
  return (req.params as { id: string }).id;
}

/** Thin HTTP layer for the Notifications module. */
export const notificationController = {
  /** GET /notifications — the caller's notifications. */
  list: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await notificationService.listMine(req.user!.id, { page, limit });
    sendSuccess(res, "Notifications retrieved", result);
  }),

  /** GET /notifications/unread-count */
  unreadCount: asyncHandler(async (req: Request, res: Response) => {
    const count = await notificationService.unreadCount(req.user!.id);
    sendSuccess(res, "Unread count", { count });
  }),

  /** POST /notifications/:id/read — mark one notification read. */
  markRead: asyncHandler(async (req: Request, res: Response) => {
    await notificationService.markRead(req.user!.id, paramId(req));
    sendSuccess(res, "Notification marked as read", {});
  }),

  /** POST /notifications/read-all — mark everything read. */
  markAllRead: asyncHandler(async (req: Request, res: Response) => {
    await notificationService.markAllRead(req.user!.id);
    sendSuccess(res, "All notifications marked as read", {});
  }),

  /** DELETE /notifications/:id — delete one notification. */
  remove: asyncHandler(async (req: Request, res: Response) => {
    const result = await notificationService.remove(req.user!.id, paramId(req));
    if (result.count === 0) {
      sendNoContent(res);
      return;
    }
    sendNoContent(res);
  }),

  /** GET /notifications/preferences */
  getPreferences: asyncHandler(async (req: Request, res: Response) => {
    const preferences = await notificationService.getPreferences(req.user!.id);
    sendSuccess(res, "Notification preferences", { preferences });
  }),

  /** PATCH /notifications/preferences */
  updatePreferences: asyncHandler(async (req: Request, res: Response) => {
    const preferences = await notificationService.updatePreferences(req.user!.id, req.body);
    sendSuccess(res, "Notification preferences updated", { preferences });
  }),
};
