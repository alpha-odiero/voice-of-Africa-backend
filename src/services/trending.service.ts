import { cache } from "../config/cache";
import { logger } from "../config/logger";
import { prisma } from "../config/database";

/** Engagement weights used by the trending score. */
const WEIGHTS = {
  view: 1,
  like: 3,
  comment: 4,
  bookmark: 2,
} as const;

/**
 * Half-life (hours) of the recency decay. A story published `HALF_LIFE_HOURS`
 * ago carries half the engagement weight of a story published right now.
 */
const HALF_LIFE_HOURS = 48;

/** Candidate window: only stories published within this period can trend. */
const CANDIDATE_WINDOW_DAYS = 30;

/** How many recent stories to evaluate as trending candidates. */
const CANDIDATE_LIMIT = 200;

/** Trending results are cached briefly to keep the feed cheap under load. */
const TRENDING_TTL_SECONDS = 5 * 60;

/** Holds a monotonically increasing version; bumping it invalidates all cached trending feeds. */
const VERSION_KEY = cache.key("trending", "version");

async function getTrendingVersion(): Promise<number> {
  const raw = await cache.get(VERSION_KEY);
  const n = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(n) ? n : 0;
}

interface TrendingRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverMediaId: string | null;
  cover: { url: string } | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  bookmarkCount: number;
  publishedAt: Date | null;
  score: number;
  author: {
    id: string;
    profile: { username: string; displayName: string | null; avatarMediaId: string | null } | null;
  };
  category: { id: string; name: string; slug: string } | null;
  subcategory: { id: string; name: string; slug: string } | null;
}

/** Score for one story: weighted engagement decayed over time since publish. */
function scoreStory(engagement: {
  viewCount: number;
  likeCount: number;
  commentCount: number;
  bookmarkCount: number;
  publishedAt: Date | null;
}): number {
  const raw =
    engagement.viewCount * WEIGHTS.view +
    engagement.likeCount * WEIGHTS.like +
    engagement.commentCount * WEIGHTS.comment +
    engagement.bookmarkCount * WEIGHTS.bookmark;

  const publishedAt = engagement.publishedAt ?? new Date();
  const ageHours = Math.max(0, (Date.now() - publishedAt.getTime()) / 3_600_000);
  const decay = Math.pow(0.5, ageHours / HALF_LIFE_HOURS);

  return raw * decay;
}

/**
 * Computes the trending list: recent published stories ranked by a
 * recency-decayed engagement score. Results are cached for a short interval.
 */
export async function computeTrending(limit: number): Promise<TrendingRow[]> {
  const version = await getTrendingVersion();
  const cacheKey = cache.key("trending", "v", version, limit);
  const cached = await cache.get(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached) as TrendingRow[];
    } catch {
      logger.debug("Ignoring corrupt trending cache entry");
    }
  }

  const since = new Date();
  since.setDate(since.getDate() - CANDIDATE_WINDOW_DAYS);

  const rows = await prisma.story.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      publishedAt: { gte: since },
    },
    orderBy: { publishedAt: "desc" },
    take: CANDIDATE_LIMIT,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverMediaId: true,
      viewCount: true,
      likeCount: true,
      commentCount: true,
      bookmarkCount: true,
      publishedAt: true,
      cover: { select: { url: true } },
      author: {
        select: {
          id: true,
          profile: { select: { username: true, displayName: true, avatarMediaId: true } },
        },
      },
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
    },
  });

  const ranked = rows
    .map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt,
      coverMediaId: row.coverMediaId,
      cover: row.cover,
      viewCount: row.viewCount,
      likeCount: row.likeCount,
      commentCount: row.commentCount,
      bookmarkCount: row.bookmarkCount,
      publishedAt: row.publishedAt,
      author: row.author,
      category: row.category,
      subcategory: row.subcategory,
      score: scoreStory(row),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  await cache.set(cacheKey, JSON.stringify(ranked), TRENDING_TTL_SECONDS);

  return ranked;
}

/** Invalidates the cached trending feed (e.g. after an approval/publish). */
export async function invalidateTrendingCache(): Promise<void> {
  const version = await getTrendingVersion();
  await cache.set(VERSION_KEY, String(version + 1), 86_400);
}
