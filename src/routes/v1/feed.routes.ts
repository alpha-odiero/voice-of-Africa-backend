import { Router } from "express";
import { feedController } from "../../controllers/feed.controller";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Feed
 *   description: Personal story feed
 */

/**
 * @swagger
 * /feed:
 *   get:
 *     summary: Stories from followed authors (falls back to popular)
 *     tags: [Feed]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Feed } }
 */
router.get("/", authenticate, validate(paginationQuerySchema, "query"), feedController.list);

export default router;
