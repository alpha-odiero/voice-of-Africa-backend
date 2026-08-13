import { Router } from "express";
import { libraryController } from "../../controllers/library.controller";
import { storyController } from "../../controllers/story.controller";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import { storyIdentifierSchema } from "../../validators/story";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Bookmarks
 *   description: Saved stories (alias of /library/saved)
 */

/**
 * @swagger
 * /bookmarks:
 *   get:
 *     summary: List the caller's bookmarked stories
 *     tags: [Bookmarks]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Saved stories } }
 */
router.get(
  "/",
  authenticate,
  validate(paginationQuerySchema, "query"),
  libraryController.saved
);

/**
 * @swagger
 * /bookmarks/{id}:
 *   post:
 *     summary: Bookmark a story (idempotent)
 *     tags: [Bookmarks]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Bookmarked } }
 *   delete:
 *     summary: Remove a bookmark (idempotent)
 *     tags: [Bookmarks]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Unbookmarked } }
 */
router.post(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.bookmark
);
router.delete(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unbookmark
);

export default router;
