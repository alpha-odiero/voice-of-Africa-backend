import { Router } from "express";
import { cmsController } from "../../controllers/cms.controller";
import { validate } from "../../middleware/validate";
import { cmsPageParamsSchema } from "../../validators/cms";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: CMS
 *   description: Public CMS pages, navigation and site settings
 */

/**
 * @swagger
 * /cms/pages:
 *   get:
 *     summary: List published CMS pages
 *     tags: [CMS]
 *     responses: { '200': { description: Pages } }
 */
router.get("/pages", cmsController.listPages);

/**
 * @swagger
 * /cms/navigation:
 *   get:
 *     summary: Get the site navigation configuration
 *     tags: [CMS]
 *     responses: { '200': { description: Navigation } }
 */
router.get("/navigation", cmsController.getNavigation);

/**
 * @swagger
 * /cms/settings:
 *   get:
 *     summary: Get public site settings
 *     tags: [CMS]
 *     responses: { '200': { description: Settings } }
 */
router.get("/settings", cmsController.getSettings);

/**
 * @swagger
 * /cms/homepage:
 *   get:
 *     summary: Get the homepage layout configuration
 *     tags: [CMS]
 *     responses: { '200': { description: Homepage } }
 */
router.get("/homepage", cmsController.getHomepage);

/**
 * @swagger
 * /cms/pages/{slug}:
 *   get:
 *     summary: Get a published CMS page
 *     tags: [CMS]
 *     parameters:
 *       - { name: slug, in: path, required: true, schema: { type: string } }
 *     responses:
 *       - '200': { description: Page }
 *       - '404': { description: Page not found }
 */
router.get("/pages/:slug", validate(cmsPageParamsSchema, "params"), cmsController.getPage);

/**
 * @swagger
 * /pages/{slug}:
 *   get:
 *     summary: Get a published CMS page (legacy path)
 *     tags: [CMS]
 *     responses: { '200': { description: Page } }
 */
router.get("/:slug", validate(cmsPageParamsSchema, "params"), cmsController.getPage);

export default router;
