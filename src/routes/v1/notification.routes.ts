import { Router } from "express";
import { notificationController } from "../../controllers/notification.controller";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import {
  notificationIdParamsSchema,
  updateNotificationPreferencesSchema,
} from "../../validators/notification";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: In-app notifications and preferences
 */

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: The caller's notifications
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Notifications } }
 */
router.get(
  "/",
  authenticate,
  validate(paginationQuerySchema, "query"),
  notificationController.list
);

/**
 * @swagger
 * /notifications/unread-count:
 *   get:
 *     summary: Count of unread notifications
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Count } }
 */
router.get("/unread-count", authenticate, notificationController.unreadCount);

/**
 * @swagger
 * /notifications/{id}/read:
 *   post:
 *     summary: Mark one notification as read
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Marked } }
 */
router.post(
  "/:id/read",
  authenticate,
  validate(notificationIdParamsSchema, "params"),
  notificationController.markRead
);
router.patch(
  "/:id/read",
  authenticate,
  validate(notificationIdParamsSchema, "params"),
  notificationController.markRead
);

/**
 * @swagger
 * /notifications/read-all:
 *   post:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Marked } }
 */
router.post("/read-all", authenticate, notificationController.markAllRead);
router.patch("/read-all", authenticate, notificationController.markAllRead);

/**
 * @swagger
 * /notifications/{id}:
 *   delete:
 *     summary: Delete one notification
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.delete(
  "/:id",
  authenticate,
  validate(notificationIdParamsSchema, "params"),
  notificationController.remove
);

/**
 * @swagger
 * /notifications/preferences:
 *   get:
 *     summary: The caller's notification preferences
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Preferences } }
 *   patch:
 *     summary: Update notification preferences
 *     tags: [Notifications]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 */
router.get("/preferences", authenticate, notificationController.getPreferences);
router.patch(
  "/preferences",
  authenticate,
  validate(updateNotificationPreferencesSchema),
  notificationController.updatePreferences
);

export default router;
