import { Router } from "express";
import { userController } from "../../controllers/user.controller";
import { storyController } from "../../controllers/story.controller";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { imageUpload } from "../../middleware/upload";
import { uploadLimiter } from "../../middleware/rateLimiter";
import { USER_ROLES } from "../../constants";
import { passwordUpdateSchema } from "../../validators/auth";
import {
  adminUpdateUserSchema,
  listUsersQuerySchema,
  publicIdentifierParamsSchema,
  updateMeSchema,
  userIdParamsSchema,
} from "../../validators/user";
import { paginationQuerySchema } from "../../validators/pagination";
import { myStoriesQuerySchema } from "../../validators/story";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User profiles and administration
 */

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get the authenticated user's own profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Current user }
 *       '401': { description: Authentication required }
 */
router.get("/me", authenticate, userController.me);

/**
 * @swagger
 * /users/me/stories:
 *   get:
 *     summary: The caller's own stories (any status)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200': { description: Paginated stories }
 */
router.get(
  "/me/stories",
  authenticate,
  validate(myStoriesQuerySchema, "query"),
  storyController.mine
);

/**
 * @swagger
 * /users/me:
 *   patch:
 *     summary: Update the authenticated user's own profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string, example: jane_doe }
 *               displayName: { type: string, example: Jane Doe }
 *               bio: { type: string, example: Aspiring author }
 *               websiteUrl: { type: string, example: https://jane.dev }
 *               location: { type: string, example: Nairobi, KE }
 *               avatarMediaId: { type: string, format: uuid }
 *     responses:
 *       '200': { description: Profile updated }
 *       '400': { description: Validation failed }
 *       '409': { description: Username already taken }
 */
router.patch("/me", authenticate, validate(updateMeSchema), userController.updateMe);

/**
 * @swagger
 * /users/me/password:
 *   patch:
 *     summary: Change the authenticated user's own password
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword, confirmPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               newPassword: { type: string, minLength: 8 }
 *               confirmPassword: { type: string }
 *     responses:
 *       '200': { description: Password changed (other sessions revoked) }
 *       '400': { description: Current password incorrect or validation failed }
 */
router.patch(
  "/me/password",
  authenticate,
  validate(passwordUpdateSchema),
  userController.updatePasswordMe
);

/**
 * @swagger
 * /users/me/profile-image:
 *   post:
 *     summary: Upload the authenticated user's profile image (replaces the avatar)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image: { type: string, format: binary }
 *     responses:
 *       '200': { description: Profile image updated }
 *       '400': { description: Invalid image }
 */
router.post(
  "/me/profile-image",
  authenticate,
  uploadLimiter,
  imageUpload.single("image"),
  userController.updateProfileImage
);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List users (ADMIN only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema: { type: integer, minimum: 1 }
 *         default: 1
 *       - name: limit
 *         in: query
 *         schema: { type: integer, minimum: 1, maximum: 100 }
 *         default: 20
 *       - name: search
 *         in: query
 *         schema: { type: string }
 *       - name: role
 *         in: query
 *         schema: { type: string, enum: [USER, AUTHOR, MODERATOR, ADMIN] }
 *       - name: sortBy
 *         in: query
 *         schema: { type: string, enum: [createdAt, lastLoginAt, email] }
 *         default: createdAt
 *       - name: sortOrder
 *         in: query
 *         schema: { type: string, enum: [asc, desc] }
 *         default: desc
 *     responses:
 *       '200': { description: Paginated user list }
 *       '403': { description: Forbidden }
 */
router.get(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(listUsersQuerySchema, "query"),
  userController.list
);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get a public profile by user id or username
 *     tags: [Users]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       '200': { description: Public profile (email intentionally omitted) }
 *       '404': { description: User not found }
 */
router.get("/:id", validate(publicIdentifierParamsSchema, "params"), userController.publicProfile);

/**
 * @swagger
 * /users/{id}/stories:
 *   get:
 *     summary: Published stories by a user id or username
 *     tags: [Users]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string }
 *       - name: page
 *         in: query
 *         schema: { type: integer, minimum: 1 }
 *         default: 1
 *       - name: limit
 *         in: query
 *         schema: { type: integer, minimum: 1, maximum: 50 }
 *         default: 20
 *     responses:
 *       '200': { description: Paginated stories }
 */
router.get(
  "/:id/stories",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  userController.stories
);

/**
 * @swagger
 * /users/{id}:
 *   patch:
 *     summary: Update a user's roles/status (ADMIN only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isActive: { type: boolean }
 *               isEmailVerified: { type: boolean }
 *               roles:
 *                 type: array
 *                 items: { type: string, enum: [USER, AUTHOR, MODERATOR, ADMIN] }
 *     responses:
 *       '200': { description: User updated }
 *       '400': { description: Self-modification or last-admin removed }
 *       '404': { description: User not found }
 */
router.patch(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  validate(adminUpdateUserSchema),
  userController.update
);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Soft-delete a user and revoke all sessions (ADMIN only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       '204': { description: User deleted }
 *       '400': { description: Cannot delete self or last admin }
 *       '404': { description: User not found }
 */
router.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  userController.remove
);

export default router;
