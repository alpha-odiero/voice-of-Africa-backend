import { z } from "zod";
import { uuidSchema } from "./common";

/** Shared pagination query (page + limit) used by list endpoints. */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const commentIdParamsSchema = z.object({ id: uuidSchema });

export const storyIdParamsSchema = z.object({ storyId: uuidSchema });

export const createCommentSchema = z
  .object({
    content: z.string().trim().min(1, "Comment is required").max(5000, "Comment is too long"),
    parentId: z.union([uuidSchema, z.literal("").transform(() => null), z.null()]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

export const updateCommentSchema = z.object({
  content: z.string().trim().min(1, "Comment is required").max(5000, "Comment is too long"),
});

export const reportSchema = z.object({
  reason: z.enum(["SPAM", "HARASSMENT", "HATE_SPEECH", "PLAGIARISM", "NSFW", "OTHER"], {
    error: "Please provide a valid report reason",
  }),
  description: z.string().trim().max(2000).optional(),
});
