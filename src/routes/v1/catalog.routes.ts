import { Router } from "express";
import { USER_ROLES } from "../../constants";
import { catalogController } from "../../controllers/catalog.controller";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { validate } from "../../middleware/validate";
import { paginationQuerySchema } from "../../validators/pagination";
import {
  catalogIdentifierParamsSchema,
  categorySubcategoryParamsSchema,
  createCategorySchema,
  createTagSchema,
  idParamsSchema,
  tagsQuerySchema,
  updateCategorySchema,
  updateTagSchema,
} from "../../validators/catalog";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Catalog
 *   description: Categories and tags (browse + admin CRUD)
 */

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: All categories with story counts
 *     tags: [Catalog]
 *     responses: { '200': { description: Categories } }
 *   post:
 *     summary: Create a category (ADMIN)
 *     tags: [Catalog]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: Created } }
 */
router.get("/categories", catalogController.listCategories);
router.post(
  "/categories",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(createCategorySchema),
  catalogController.createCategory
);

/**
 * @swagger
 * /categories/{categorySlug}/{subcategorySlug}:
 *   get:
 *     summary: A subcategory and its published stories
 *     tags: [Catalog]
 *     responses: { '200': { description: Subcategory + stories } }
 */
router.get(
  "/categories/:categorySlug/:subcategorySlug",
  validate(categorySubcategoryParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  catalogController.subcategoryStories
);

/**
 * @swagger
 * /categories/{identifier}:
 *   get:
 *     summary: A category and its published stories (slug or id)
 *     tags: [Catalog]
 *     responses: { '200': { description: Category + stories } }
 *   patch:
 *     summary: Update a category (ADMIN)
 *     tags: [Catalog]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 *   delete:
 *     summary: Delete a category (ADMIN)
 *     tags: [Catalog]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.get(
  "/categories/:identifier",
  validate(catalogIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  catalogController.categoryStories
);
router.patch(
  "/categories/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  validate(updateCategorySchema),
  catalogController.updateCategory
);
router.delete(
  "/categories/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  catalogController.removeCategory
);

/**
 * @swagger
 * /tags:
 *   get:
 *     summary: All tags with story counts
 *     tags: [Catalog]
 *     responses: { '200': { description: Tags } }
 *   post:
 *     summary: Create a tag (ADMIN)
 *     tags: [Catalog]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '201': { description: Created } }
 */
router.get("/tags", validate(tagsQuerySchema, "query"), catalogController.listTags);
router.post(
  "/tags",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(createTagSchema),
  catalogController.createTag
);

/**
 * @swagger
 * /tags/search:
 *   get:
 *     summary: Tag name autocomplete
 *     tags: [Catalog]
 *     responses: { '200': { description: Tags } }
 */
router.get("/tags/search", validate(tagsQuerySchema, "query"), catalogController.searchTags);

/**
 * @swagger
 * /tags/{identifier}:
 *   get:
 *     summary: A tag and its published stories (slug or id)
 *     tags: [Catalog]
 *     responses: { '200': { description: Tag + stories } }
 *   patch:
 *     summary: Update a tag (ADMIN)
 *     tags: [Catalog]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '200': { description: Updated } }
 *   delete:
 *     summary: Delete a tag (ADMIN)
 *     tags: [Catalog]
 *     security: [{ bearerAuth: [] }]
 *     responses: { '204': { description: Deleted } }
 */
router.get(
  "/tags/:identifier",
  validate(catalogIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  catalogController.tagStories
);
router.patch(
  "/tags/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  validate(updateTagSchema),
  catalogController.updateTag
);
router.delete(
  "/tags/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  catalogController.removeTag
);

export default router;
