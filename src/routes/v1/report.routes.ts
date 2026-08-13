import { Router } from "express";
import { USER_ROLES } from "../../constants";
import { reportController } from "../../controllers/report.controller";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { createReportSchema, listReportsQuerySchema } from "../../validators/report";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Content reports
 */

/**
 * @swagger
 * /reports:
 *   post:
 *     summary: Report a story or comment (generic)
 *     tags: [Reports]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               storyId: { type: string, format: uuid }
 *               commentId: { type: string, format: uuid }
 *               reason:
 *                 type: string
 *                 enum: [SPAM, HARASSMENT, HATE_SPEECH, PLAGIARISM, NSFW, OTHER]
 *               description: { type: string }
 *     responses:
 *       - '201': { description: Report submitted }
 *       - '409': { description: Already reported }
 *   get:
 *     summary: List reports (MODERATOR/ADMIN)
 *     tags: [Reports]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Reports } }
 */
router.post("/", authenticate, validate(createReportSchema), reportController.create);
router.get(
  "/",
  authenticate,
  authorize(USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(listReportsQuerySchema, "query"),
  reportController.list
);

export default router;
