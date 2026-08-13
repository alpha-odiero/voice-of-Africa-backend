import { Router } from "express";
import { USER_ROLES } from "../../constants";
import { storyController } from "../../controllers/story.controller";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { optionalAuth } from "../../middleware/optionalAuth";
import { storyPublishLimiter } from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import { reportSchema } from "../../validators/comment";
import {
  createStorySchema,
  listStoriesQuerySchema,
  moderateStorySchema,
  myStoriesQuerySchema,
  storyIdentifierSchema,
  updateStorySchema,
} from "../../validators/story";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Stories
 *   description: Story browsing, authoring and reactions
 */

/**
 * @swagger
 * /stories:
 *   get:
 *     summary: List published stories (search + filters)
 *     tags: [Stories]
 *     responses:
 *       '200': { description: Paginated stories }
 *   post:
 *     summary: Create a story
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       '201': { description: Story created }
 */
router.get("/", validate(listStoriesQuerySchema, "query"), storyController.list);
router.post(
  "/",
  authenticate,
  storyPublishLimiter,
  authorize(USER_ROLES.AUTHOR, USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(createStorySchema),
  storyController.create
);

/**
 * @swagger
 * /stories/trending:
 *   get:
 *     summary: Trending published stories
 *     tags: [Stories]
 *     responses: { '200': { description: Stories } }
 */
router.get("/trending", validate(paginationQuerySchema, "query"), storyController.trending);

/**
 * @swagger
 * /stories/latest:
 *   get:
 *     summary: Newest published stories
 *     tags: [Stories]
 *     responses: { '200': { description: Stories } }
 */
router.get("/latest", validate(paginationQuerySchema, "query"), storyController.latest);

/**
 * @swagger
 * /stories/featured:
 *   get:
 *     summary: Curated featured stories
 *     tags: [Stories]
 *     responses: { '200': { description: Stories } }
 */
router.get("/featured", validate(paginationQuerySchema, "query"), storyController.featured);

/**
 * @swagger
 * /stories/recommended:
 *   get:
 *     summary: Recommended stories (personalised when authenticated)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Stories } }
 */
router.get("/recommended", optionalAuth, validate(paginationQuerySchema, "query"), storyController.recommended);

/**
 * @swagger
 * /stories/mine:
 *   get:
 *     summary: The caller's own stories (all statuses)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Stories } }
 */
router.get("/mine", authenticate, validate(myStoriesQuerySchema, "query"), storyController.mine);

/**
 * @swagger
 * /stories/{id}:
 *   get:
 *     summary: Get a story by id or slug
 *     tags: [Stories]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       '200': { description: Story detail }
 *       '404': { description: Not found }
 */
router.get(
  "/:id",
  optionalAuth,
  validate(storyIdentifierSchema, "params"),
  storyController.get
);

/**
 * @swagger
 * /stories/{id}:
 *   patch:
 *     summary: Update a story (author or moderator)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       '200': { description: Story updated }
 *   delete:
 *     summary: Soft-delete a story
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.patch(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  validate(updateStorySchema),
  storyController.update
);
router.delete(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.remove
);

/**
 * @swagger
 * /stories/{id}/publish:
 *   post:
 *     summary: Publish (or schedule) a story
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Story published } }
 */
router.post(
  "/:id/publish",
  authenticate,
  storyPublishLimiter,
  validate(storyIdentifierSchema, "params"),
  storyController.publish
);

/**
 * @swagger
 * /stories/{id}/submit:
 *   post:
 *     summary: Publish a story instantly (author) — no moderation review
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Story published } }
 */
router.post(
  "/:id/submit",
  authenticate,
  storyPublishLimiter,
  validate(storyIdentifierSchema, "params"),
  storyController.submitForReview
);

/**
 * @swagger
 * /stories/{id}/unpublish:
 *   post:
 *     summary: Unpublish a story (back to DRAFT)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Story unpublished } }
 */
router.post(
  "/:id/unpublish",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unpublish
);

/**
 * @swagger
 * /stories/{id}/report:
 *   post:
 *     summary: Report a story
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: Reported } }
 */
router.post(
  "/:id/report",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  validate(reportSchema),
  storyController.report
);

/**
 * @swagger
 * /stories/{id}/like:
 *   post:
 *     summary: Like a story (idempotent)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Liked } }
 *   delete:
 *     summary: Unlike a story (idempotent)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Unliked } }
 */
router.post(
  "/:id/like",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.like
);
router.delete(
  "/:id/like",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unlike
);

/**
 * @swagger
 * /stories/{id}/likes:
 *   get:
 *     summary: Users who liked a story
 *     tags: [Stories]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses: { '200': { description: Likers } }
 */
router.get(
  "/:id/likes",
  validate(storyIdentifierSchema, "params"),
  validate(paginationQuerySchema, "query"),
  storyController.likes
);

/**
 * @swagger
 * /stories/{id}/bookmark:
 *   post:
 *     summary: Bookmark a story (idempotent)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Bookmarked } }
 *   delete:
 *     summary: Remove a bookmark (idempotent)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Unbookmarked } }
 */
router.post(
  "/:id/bookmark",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.bookmark
);
router.delete(
  "/:id/bookmark",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unbookmark
);

/**
 * @swagger
 * /stories/{id}/recommended:
 *   get:
 *     summary: Recommended stories related to a story
 *     tags: [Stories]
 *     responses: { '200': { description: Stories } }
 */
router.get(
  "/:id/recommended",
  validate(storyIdentifierSchema, "params"),
  validate(paginationQuerySchema, "query"),
  storyController.recommendedForStory
);

/**
 * @swagger
 * /stories/{id}/hide:
 *   post:
 *     summary: Hide or un-hide a story (MODERATOR/ADMIN)
 *     tags: [Stories]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isHidden]
 *             properties:
 *               isHidden: { type: boolean }
 *     responses: { '200': { description: Moderation updated } }
 */
router.post(
  "/:id/hide",
  authenticate,
  authorize(USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(storyIdentifierSchema, "params"),
  validate(moderateStorySchema),
  storyController.moderate
);

export default router;
