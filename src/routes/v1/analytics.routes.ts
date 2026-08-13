import { Router } from "express";
import { USER_ROLES } from "../../constants";
import { analyticsController } from "../../controllers/analytics.controller";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { userIdParamsSchema } from "../../validators/user";
import { analyticsQuerySchema, storyIdParamsSchema } from "../../validators/analytics";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Writer dashboard analytics
 */

/**
 * @swagger
 * /analytics/summary:
 *   get:
 *     summary: Analytics summary for the caller's stories
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Summary } }
 */
router.get(
  "/summary",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.summary
);

/**
 * @swagger
 * /analytics/views:
 *   get:
 *     summary: Views over time
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Views } }
 */
router.get(
  "/views",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.views
);

/**
 * @swagger
 * /analytics/engagement:
 *   get:
 *     summary: Engagement metrics
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Engagement } }
 */
router.get("/engagement", authenticate, analyticsController.engagement);

/**
 * @swagger
 * /analytics/followers:
 *   get:
 *     summary: Follower growth over time
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Followers } }
 */
router.get(
  "/followers",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.followers
);

/**
 * @swagger
 * /analytics/top-stories:
 *   get:
 *     summary: The caller's top stories
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Top stories } }
 */
router.get(
  "/top-stories",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.topStories
);

/**
 * @swagger
 * /analytics/stories/{id}:
 *   get:
 *     summary: Per-story analytics
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Story analytics } }
 */
router.get(
  "/stories/:id",
  authenticate,
  validate(storyIdParamsSchema, "params"),
  analyticsController.storyStats
);

/**
 * @swagger
 * /analytics/dashboard:
 *   get:
 *     summary: Combined writer dashboard (summary + series + top stories)
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Dashboard } }
 */
router.get(
  "/dashboard",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.dashboard
);

/**
 * @swagger
 * /analytics/authors/{id}:
 *   get:
 *     summary: Per-author analytics (MODERATOR/ADMIN)
 *     tags: [Analytics]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Author analytics } }
 */
router.get(
  "/authors/:id",
  authenticate,
  authorize(USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  validate(analyticsQuerySchema, "query"),
  analyticsController.authorStats
);

export default router;
