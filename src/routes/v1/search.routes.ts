import { Router } from "express";
import { searchController } from "../../controllers/search.controller";
import { validate } from "../../middleware/validate";
import { tagsQuerySchema } from "../../validators/catalog";
import { authorSearchQuerySchema, searchQuerySchema } from "../../validators/search";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Story, author and tag search
 */

/**
 * @swagger
 * /search:
 *   get:
 *     summary: Search published stories by keyword, category, tag, or author
 *     tags: [Search]
 *     parameters:
 *       - { name: q, in: query, schema: { type: string } }
 *       - { name: category, in: query, schema: { type: string } }
 *       - { name: tag, in: query, schema: { type: string } }
 *       - { name: author, in: query, schema: { type: string } }
 *       - { name: page, in: query, schema: { type: integer, default: 1 } }
 *       - { name: limit, in: query, schema: { type: integer, default: 10 } }
 *     responses: { '200': { description: Results } }
 */
router.get("/", validate(searchQuerySchema, "query"), searchController.stories);

/**
 * @swagger
 * /search/stories:
 *   get:
 *     summary: Search published stories (same filters as /search)
 *     tags: [Search]
 *     responses: { '200': { description: Results } }
 */
router.get("/stories", validate(searchQuerySchema, "query"), searchController.stories);

/**
 * @swagger
 * /search/authors:
 *   get:
 *     summary: Search authors by username or display name
 *     tags: [Search]
 *     parameters:
 *       - { name: q, in: query, schema: { type: string } }
 *       - { name: page, in: query, schema: { type: integer, default: 1 } }
 *       - { name: limit, in: query, schema: { type: integer, default: 20 } }
 *     responses: { '200': { description: Authors } }
 */
router.get("/authors", validate(authorSearchQuerySchema, "query"), searchController.authors);

/**
 * @swagger
 * /search/tags:
 *   get:
 *     summary: Tag name autocomplete
 *     tags: [Search]
 *     parameters:
 *       - { name: q, in: query, schema: { type: string } }
 *       - { name: limit, in: query, schema: { type: integer, default: 20 } }
 *     responses: { '200': { description: Tags } }
 */
router.get("/tags", validate(tagsQuerySchema, "query"), searchController.tags);

export default router;
