import { Router } from "express";
import { libraryController } from "../../controllers/library.controller";
import { authenticate } from "../../middleware/authenticate";
import { optionalAuth } from "../../middleware/optionalAuth";
import { validate } from "../../middleware/validate";
import {
  createReadingListSchema,
  listIdParamsSchema,
  listStoryParamsSchema,
  updateReadingListSchema,
} from "../../validators/readingList";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Reading Lists
 *   description: Reading lists (alias of /library/lists)
 */

/**
 * @swagger
 * /reading-lists:
 *   get:
 *     summary: List the caller's reading lists
 *     tags: [Reading Lists]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Lists } }
 *   post:
 *     summary: Create a reading list
 *     tags: [Reading Lists]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: List created } }
 */
router.get("/", authenticate, libraryController.lists);
router.post("/", authenticate, validate(createReadingListSchema), libraryController.createList);

/**
 * @swagger
 * /reading-lists/{id}:
 *   get:
 *     summary: Get a reading list (owner or public)
 *     tags: [Reading Lists]
 *     responses: { '200': { description: List } }
 *   patch:
 *     summary: Update a reading list
 *     tags: [Reading Lists]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: List updated } }
 *   delete:
 *     summary: Delete a reading list
 *     tags: [Reading Lists]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.get("/:id", optionalAuth, validate(listIdParamsSchema, "params"), libraryController.getList);
router.patch(
  "/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  validate(updateReadingListSchema),
  libraryController.updateList
);
router.delete("/:id", authenticate, validate(listIdParamsSchema, "params"), libraryController.removeList);

/**
 * @swagger
 * /reading-lists/{id}/stories/{storyId}:
 *   post:
 *     summary: Add a story to a reading list
 *     tags: [Reading Lists]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Added } }
 *   delete:
 *     summary: Remove a story from a reading list
 *     tags: [Reading Lists]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Removed } }
 */
router.post(
  "/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.addToList
);
router.delete(
  "/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.removeFromList
);

export default router;
