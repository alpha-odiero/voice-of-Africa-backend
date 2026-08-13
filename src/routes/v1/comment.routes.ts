import { Router } from "express";
import { commentController } from "../../controllers/comment.controller";
import { authenticate } from "../../middleware/authenticate";
import { optionalAuth } from "../../middleware/optionalAuth";
import { commentLimiter } from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import {
  commentIdParamsSchema,
  createCommentSchema,
  reportSchema,
  storyIdParamsSchema,
  updateCommentSchema,
} from "../../validators/comment";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: Story comments and replies
 */

/**
 * @swagger
 * /stories/{storyId}/comments:
 *   get:
 *     summary: Top-level comments on a story
 *     tags: [Comments]
 *     parameters:
 *       - name: storyId
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses: { '200': { description: Comments } }
 *   post:
 *     summary: Create a comment or reply
 *     tags: [Comments]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: Comment created } }
 */
router.get(
  "/stories/:storyId/comments",
  optionalAuth,
  validate(storyIdParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  commentController.list
);
router.post(
  "/stories/:storyId/comments",
  authenticate,
  commentLimiter,
  validate(storyIdParamsSchema, "params"),
  validate(createCommentSchema),
  commentController.create
);

/**
 * @swagger
 * /comments/{id}/replies:
 *   get:
 *     summary: Replies to a comment
 *     tags: [Comments]
 *     responses: { '200': { description: Replies } }
 */
router.get(
  "/comments/:id/replies",
  validate(commentIdParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  commentController.replies
);

/**
 * @swagger
 * /comments/{id}:
 *   patch:
 *     summary: Edit a comment (author or moderator)
 *     tags: [Comments]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 *   delete:
 *     summary: Soft-delete a comment
 *     tags: [Comments]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.patch(
  "/comments/:id",
  authenticate,
  validate(commentIdParamsSchema, "params"),
  validate(updateCommentSchema),
  commentController.update
);
router.delete(
  "/comments/:id",
  authenticate,
  validate(commentIdParamsSchema, "params"),
  commentController.remove
);

/**
 * @swagger
 * /comments/{id}/like:
 *   post:
 *     summary: Like a comment (idempotent)
 *     tags: [Comments]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Liked } }
 *   delete:
 *     summary: Unlike a comment (idempotent)
 *     tags: [Comments]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Unliked } }
 */
router.post(
  "/comments/:id/like",
  authenticate,
  validate(commentIdParamsSchema, "params"),
  commentController.like
);
router.delete(
  "/comments/:id/like",
  authenticate,
  validate(commentIdParamsSchema, "params"),
  commentController.unlike
);

/**
 * @swagger
 * /comments/{id}/report:
 *   post:
 *     summary: Report a comment
 *     tags: [Comments]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: Reported } }
 */
router.post(
  "/comments/:id/report",
  authenticate,
  validate(commentIdParamsSchema, "params"),
  validate(reportSchema),
  commentController.report
);

export default router;
