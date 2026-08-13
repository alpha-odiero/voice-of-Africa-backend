import { Router } from "express";
import { followController } from "../../controllers/follow.controller";
import { authenticate } from "../../middleware/authenticate";
import { optionalAuth } from "../../middleware/optionalAuth";
import { followLimiter } from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import { followTargetParamsSchema } from "../../validators/follow";
import { paginationQuerySchema } from "../../validators/pagination";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Follows
 *   description: Follow/unfollow and follow lists
 */

/**
 * @swagger
 * /users/{id}/followers:
 *   get:
 *     summary: A user's followers (id or username)
 *     tags: [Follows]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses: { '200': { description: Followers } }
 */
router.get(
  "/users/:id/followers",
  validate(followTargetParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  followController.followers
);

/**
 * @swagger
 * /users/{id}/following:
 *   get:
 *     summary: Users a user follows
 *     tags: [Follows]
 *     responses: { '200': { description: Following } }
 */
router.get(
  "/users/:id/following",
  validate(followTargetParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  followController.following
);

/**
 * @swagger
 * /users/{id}/follow:
 *   get:
 *     summary: Whether the caller follows this user
 *     tags: [Follows]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Follow status } }
 *   post:
 *     summary: Follow a user
 *     tags: [Follows]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Followed } }
 *   delete:
 *     summary: Unfollow a user
 *     tags: [Follows]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Unfollowed } }
 */
router.get(
  "/users/:id/follow",
  authenticate,
  validate(followTargetParamsSchema, "params"),
  followController.status
);
router.post(
  "/users/:id/follow",
  authenticate,
  followLimiter,
  validate(followTargetParamsSchema, "params"),
  followController.follow
);
router.delete(
  "/users/:id/follow",
  authenticate,
  followLimiter,
  validate(followTargetParamsSchema, "params"),
  followController.unfollow
);

/**
 * @swagger
 * /users/{id}/follow-stats:
 *   get:
 *     summary: Follow counts and viewer follow state
 *     tags: [Follows]
 *     responses: { '200': { description: Stats } }
 */
router.get(
  "/users/:id/follow-stats",
  optionalAuth,
  validate(followTargetParamsSchema, "params"),
  followController.stats
);

export default router;
