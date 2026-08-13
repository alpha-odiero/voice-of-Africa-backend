import { prisma } from "../config/database";
import { HTTP_STATUS } from "../constants";
import { moderationRepository } from "../repositories/moderation.repository";
import { reportRepository } from "../repositories/report.repository";
import { storyRepository } from "../repositories/story.repository";
import { userRepository } from "../repositories/user.repository";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";
import { catalogService } from "./catalog.service";
import { cmsService } from "./cms.service";
import { digestService } from "./digest.service";
import { reportService } from "./report.service";
import { storyService } from "./story.service";

export const adminService = {
  async listUsers(query: {
    page: number;
    limit: number;
    search?: string;
    role?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const sortBy = (query.sortBy === "lastLoginAt" || query.sortBy === "email" ? query.sortBy : "createdAt") as
      | "createdAt"
      | "lastLoginAt"
      | "email";
    const sortOrder = query.sortOrder === "asc" ? "asc" : "desc";
    const { total, items } = await userRepository.listUsers({
      page: query.page,
      limit: query.limit,
      search: query.search,
      role: query.role,
      sortBy,
      sortOrder,
    });
    return { items, pagination: paginationMeta(query.page, query.limit, total) };
  },

  async getUser(id: string) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    return user;
  },

  async listReports(query: { page: number; limit: number; status?: string }) {
    return reportService.list(query);
  },

  async reviewReport(reportId: string, reviewerId: string, status: string) {
    return reportService.review({ reportId, reviewerId, status });
  },

  async listStories(query: { page: number; limit: number; status?: string; search?: string }) {
    return storyService.listAllAdmin(query);
  },

  // --- story moderation --------------------------------------------------

  async storyModerationHistory(storyId: string) {
    return moderationRepository.listForStory(storyId);
  },

  // --- digests -----------------------------------------------------------

  /** Trigger a digest run: "daily", "weekly", or both when omitted. */
  async runDigest(type?: "daily" | "weekly") {
    if (type === "weekly") return digestService.runWeeklyDigest();
    if (type === "daily") return digestService.runDailyTrending();
    return digestService.runAll();
  },

  async listDigestLogs(limit: number) {
    return digestService.listRecentDigestLogs(limit);
  },

  async listCategories() {
    return catalogService.listCategories();
  },

  async listTags(limit = 100) {
    return catalogService.listTags(limit);
  },

  async updateStoryFeatured(storyId: string, featured: boolean) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    await prisma.story.update({
      where: { id: story.id },
      data: { featured, updatedBy: story.author.id },
    });
    return { id: story.id, featured };
  },

  async platformAnalytics() {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const [
      totalUsers,
      totalStories,
      totalPublishedStories,
      totalComments,
      totalViews,
      topStories,
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.story.count({ where: { deletedAt: null } }),
      prisma.story.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
      prisma.comment.count(),
      prisma.story.aggregate({ _sum: { viewCount: true } }),
      storyRepository.listTrending(10),
    ]);

    return {
      totals: {
        users: totalUsers,
        stories: totalStories,
        publishedStories: totalPublishedStories,
        comments: totalComments,
        views: totalViews._sum.viewCount ?? 0,
      },
      topStories: topStories.map((s) => ({
        id: s.id,
        title: s.title,
        slug: s.slug,
        viewCount: s.viewCount,
        likeCount: s.likeCount,
        commentCount: s.commentCount,
      })),
      since,
    };
  },

  async cmsListPages() {
    return cmsService.listPages();
  },

  async cmsGetPage(slug: string) {
    return cmsService.getPage(slug);
  },

  async cmsUpdatePage(slug: string, input: { title?: string; content?: string; published?: boolean }, updatedBy: string) {
    return cmsService.updatePage(slug, input, updatedBy);
  },

  async cmsGetSettings() {
    return cmsService.getSettings();
  },

  async cmsUpdateSetting(key: string, value: unknown, updatedBy: string) {
    return cmsService.setSetting(key, value, updatedBy);
  },

  /** Reports + analytics aggregated per story for the dashboard. */
  async storyReports(query: { page: number; limit: number; status?: string; storyId?: string }) {
    return reportRepository.list(query as never);
  },

  /** GET /admin/dashboard — platform totals + recent activity + open moderation queue. */
  async dashboard() {
    const [platform, recentUsers, recentStories, openReports, recentReports] = await Promise.all([
      this.platformAnalytics(),
      prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          email: true,
          createdAt: true,
          profile: {
            select: { username: true, displayName: true, avatarMedia: { select: { url: true } } },
          },
        },
      }),
      prisma.story.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          createdAt: true,
          author: { select: { profile: { select: { username: true, displayName: true } } } },
        },
      }),
      reportRepository.countOpen(),
      reportRepository.list({ page: 1, limit: 5, status: "OPEN" }),
    ]);

    return {
      totals: platform.totals,
      recentUsers,
      recentStories,
      openReports,
      recentReports: recentReports.items,
      since: platform.since,
    };
  },
};
