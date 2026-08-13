import { Router } from "express";
import { libraryController } from "../../controllers/library.controller";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import { historyIdParamsSchema } from "../../validators/history";
import { paginationQuerySchema } from "../../validators/pagination";
import { progressBodySchema } from "../../validators/readingList";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: History
 *   description: Reading history (alias of /library/history)
 */

/**
 * @swagger
 * /history:
 *   get:
 *     summary: List the caller's reading history
 *     tags: [History]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: History } }
 *   delete:
 *     summary: Clear the caller's reading history
 *     tags: [History]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Cleared } }
 */
router.get(
  "/",
  authenticate,
  validate(paginationQuerySchema, "query"),
  libraryController.history
);
router.delete("/", authenticate, libraryController.clearHistory);

/**
 * @swagger
 * /history/progress:
 *   post:
 *     summary: Record reading progress
 *     tags: [History]
 *     security: [{ bearerAuth: [] }]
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
 * /history/{id}:
 *   delete:
 *     summary: Remove one history entry
 *     tags: [History]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Removed } }
 */
router.delete("/:id", authenticate, validate(historyIdParamsSchema, "params"), libraryController.removeHistory);

export default router;
