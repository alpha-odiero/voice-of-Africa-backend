import { Router } from "express";
import { authorController } from "../../controllers/author.controller";
import { optionalAuth } from "../../middleware/optionalAuth";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import { publicIdentifierParamsSchema } from "../../validators/user";
import { followTargetParamsSchema } from "../../validators/follow";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Authors
 *   description: Public author profiles and their stories
 */

/**
 * @swagger
 * /authors:
 *   get:
 *     summary: List authors (users with the AUTHOR role)
 *     tags: [Authors]
 *     responses: { '200': { description: Paginated authors } }
 */
router.get("/", validate(paginationQuerySchema, "query"), authorController.list);

/**
 * @swagger
 * /authors/{id}:
 *   get:
 *     summary: Public author profile (id or username)
 *     tags: [Authors]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses: { '200': { description: Profile } }
 */
router.get("/:id", validate(publicIdentifierParamsSchema, "params"), authorController.get);

/**
 * @swagger
 * /authors/{id}/stories:
 *   get:
 *     summary: An author's published stories
 *     tags: [Authors]
 *     responses: { '200': { description: Stories } }
 */
router.get(
  "/:id/stories",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  authorController.stories
);

/**
 * @swagger
 * /authors/{id}/followers:
 *   get:
 *     summary: An author's followers
 *     tags: [Authors]
 *     responses: { '200': { description: Followers } }
 */
router.get(
  "/:id/followers",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  authorController.followers
);

/**
 * @swagger
 * /authors/{id}/following:
 *   get:
 *     summary: Accounts an author follows
 *     tags: [Authors]
 *     responses: { '200': { description: Following } }
 */
router.get(
  "/:id/following",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  authorController.following
);

/**
 * @swagger
 * /authors/{id}/follow-stats:
 *   get:
 *     summary: Follow counts and viewer follow state
 *     tags: [Authors]
 *     responses: { '200': { description: Stats } }
 */
router.get(
  "/:id/follow-stats",
  optionalAuth,
  validate(followTargetParamsSchema, "params"),
  authorController.followStats
);

export default router;
