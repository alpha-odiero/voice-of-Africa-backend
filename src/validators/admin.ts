import { z } from "zod";

export const STORY_STATUSES = [
  "DRAFT",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
] as const;

export const adminStoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(STORY_STATUSES).optional(),
  search: z.string().trim().max(100).optional(),
  featured: z.enum(["true", "false"]).optional(),
});

export const featuredToggleSchema = z.object({
  featured: z.boolean(),
});

export const moderationQueueQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
