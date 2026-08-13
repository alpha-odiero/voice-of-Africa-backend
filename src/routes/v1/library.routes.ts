import { Router } from "express";
import { libraryController } from "../../controllers/library.controller";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import {
  createReadingListSchema,
  listIdParamsSchema,
  listStoryParamsSchema,
  progressBodySchema,
  updateReadingListSchema,
} from "../../validators/readingList";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Library
 *   description: Saved stories, reading history and reading lists
 */

/**
 * @swagger
 * /library/saved:
 *   get:
 *     summary: The caller's bookmarked stories
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Stories } }
 */
router.get("/saved", authenticate, validate(paginationQuerySchema, "query"), libraryController.saved);

/**
 * @swagger
 * /library/history:
 *   get:
 *     summary: The caller's reading history
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: History } }
 *   delete:
 *     summary: Clear the caller's reading history
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Cleared } }
 */
router.get("/history", authenticate, validate(paginationQuerySchema, "query"), libraryController.history);
router.delete("/history", authenticate, libraryController.clearHistory);

/**
 * @swagger
 * /library/history/{id}:
 *   delete:
 *     summary: Remove one history entry
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Removed } }
 */
router.delete(
  "/history/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  libraryController.removeHistory
);

/**
 * @swagger
 * /library/progress:
 *   post:
 *     summary: Record reading progress for a story
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [storyId, progress]
 *             properties:
 *               storyId: { type: string, format: uuid }
 *               progress: { type: number, minimum: 0, maximum: 100 }
 *     responses: { '200': { description: Progress saved } }
 */
router.post(
  "/progress",
  authenticate,
  validate(progressBodySchema),
  libraryController.progress
);

/**
 * @swagger
 * /library/lists:
 *   get:
 *     summary: The caller's reading lists
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Lists } }
 *   post:
 *     summary: Create a reading list
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: Created } }
 */
router.get("/lists", authenticate, libraryController.lists);
router.post("/lists", authenticate, validate(createReadingListSchema), libraryController.createList);

/**
 * @swagger
 * /library/lists/{id}:
 *   get:
 *     summary: A reading list (owner or public)
 *     tags: [Library]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses: { '200': { description: List } }
 *   patch:
 *     summary: Update a reading list
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 *   delete:
 *     summary: Delete a reading list
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.get("/lists/:id", validate(listIdParamsSchema, "params"), libraryController.getList);
router.patch(
  "/lists/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  validate(updateReadingListSchema),
  libraryController.updateList
);
router.delete(
  "/lists/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  libraryController.removeList
);

/**
 * @swagger
 * /library/lists/{id}/stories/{storyId}:
 *   post:
 *     summary: Add a story to a reading list
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Added } }
 *   delete:
 *     summary: Remove a story from a reading list
 *     tags: [Library]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Removed } }
 */
router.post(
  "/lists/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.addToList
);
router.delete(
  "/lists/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.removeFromList
);

export default router;
