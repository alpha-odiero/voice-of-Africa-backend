/**
 * Search integration.
 *
 * - When `MEILISEARCH_HOST` is configured, stories are indexed on
 *   publish/update and full-text search is delegated to Meilisearch.
 * - Otherwise all operations no-op (story services fall back to database
 *   `LIKE` queries), so search never blocks the application.
 *
 * Every public method is defensive: a Meilisearch outage is logged but never
 * propagates to the caller.
 *
 * The `meilisearch` package is ESM-only, so it is loaded lazily via a dynamic
 * import. When `MEILISEARCH_HOST` is unset the module is never imported at
 * all (this also keeps the CommonJS Jest test runner happy).
 */
import { env } from "../config/env";
import { logger } from "../config/logger";

const INDEX_NAME = "stories";

type MeiliSearchClient = {
  index(name: string): MeiliIndex;
};

type MeiliIndex = {
  search<T = Record<string, unknown>>(
    query: string,
    options?: Record<string, unknown>
  ): Promise<{ hits: T[]; estimatedTotalHits: number; totalHits?: number }>;
  addDocuments(documents: unknown[]): Promise<unknown>;
  deleteDocument(id: string): Promise<unknown>;
  updateFilterableAttributes(attrs: string[]): Promise<unknown>;
  updateSearchableAttributes(attrs: string[]): Promise<unknown>;
};

let clientPromise: Promise<MeiliSearchClient | null> | null = null;

type MeiliSearchModule = {
  Meilisearch?: new (config: { host: string; apiKey?: string }) => MeiliSearchClient;
  MeiliSearch?: new (config: { host: string; apiKey?: string }) => MeiliSearchClient;
  default?: { Meilisearch?: new (config: { host: string; apiKey?: string }) => MeiliSearchClient };
};

/** Creates the Meilisearch client once; resolves null when unavailable. */
async function getClient(): Promise<MeiliSearchClient | null> {
  if (!env.MEILISEARCH_HOST) return null;
  if (!clientPromise) {
    clientPromise = import("meilisearch")
      .then((mod) => {
        const typed = mod as unknown as MeiliSearchModule;
        const Client =
          typed.Meilisearch ?? typed.MeiliSearch ?? typed.default?.Meilisearch;
        if (!Client) throw new Error("Meilisearch client constructor not found in module exports");
        return new Client({
          host: env.MEILISEARCH_HOST as string,
          apiKey: env.MEILISEARCH_API_KEY || undefined,
        }) as unknown as MeiliSearchClient;
      })
      .catch((err: unknown) => {
        logger.warn("Failed to initialise Meilisearch client", {
          error: err instanceof Error ? err.message : err,
        });
        return null;
      });
  }
  return clientPromise;
}

export interface IndexableStory {
  id: string;
  title: string;
  subtitle?: string | null;
  excerpt?: string | null;
  plainTextContent?: string | null;
  authorUsername?: string | null;
  authorDisplayName?: string | null;
  categorySlugs: string[];
  subcategorySlug?: string | null;
  tagSlugs: string[];
  publishedAt?: Date | null;
  status: string;
}

export interface StorySearchResult {
  hits: Array<Record<string, unknown>>;
  total: number;
  page: number;
  limit: number;
}

export const searchService = {
  /** Whether full-text search is configured (regardless of connectivity). */
  get enabled(): boolean {
    return Boolean(env.MEILISEARCH_HOST);
  },

  /** Creates the index and marks filterable attributes (idempotent). */
  async ensureIndex(): Promise<void> {
    const client = await getClient();
    if (!client) return;
    try {
      const index = client.index(INDEX_NAME);
      await index.updateFilterableAttributes([
        "status",
        "authorUsername",
        "categorySlugs",
        "subcategorySlug",
        "tagSlugs",
      ]);
      await index.updateSearchableAttributes([
        "title",
        "subtitle",
        "excerpt",
        "plainTextContent",
        "authorUsername",
        "authorDisplayName",
      ]);
    } catch (err) {
      logger.warn("Meilisearch ensureIndex failed", {
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  async upsertStory(story: IndexableStory): Promise<void> {
    const client = await getClient();
    if (!client) return;
    try {
      await client.index(INDEX_NAME).addDocuments([
        {
          ...story,
          publishedAt: story.publishedAt ? story.publishedAt.toISOString() : null,
        },
      ]);
    } catch (err) {
      logger.warn("Meilisearch upsert failed", {
        storyId: story.id,
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  async deleteStory(id: string): Promise<void> {
    const client = await getClient();
    if (!client) return;
    try {
      await client.index(INDEX_NAME).deleteDocument(id);
    } catch (err) {
      logger.warn("Meilisearch delete failed", {
        storyId: id,
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  /**
   * Full-text search. Returns `null` when Meilisearch is unavailable so the
   * caller can transparently fall back to a DB query.
   */
  async searchStories(query: string, opts: {
    page: number;
    limit: number;
    filters?: Record<string, string>;
  }): Promise<StorySearchResult | null> {
    const client = await getClient();
    if (!client) return null;
    try {
      const filterParts: string[] = ["status = PUBLISHED"];
      if (opts.filters?.authorUsername) {
        filterParts.push(`authorUsername = ${JSON.stringify(opts.filters.authorUsername)}`);
      }
      if (opts.filters?.category) {
        filterParts.push(`categorySlugs = ${JSON.stringify(opts.filters.category)}`);
      }
      if (opts.filters?.subcategory) {
        filterParts.push(`subcategorySlug = ${JSON.stringify(opts.filters.subcategory)}`);
      }
      if (opts.filters?.tag) {
        filterParts.push(`tagSlugs = ${JSON.stringify(opts.filters.tag)}`);
      }

      const res = await client.index(INDEX_NAME).search<Record<string, unknown>>(query, {
        limit: opts.limit,
        offset: (opts.page - 1) * opts.limit,
        filter: filterParts.join(" AND "),
      });

      return {
        hits: res.hits,
        total: res.estimatedTotalHits ?? res.totalHits ?? 0,
        page: opts.page,
        limit: opts.limit,
      };
    } catch (err) {
      logger.warn("Meilisearch search failed, falling back to DB", {
        error: err instanceof Error ? err.message : err,
      });
      return null;
    }
  },
};
