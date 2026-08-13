import { Router } from "express";
import { USER_ROLES } from "../../constants";
import { adminController } from "../../controllers/admin.controller";
import { writerApplicationController } from "../../controllers/writer-application.controller";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { emailActionLimiter } from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import { adminStoriesQuerySchema, featuredToggleSchema, moderationQueueQuerySchema } from "../../validators/admin";
import { cmsSettingBodySchema, updateCmsPageSchema } from "../../validators/cms";
import { cmsPageParamsSchema } from "../../validators/cms";
import { userIdParamsSchema, listUsersQuerySchema } from "../../validators/user";
import { reportIdParamsSchema, reviewReportSchema } from "../../validators/report";
import {
  listWriterApplicationsQuerySchema,
  reviewWriterApplicationSchema,
  writerApplicationDecisionSchema,
  writerApplicationIdParamsSchema,
} from "../../validators/writerApplication";

const router = Router();
const staffOnly = authorize(USER_ROLES.ADMIN, USER_ROLES.MODERATOR);

// Admin management of writer applications (canonical + alias paths).
const writerRequestRouter = Router();
writerRequestRouter.use(authenticate, staffOnly, emailActionLimiter);
writerRequestRouter.get("/", validate(listWriterApplicationsQuerySchema, "query"), writerApplicationController.list);
writerRequestRouter.patch(
  "/:id",
  validate(writerApplicationIdParamsSchema, "params"),
  validate(reviewWriterApplicationSchema),
  writerApplicationController.review
);
writerRequestRouter.post(
  "/:id/approve",
  validate(writerApplicationIdParamsSchema, "params"),
  validate(writerApplicationDecisionSchema),
  writerApplicationController.approve
);
writerRequestRouter.post(
  "/:id/reject",
  validate(writerApplicationIdParamsSchema, "params"),
  validate(writerApplicationDecisionSchema),
  writerApplicationController.reject
);

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Moderation and platform administration
 */

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Admin dashboard overview (ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Dashboard } }
 */
router.get("/dashboard", authenticate, authorize(USER_ROLES.ADMIN), adminController.dashboard);

/**
 * @swagger
 * /admin/analytics/platform:
 *   get:
 *     summary: Platform-wide analytics (ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Analytics } }
 */
router.get(
  "/analytics/platform",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminController.platformAnalytics
);

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: List users (ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Users } }
 */
router.get(
  "/users",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(listUsersQuerySchema, "query"),
  adminController.listUsers
);

/**
 * @swagger
 * /admin/users/{id}:
 *   get:
 *     summary: Get a user (ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: User } }
 */
router.get(
  "/users/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  adminController.getUser
);

/**
 * @swagger
 * /admin/reports:
 *   get:
 *     summary: List reports (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Reports } }
 */
router.get(
  "/reports",
  authenticate,
  staffOnly,
  adminController.listReports
);

/**
 * @swagger
 * /admin/reports/{id}:
 *   patch:
 *     summary: Review a report (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [OPEN, REVIEWED, DISMISSED] }
 *     responses: { '200': { description: Reviewed } }
 */
router.patch(
  "/reports/:id",
  authenticate,
  staffOnly,
  validate(reportIdParamsSchema, "params"),
  validate(reviewReportSchema),
  adminController.reviewReport
);

/**
 * @swagger
 * /admin/stories:
 *   get:
 *     summary: List all stories incl. drafts (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Stories } }
 */
router.get(
  "/stories",
  authenticate,
  staffOnly,
  validate(adminStoriesQuerySchema, "query"),
  adminController.listStories
);

/**
 * @swagger
 * /admin/stories/{id}/featured:
 *   patch:
 *     summary: Toggle a story's featured flag (ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 */
router.patch(
  "/stories/:id/featured",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  validate(featuredToggleSchema),
  adminController.setFeatured
);

/**
 * @swagger
 * /admin/stories/{id}/moderation:
 *   get:
 *     summary: Moderation history of a story (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: History } }
 */
router.get(
  "/stories/:id/moderation",
  authenticate,
  staffOnly,
  validate(userIdParamsSchema, "params"),
  adminController.storyModerationHistory
);

/**
 * @swagger
 * /admin/digests/run:
 *   post:
 *     summary: Trigger a digest run (ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type: { type: string, enum: [daily, weekly] }
 *     responses: { '200': { description: Digest run } }
 */
router.post(
  "/digests/run",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminController.runDigest
);

/**
 * @swagger
 * /admin/digests/logs:
 *   get:
 *     summary: Recent digest runs (ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Digest logs } }
 */
router.get(
  "/digests/logs",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(moderationQueueQuerySchema, "query"),
  adminController.listDigestLogs
);

/**
 * @swagger
 * /admin/categories:
 *   get:
 *     summary: List categories (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Categories } }
 */
router.get("/categories", authenticate, staffOnly, adminController.listCategories);

/**
 * @swagger
 * /admin/tags:
 *   get:
 *     summary: List tags (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Tags } }
 */
router.get("/tags", authenticate, staffOnly, adminController.listTags);

/**
 * @swagger
 * /admin/pages:
 *   get:
 *     summary: List CMS pages (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Pages } }
 */
router.get("/pages", authenticate, staffOnly, adminController.listPages);

/**
 * @swagger
 * /admin/pages/{slug}:
 *   get:
 *     summary: Get a CMS page (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Page } }
 *   patch:
 *     summary: Update a CMS page (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 */
router.get(
  "/pages/:slug",
  authenticate,
  staffOnly,
  validate(cmsPageParamsSchema, "params"),
  adminController.getPage
);
router.patch(
  "/pages/:slug",
  authenticate,
  staffOnly,
  validate(cmsPageParamsSchema, "params"),
  validate(updateCmsPageSchema),
  adminController.updatePage
);

/**
 * @swagger
 * /admin/settings:
 *   get:
 *     summary: Get CMS settings (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Settings } }
 *   patch:
 *     summary: Set a CMS setting (MODERATOR/ADMIN)
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 */
router.get("/settings", authenticate, staffOnly, adminController.getSettings);
router.patch(
  "/settings",
  authenticate,
  staffOnly,
  validate(cmsSettingBodySchema),
  adminController.setSetting
);

router.use("/writer-requests", writerRequestRouter);
router.use("/writer-applications", writerRequestRouter);

export default router;
