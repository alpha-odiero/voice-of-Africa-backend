import { prisma } from "../config/database";
import { HTTP_STATUS } from "../constants";
import { storyRepository } from "../repositories/story.repository";
import { AppError } from "../utils/AppError";

/** Aggregated reading-lifetime stats (daily buckets). */
async function dailyBuckets(
  authorId: string,
  days: number,
  getData: (from: Date) => Promise<Array<{ date: Date; value: number }>>
) {
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - (days - 1));

  const rows = await getData(from);
  const map = new Map<string, number>();
  for (const row of rows) {
    const key = row.date.toISOString().slice(0, 10);
    map.set(key, (map.get(key) ?? 0) + row.value);
  }

  const series: Array<{ date: string; value: number }> = [];
  for (let i = 0; i < days; i += 1) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    series.push({ date: key, value: map.get(key) ?? 0 });
  }
  return series;
}

/**
 * Read-side analytics for the writer dashboard and admin overview.
 * Numbers are computed from the database on demand.
 */
export const analyticsReadService = {
  async summary(authorId: string, days = 30) {
    const where = { authorId, deletedAt: null };
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [
      publishedStories,
      totalViews,
      totalLikes,
      totalBookmarks,
      totalComments,
      followers,
    ] = await Promise.all([
      prisma.story.count({ where: { ...where, status: "PUBLISHED" } }),
      prisma.story.aggregate({ where, _sum: { viewCount: true } }),
      prisma.story.aggregate({ where, _sum: { likeCount: true } }),
      prisma.story.aggregate({ where, _sum: { bookmarkCount: true } }),
      prisma.story.aggregate({ where, _sum: { commentCount: true } }),
      prisma.follow.count({ where: { followingId: authorId } }),
    ]);

    return {
      authorId,
      days,
      totals: {
        publishedStories,
        views: totalViews._sum.viewCount ?? 0,
        likes: totalLikes._sum.likeCount ?? 0,
        bookmarks: totalBookmarks._sum.bookmarkCount ?? 0,
        comments: totalComments._sum.commentCount ?? 0,
        followers,
      },
    };
  },

  async viewsOverTime(authorId: string, days = 30) {
    const where = { authorId, deletedAt: null };
    const series = await dailyBuckets(authorId, days, async (from) => {
      const stories = await prisma.story.findMany({
        where: { ...where, publishedAt: { not: null } },
        select: { viewCount: true, publishedAt: true },
      });
      // Views are cumulative counters; approximate daily delta from counter + publish date.
      const buckets = new Map<string, { date: Date; value: number }>();
      for (const s of stories) {
        const d = new Date(s.publishedAt as Date);
        if (d < from) continue;
        const key = d.toISOString().slice(0, 10);
        buckets.set(key, { date: d, value: (buckets.get(key)?.value ?? 0) + s.viewCount });
      }
      return [...buckets.values()];
    });
    return { authorId, days, series };
  },

  async engagement(authorId: string) {
    const where = { authorId, deletedAt: null };
    const [likes, bookmarks, comments, followers, followersDelta] = await Promise.all([
      prisma.story.aggregate({ where, _sum: { likeCount: true } }),
      prisma.story.aggregate({ where, _sum: { bookmarkCount: true } }),
      prisma.story.aggregate({ where, _sum: { commentCount: true } }),
      prisma.follow.count({ where: { followingId: authorId } }),
      prisma.follow.count({
        where: {
          followingId: authorId,
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);
    return {
      authorId,
      likes: likes._sum.likeCount ?? 0,
      bookmarks: bookmarks._sum.bookmarkCount ?? 0,
      comments: comments._sum.commentCount ?? 0,
      followers,
      followersLast7Days: followersDelta,
    };
  },

  async followersOverTime(authorId: string, days = 30) {
    const series = await dailyBuckets(authorId, days, async (from) => {
      const rows = await prisma.follow.findMany({
        where: { followingId: authorId, createdAt: { gte: from } },
        select: { createdAt: true },
      });
      return rows.map((r) => ({ date: r.createdAt, value: 1 }));
    });
    return { authorId, days, series };
  },

  async topStories(authorId: string, limit = 10) {
    const stories = await prisma.story.findMany({
      where: { authorId, deletedAt: null, status: "PUBLISHED" },
      orderBy: [{ viewCount: "desc" }, { likeCount: "desc" }],
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        publishedAt: true,
        viewCount: true,
        likeCount: true,
        bookmarkCount: true,
        commentCount: true,
      },
    });
    return { authorId, items: stories };
  },

  async storyStats(storyId: string, authorId: string) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story || story.author.id !== authorId) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const [likes, bookmarks, comments] = await Promise.all([
      prisma.storyLike.count({ where: { storyId: story.id } }),
      prisma.bookmark.count({ where: { storyId: story.id } }),
      prisma.comment.count({ where: { storyId: story.id, deletedAt: null } }),
    ]);
    return {
      storyId: story.id,
      title: story.title,
      viewCount: story.viewCount,
      likeCount: likes,
      bookmarkCount: bookmarks,
      commentCount: comments,
    };
  },

  /**
   * Writer dashboard: summary + view/follower series + top stories in one call.
   */
  async dashboard(authorId: string, days = 30) {
    const [summary, viewsSeries, followersSeries, topStories] = await Promise.all([
      this.summary(authorId, days),
      this.viewsOverTime(authorId, days),
      this.followersOverTime(authorId, days),
      this.topStories(authorId, 5),
    ]);
    return {
      authorId,
      days,
      summary: summary.totals,
      views: viewsSeries.series,
      followers: followersSeries.series,
      topStories: topStories.items,
    };
  },

  /**
   * Per-author analytics for moderation/staff. Caller authorisation is
   * enforced by route middleware; this resolves the target account.
   */
  async authorStats(targetUserId: string, days = 30) {
    const target = await prisma.user.findFirst({
      where: { id: targetUserId, deletedAt: null, isActive: true },
      select: {
        id: true,
        profile: { select: { username: true, displayName: true } },
        _count: { select: { authoredStories: { where: { deletedAt: null } } } },
      },
    });
    if (!target) {
      throw new AppError("Author not found", HTTP_STATUS.NOT_FOUND);
    }
    const [summary, engagement, topStories] = await Promise.all([
      this.summary(targetUserId, days),
      this.engagement(targetUserId),
      this.topStories(targetUserId, 5),
    ]);
    return {
      author: {
        id: target.id,
        username: target.profile?.username ?? null,
        displayName: target.profile?.displayName ?? null,
        storyCount: target._count.authoredStories,
      },
      days,
      summary: summary.totals,
      engagement,
      topStories: topStories.items,
    };
  },
};
