import { z } from "zod";
import { uuidSchema } from "./common";

export const reportIdParamsSchema = z.object({ id: uuidSchema });

export const reportReasonsSchema = z.enum([
  "SPAM",
  "HARASSMENT",
  "HATE_SPEECH",
  "PLAGIARISM",
  "NSFW",
  "OTHER",
]);

/** Generic report body: exactly one of storyId or commentId is required. */
export const createReportSchema = z
  .object({
    storyId: uuidSchema.optional(),
    commentId: uuidSchema.optional(),
    reason: reportReasonsSchema,
    description: z.string().trim().min(1).max(2000).optional(),
  })
  .refine((data) => (data.storyId != null) !== (data.commentId != null), {
    message: "Provide exactly one of storyId or commentId",
    path: ["_"],
  });

export const reviewReportSchema = z.object({
  status: z.enum(["OPEN", "REVIEWED", "DISMISSED"]),
});

export const listReportsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["OPEN", "REVIEWED", "DISMISSED"]).optional(),
  storyId: uuidSchema.optional(),
});

export const reportStoryParamsSchema = z.object({ storyId: uuidSchema });

export const reportCommentParamsSchema = z.object({ id: uuidSchema });

export const commentIdParamsSchema = z.object({ id: uuidSchema });
