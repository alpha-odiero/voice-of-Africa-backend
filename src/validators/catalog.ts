import { z } from "zod";
import { uuidSchema } from "./common";

export const catalogIdentifierParamsSchema = z.object({
  identifier: z.string().trim().min(1, "Identifier is required").max(300),
});

/** Path params for GET /categories/:categorySlug/:subcategorySlug. */
export const categorySubcategoryParamsSchema = z.object({
  categorySlug: z.string().trim().min(1).max(100),
  subcategorySlug: z.string().trim().min(1).max(100),
});

/** A parent category referenced by id or slug; "" clears the value. */
const parentIdField = z
  .union([z.literal("").transform(() => null), z.string().trim().min(1).max(100).optional()])
  .optional();

/** An icon key from the frontend's icon map; "" clears the value. */
const iconField = z
  .union([z.literal("").transform(() => null), z.string().trim().max(64).optional()])
  .optional();

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  slug: z.string().trim().min(1).max(100).optional(),
  description: z
    .union([z.literal("").transform(() => null), z.string().trim().max(2000).optional()])
    .optional(),
  parentId: parentIdField,
  icon: iconField,
});

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    slug: z.string().trim().min(1).max(100).optional(),
    description: z
      .union([z.literal("").transform(() => null), z.string().trim().max(2000).optional()])
      .optional(),
    parentId: parentIdField,
    icon: iconField,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

export const createTagSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(50, "Name is too long"),
  slug: z.string().trim().min(1).max(60).optional(),
});

export const updateTagSchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    slug: z.string().trim().min(1).max(60).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

export const tagsQuerySchema = z.object({
  q: z.string().trim().min(1).max(50).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamsSchema = z.object({ id: uuidSchema });
