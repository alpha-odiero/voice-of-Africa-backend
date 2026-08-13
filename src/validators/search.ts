import { z } from "zod";
import { paginationQuerySchema } from "./pagination";

export const searchQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(200).optional(),
  category: z.string().trim().max(100).optional(),
  tag: z.string().trim().max(100).optional(),
  author: z.string().trim().max(100).optional(),
});

/** GET /search/authors — keyword over usernames/display names + pagination. */
export const authorSearchQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().min(1, "A search term is required").max(100).optional(),
});
