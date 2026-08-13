import { Router } from "express";
import { writerApplicationController } from "../../controllers/writer-application.controller";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import { createWriterApplicationSchema } from "../../validators/writerApplication";

/**
 * @swagger
 * tags:
 *   name: Writer Applications
 *   description: Apply to become a published author
 */
const router = Router();

/**
 * @swagger
 * /writer-applications:
 *   post:
 *     summary: Submit a writer application
 *     tags: [Writer Applications]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       '201': { description: Application submitted }
 */
router.post("/", authenticate, validate(createWriterApplicationSchema), writerApplicationController.create);

/**
 * @swagger
 * /writer-applications/me:
 *   get:
 *     summary: The caller's latest application
 *     tags: [Writer Applications]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       '200': { description: Application retrieved }
 */
router.get("/me", authenticate, writerApplicationController.me);

export default router;
