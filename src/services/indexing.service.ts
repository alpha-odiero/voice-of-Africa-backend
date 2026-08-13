import { logger } from "../config/logger";
import { storyRepository } from "../repositories/story.repository";
import { searchService } from "./search.service";

/**
 * Keeps the search index consistent with the database.
 * Called after create/update/delete/moderate; never throws into callers.
 */
export async function syncStorySearchIndex(storyId: string): Promise<void> {
  try {
    const row = await storyRepository.getIndexable(storyId);
    if (!row) return;

    if (row.status === "PUBLISHED" && !row.isHidden) {
      await searchService.upsertStory({
        id: row.id,
        title: row.title,
        subtitle: row.subtitle,
        excerpt: row.excerpt,
        plainTextContent: row.plainTextContent,
        authorUsername: row.author.profile?.username ?? null,
        authorDisplayName: row.author.profile?.displayName ?? null,
        categorySlugs: row.categories.map((c) => c.slug),
        subcategorySlug: row.subcategory?.slug ?? null,
        tagSlugs: row.tags.map((t) => t.slug),
        publishedAt: row.publishedAt,
        status: row.status,
      });
    } else {
      await searchService.deleteStory(storyId);
    }
  } catch (err) {
    logger.warn("Failed to sync search index", {
      storyId,
      error: err instanceof Error ? err.message : err,
    });
  }
}
