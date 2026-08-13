import { z } from "zod";
import type { StoryStatus } from "../../generated/prisma/enums";
import { uuidSchema } from "./common";

/** A story path param: UUID id or a slug. */
export const storyIdentifierSchema = z.object({
  id: z
    .union([uuidSchema, z.string().trim().min(1, "Identifier is required").max(300)])
    .transform((v) => (typeof v === "string" && v.includes("-") && /^[0-9a-f-]{36}$/i.test(v) ? v : v)),
});

export const storyIdParamsSchema = z.object({ id: uuidSchema });

const STATUS_ENUM = z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]);
const VISIBILITY_ENUM = z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]);

/** Every story status incl. the moderation lifecycle states. */
const STORY_STATUS_QUERY_ENUM = z.enum([
  "DRAFT",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
]);

/** A category/subcategory reference: the canonical seeded id (e.g. `cat-technology`)
 *  or a UUID created by an admin. */
const categoryRefSchema = z.string().trim().min(1).max(100);

export const createStorySchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(255, "Title is too long"),
    subtitle: z
      .union([z.literal("").transform(() => null), z.string().trim().max(500, "Subtitle is too long")])
      .optional(),
    content: z.string().min(1, "Content is required").max(100_000, "Story is too long"),
    excerpt: z
      .union([z.literal("").transform(() => null), z.string().trim().max(1000, "Excerpt is too long")])
      .optional(),
    coverMediaId: z
      .union([uuidSchema, z.literal("").transform(() => null)])
      .refine((v) => v !== null, {
        message: "A cover image is required to create a story",
        path: ["coverMediaId"],
      }),
    status: STATUS_ENUM.default("DRAFT"),
    visibility: VISIBILITY_ENUM.default("PUBLIC"),
    scheduledFor: z.union([z.coerce.date(), z.null()]).optional(),
    categoryId: z.union([z.literal("").transform(() => null), categoryRefSchema]).optional(),
    subcategoryId: z.union([z.literal("").transform(() => null), categoryRefSchema]).optional(),
    categoryIds: z.array(categoryRefSchema).max(20, "Too many categories").optional(),
    tagIds: z.array(uuidSchema).max(30, "Too many tags").optional(),
  })
  .refine((data) => data.status !== "SCHEDULED" || Boolean(data.scheduledFor), {
    message: "scheduledFor is required when status is SCHEDULED",
    path: ["scheduledFor"],
  });

// Writers may only edit the *content* of their own story through
// PATCH /stories/:id. The moderation lifecycle is driven exclusively by the
// dedicated endpoints: POST /stories/:id/submit, /publish, /unpublish and the
// admin approve/reject routes. `status`/`scheduledFor` are intentionally NOT
// accepted here so a writer can never bypass moderation by sending
// status=PUBLISHED.
export const updateStorySchema = z
  .object({
    title: z.string().trim().min(1).max(255).optional(),
    subtitle: z
      .union([z.literal("").transform(() => null), z.string().trim().max(500).optional()])
      .optional(),
    content: z.string().min(1).max(100_000).optional(),
    excerpt: z
      .union([z.literal("").transform(() => null), z.string().trim().max(1000).optional()])
      .optional(),
    coverMediaId: z.union([uuidSchema, z.literal("").transform(() => null)]).optional(),
    visibility: VISIBILITY_ENUM.optional(),
    categoryId: z.union([z.literal("").transform(() => null), categoryRefSchema]).optional(),
    subcategoryId: z.union([z.literal("").transform(() => null), categoryRefSchema]).optional(),
    categoryIds: z.array(categoryRefSchema).max(20).optional(),
    tagIds: z.array(uuidSchema).max(30).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

export const listStoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  subcategory: z.string().trim().max(100).optional(),
  tag: z.string().trim().max(100).optional(),
  author: z.string().trim().max(50).optional(),
  sortBy: z.enum(["newest", "oldest", "popular", "title"]).default("newest"),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const myStoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z
    .union([STORY_STATUS_QUERY_ENUM, z.string().transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean))])
    .optional()
    .transform((v) => {
      if (!v) return undefined;
      const list = Array.isArray(v) ? v : v.split(",").map((s) => s.trim()).filter(Boolean);
      return list.length > 0 ? (list as StoryStatus[]) : undefined;
    }),
});

export const moderateStorySchema = z.object({
  isHidden: z.boolean(),
});
