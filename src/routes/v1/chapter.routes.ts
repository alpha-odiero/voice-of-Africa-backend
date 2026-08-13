import { Router } from "express";
import { chapterController } from "../../controllers/chapter.controller";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import {
  chapterIdParamsSchema,
  createChapterSchema,
  storyIdParamsSchema,
  updateChapterSchema,
} from "../../validators/chapter";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Chapters
 *   description: Story chapters
 */

/**
 * @swagger
 * /stories/{storyId}/chapters:
 *   get:
 *     summary: Chapter list for a story (published only)
 *     tags: [Chapters]
 *     parameters:
 *       - name: storyId
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses: { '200': { description: Chapters } }
 *   post:
 *     summary: Add a chapter (author)
 *     tags: [Chapters]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: Chapter created } }
 */
router.get(
  "/stories/:storyId/chapters",
  validate(storyIdParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  chapterController.listPublic
);
router.post(
  "/stories/:storyId/chapters",
  authenticate,
  validate(storyIdParamsSchema, "params"),
  validate(createChapterSchema),
  chapterController.create
);

/**
 * @swagger
 * /stories/{storyId}/chapters/mine:
 *   get:
 *     summary: All chapters of a story (author view)
 *     tags: [Chapters]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Chapters } }
 */
router.get(
  "/stories/:storyId/chapters/mine",
  authenticate,
  validate(storyIdParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  chapterController.listMine
);

/**
 * @swagger
 * /stories/{storyId}/chapters/{id}:
 *   get:
 *     summary: A single chapter
 *     tags: [Chapters]
 *     parameters:
 *       - name: storyId
 *         in: path
 *         required: true
 *         schema: { type: string }
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses: { '200': { description: Chapter } }
 *   patch:
 *     summary: Update a chapter (author)
 *     tags: [Chapters]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 *   delete:
 *     summary: Delete a chapter (author)
 *     tags: [Chapters]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.get(
  "/stories/:storyId/chapters/:id",
  validate(storyIdParamsSchema, "params"),
  validate(chapterIdParamsSchema, "params"),
  chapterController.get
);
router.patch(
  "/stories/:storyId/chapters/:id",
  authenticate,
  validate(chapterIdParamsSchema, "params"),
  validate(updateChapterSchema),
  chapterController.update
);
router.delete(
  "/stories/:storyId/chapters/:id",
  authenticate,
  validate(chapterIdParamsSchema, "params"),
  chapterController.remove
);

/**
 * @swagger
 * /stories/{storyId}/chapters/{id}/publish:
 *   post:
 *     summary: Publish a chapter (author)
 *     tags: [Chapters]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Published } }
 */
router.post(
  "/stories/:storyId/chapters/:id/publish",
  authenticate,
  validate(chapterIdParamsSchema, "params"),
  chapterController.publish
);

export default router;
