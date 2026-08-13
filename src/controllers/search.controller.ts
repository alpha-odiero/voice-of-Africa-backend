import type { Request, Response } from "express";
import { catalogService } from "../services/catalog.service";
import { searchService } from "../services/search.service";
import { storyService } from "../services/story.service";
import { userService } from "../services/user.service";
import { sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

/** Search endpoint (falls back to DB LIKE queries when Meilisearch is off). */
export const searchController = {
  /** GET /search?q=&page=&limit=&type=stories */
  stories: asyncHandler(async (req: Request, res: Response) => {
    const { q, page, limit, category, subcategory, tag, author } = req.validatedQuery as {
      q?: string;
      page: number;
      limit: number;
      category?: string;
      subcategory?: string;
      tag?: string;
      author?: string;
    };
    const query = (q ?? "").trim();

    if (!query && !category && !subcategory && !tag && !author) {
      const result = await storyService.listLatest(page, limit);
      sendSuccess(res, "Search results", result);
      return;
    }

    const meili = await searchService.searchStories(query, {
      page,
      limit,
      filters: Object.fromEntries(
        Object.entries({ authorUsername: author, category, subcategory, tag }).filter(
          ([, value]) => !!value
        )
      ) as Record<string, string>,
    });
    if (meili) {
      const ids = meili.hits.map((h) => h.id as string);
      const result = await storyService.listByIds(ids, page, limit, meili.total);
      sendSuccess(res, "Search results", result);
      return;
    }

    const result = await storyService.listPublished({
      page,
      limit,
      search: query,
      category,
      subcategory,
      tag,
      author,
    } as never);
    sendSuccess(res, "Search results", result);
  }),

  /** GET /search/authors — search across author usernames / display names. */
  authors: asyncHandler(async (req: Request, res: Response) => {
    const { q, page, limit } = req.validatedQuery as { q?: string; page: number; limit: number };
    const result = await userService.searchAuthors((q ?? "").trim(), page, limit);
    sendSuccess(res, "Author search results", result);
  }),

  /** GET /search/tags — tag name autocomplete. */
  tags: asyncHandler(async (req: Request, res: Response) => {
    const { q, limit } = req.validatedQuery as { q?: string; limit: number };
    const items = await catalogService.searchTags(q ?? "", limit);
    sendSuccess(res, "Tag search results", { items });
  }),
};
