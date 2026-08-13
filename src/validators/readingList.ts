import { z } from "zod";
import { uuidSchema } from "./common";

export const storyIdParamsSchema = z.object({ storyId: uuidSchema });

export const listIdParamsSchema = z.object({ id: uuidSchema });

/** Combined params for /lists/:id/stories/:storyId (single-parse to avoid key stripping). */
export const listStoryParamsSchema = z.object({
  id: uuidSchema,
  storyId: uuidSchema,
});

export const createReadingListSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(160, "Name is too long"),
  description: z
    .union([z.literal("").transform(() => null), z.string().trim().max(2000).optional()])
    .optional(),
  isPublic: z.boolean().default(false),
});

export const updateReadingListSchema = z
  .object({
    name: z.string().trim().min(1).max(160).optional(),
    description: z
      .union([z.literal("").transform(() => null), z.string().trim().max(2000).optional()])
      .optional(),
    isPublic: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

/** POST /library/progress body — storyId + progress 0-100. */
export const progressBodySchema = z.object({
  storyId: uuidSchema,
  progress: z.coerce.number().min(0).max(100),
});
