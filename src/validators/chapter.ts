import { z } from "zod";
import { uuidSchema } from "./common";

export const storyIdParamsSchema = z.object({ storyId: uuidSchema });

export const chapterIdParamsSchema = z.object({ id: uuidSchema });

export const createChapterSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(255, "Title is too long"),
  content: z.string().min(1, "Content is required").max(200_000, "Chapter is too long"),
});

export const updateChapterSchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    content: z.string().min(1).max(200_000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });
