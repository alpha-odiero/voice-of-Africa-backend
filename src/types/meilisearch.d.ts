/**
 * Ambient type declaration for the `meilisearch` package.
 *
 * meilisearch 0.60+ ships ESM-only types via its `exports` map, which cannot
 * be resolved under this project's `moduleResolution: "Node"` setting. At
 * runtime `tsx`/`tsup` resolve the real ESM package fine; this declaration
 * only restores static typing for the surface used by `search.service.ts`.
 */
declare module "meilisearch" {
  export interface SearchResponse<T = unknown> {
    hits: T[];
    offset: number;
    limit: number;
    totalHits: number;
  }

  export class MeiliSearch {
    constructor(opts: { host: string; apiKey?: string });
    index(uid: string): MeilisearchIndex;
  }

  export interface MeilisearchIndex {
    updateFilterableAttributes(attributes: string[]): Promise<unknown>;
    updateSearchableAttributes(attributes: string[]): Promise<unknown>;
    addDocuments(documents: unknown[]): Promise<unknown>;
    deleteDocument(id: string): Promise<unknown>;
    search<T = unknown>(
      query: string,
      opts: { limit: number; offset: number; filter?: string }
    ): Promise<SearchResponse<T>>;
  }
}
