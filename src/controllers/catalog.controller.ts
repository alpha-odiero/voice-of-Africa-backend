import type { Request, Response } from "express";
import { catalogService } from "../services/catalog.service";
import { sendCreated, sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function params(req: Request) {
  return req.params as { identifier: string; id: string };
}

/** Thin HTTP layer for categories, tags and browsing. */
export const catalogController = {
  /** GET /categories — all categories with story counts. */
  listCategories: asyncHandler(async (_req: Request, res: Response) => {
    const items = await catalogService.listCategories();
    sendSuccess(res, "Categories retrieved", { items });
  }),

  /** GET /categories/:identifier — category + its published stories. */
  categoryStories: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await catalogService.categoryStories(params(req).identifier, page, limit);
    sendSuccess(res, "Category stories", result);
  }),

  /** GET /categories/:categorySlug/:subcategorySlug — subcategory + its published stories. */
  subcategoryStories: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const { categorySlug, subcategorySlug } = req.params as { categorySlug: string; subcategorySlug: string };
    const result = await catalogService.subcategoryStories(categorySlug, subcategorySlug, page, limit);
    sendSuccess(res, "Subcategory stories", result);
  }),

  /** POST /categories (ADMIN) */
  createCategory: asyncHandler(async (req: Request, res: Response) => {
    const category = await catalogService.createCategory(req.body);
    sendCreated(res, "Category created", { category });
  }),

  /** PATCH /categories/:id (ADMIN) */
  updateCategory: asyncHandler(async (req: Request, res: Response) => {
    const category = await catalogService.updateCategory(params(req).id, req.body);
    sendSuccess(res, "Category updated", { category });
  }),

  /** DELETE /categories/:id (ADMIN) */
  removeCategory: asyncHandler(async (req: Request, res: Response) => {
    await catalogService.removeCategory(params(req).id);
    sendNoContent(res);
  }),

  /** GET /tags — all tags with story counts. */
  listTags: asyncHandler(async (req: Request, res: Response) => {
    const limit = (req.validatedQuery as { limit?: number }).limit ?? 50;
    const items = await catalogService.listTags(limit);
    sendSuccess(res, "Tags retrieved", { items });
  }),

  /** GET /tags/search — tag name autocomplete. */
  searchTags: asyncHandler(async (req: Request, res: Response) => {
    const { q, limit } = req.validatedQuery as { q?: string; limit: number };
    const items = await catalogService.searchTags(q ?? "", limit);
    sendSuccess(res, "Tags found", { items });
  }),

  /** GET /tags/:identifier — tag + its published stories. */
  tagStories: asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = req.validatedQuery as { page: number; limit: number };
    const result = await catalogService.tagStories(params(req).identifier, page, limit);
    sendSuccess(res, "Tag stories", result);
  }),

  /** POST /tags (ADMIN) */
  createTag: asyncHandler(async (req: Request, res: Response) => {
    const tag = await catalogService.createTag(req.body);
    sendCreated(res, "Tag created", { tag });
  }),

  /** PATCH /tags/:id (ADMIN) */
  updateTag: asyncHandler(async (req: Request, res: Response) => {
    const tag = await catalogService.updateTag(params(req).id, req.body);
    sendSuccess(res, "Tag updated", { tag });
  }),

  /** DELETE /tags/:id (ADMIN) */
  removeTag: asyncHandler(async (req: Request, res: Response) => {
    await catalogService.removeTag(params(req).id);
    sendNoContent(res);
  }),
};
