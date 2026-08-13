import { Router } from "express";
import { uploadController } from "../../controllers/upload.controller";
import { authenticate } from "../../middleware/authenticate";
import { uploadLimiter } from "../../middleware/rateLimiter";
import { imageUpload } from "../../middleware/upload";
import { validate } from "../../middleware/validate";
import { mediaIdParamsSchema } from "../../validators/media";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Uploads
 *   description: Media uploads
 */

/**
 * @swagger
 * /uploads:
 *   post:
 *     summary: Upload an image (generic)
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image: { type: string, format: binary }
 *     responses: { '200': { description: Uploaded } }
 */
router.post("/", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);

/**
 * @swagger
 * /uploads/image:
 *   post:
 *     summary: Upload a generic image
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image: { type: string, format: binary }
 *     responses: { '200': { description: Uploaded } }
 */
router.post("/image", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);

/**
 * @swagger
 * /uploads/avatar:
 *   post:
 *     summary: Upload an avatar image
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image: { type: string, format: binary }
 *     responses: { '200': { description: Uploaded } }
 */
router.post("/avatar", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);

/**
 * @swagger
 * /uploads/cover:
 *   post:
 *     summary: Upload a story cover image
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image: { type: string, format: binary }
 *     responses: { '200': { description: Uploaded } }
 */
router.post("/cover", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);

/**
 * @swagger
 * /uploads/{id}:
 *   delete:
 *     summary: Soft-delete an uploaded image (owner or admin)
 *     tags: [Uploads]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { name: id, in: path, required: true, schema: { type: string, format: uuid } }
 *     responses:
 *       - '200': { description: Deleted }
 *       - '404': { description: Media not found }
 */
router.delete(
  "/:id",
  authenticate,
  validate(mediaIdParamsSchema, "params"),
  uploadController.remove
);

export default router;
