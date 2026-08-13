import type { Request, Response } from "express";
import { adminService } from "../services/admin.service";
import { cmsService } from "../services/cms.service";
import { sendNoContent, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

function paramId(req: Request): string {
  return (req.params as { id: string }).id;
}

/** ADMIN/Moderation routes. Authorization is enforced by route middleware. */
export const adminController = {
  /** GET /admin/dashboard — aggregate overview for admins. */
  dashboard: asyncHandler(async (_req: Request, res: Response) => {
    const dashboard = await adminService.dashboard();
    sendSuccess(res, "Admin dashboard", dashboard);
  }),

  /** GET /admin/analytics/platform — platform-wide stats. */
  platformAnalytics: asyncHandler(async (_req: Request, res: Response) => {
    const analytics = await adminService.platformAnalytics();
    sendSuccess(res, "Platform analytics", analytics);
  }),

  /** GET /admin/users */
  listUsers: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listUsers(req.validatedQuery as never);
    sendSuccess(res, "Users retrieved", result);
  }),

  /** GET /admin/users/:id */
  getUser: asyncHandler(async (req: Request, res: Response) => {
    const user = await adminService.getUser(paramId(req));
    sendSuccess(res, "User retrieved", { user });
  }),

  /** GET /admin/reports */
  listReports: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listReports(req.validatedQuery as never);
    sendSuccess(res, "Reports retrieved", result);
  }),

  /** PATCH /admin/reports/:id — review a report. */
  reviewReport: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.reviewReport(paramId(req), req.user!.id, req.body.status);
    sendSuccess(res, "Report reviewed", result);
  }),

  /** GET /admin/stories */
  listStories: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listStories(req.validatedQuery as never);
    sendSuccess(res, "Stories retrieved", result);
  }),

  /** GET /admin/stories/:id/moderation — a story's moderation history. */
  storyModerationHistory: asyncHandler(async (req: Request, res: Response) => {
    const history = await adminService.storyModerationHistory(paramId(req));
    sendSuccess(res, "Moderation history retrieved", { history });
  }),

  /** POST /admin/digests/run — trigger a digest run ("daily" | "weekly" | both). */
  runDigest: asyncHandler(async (req: Request, res: Response) => {
    const type = (req.body as { type?: "daily" | "weekly" }).type;
    const result = await adminService.runDigest(type);
    sendSuccess(res, "Digest run completed", result);
  }),

  /** GET /admin/digests/logs — recent digest runs. */
  listDigestLogs: asyncHandler(async (req: Request, res: Response) => {
    const limit = (req.validatedQuery as { limit?: number }).limit ?? 20;
    const items = await adminService.listDigestLogs(limit);
    sendSuccess(res, "Digest logs retrieved", { items });
  }),

  /** PATCH /admin/stories/:id/featured — toggle the featured flag. */
  setFeatured: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.updateStoryFeatured(paramId(req), (req.body as { featured: boolean }).featured);
    sendSuccess(res, "Featured flag updated", result);
  }),

  /** GET /admin/categories */
  listCategories: asyncHandler(async (_req: Request, res: Response) => {
    const items = await adminService.listCategories();
    sendSuccess(res, "Categories retrieved", { items });
  }),

  /** GET /admin/tags */
  listTags: asyncHandler(async (_req: Request, res: Response) => {
    const items = await adminService.listTags();
    sendSuccess(res, "Tags retrieved", { items });
  }),

  /** GET /admin/pages */
  listPages: asyncHandler(async (_req: Request, res: Response) => {
    const items = await cmsService.listPages();
    sendSuccess(res, "CMS pages retrieved", { items });
  }),

  /** GET /admin/pages/:slug */
  getPage: asyncHandler(async (req: Request, res: Response) => {
    const page = await cmsService.getPage((req.params as { slug: string }).slug);
    sendSuccess(res, "CMS page retrieved", { page });
  }),

  /** PATCH /admin/pages/:slug */
  updatePage: asyncHandler(async (req: Request, res: Response) => {
    const page = await cmsService.updatePage(
      (req.params as { slug: string }).slug,
      req.body,
      req.user!.id
    );
    sendSuccess(res, "CMS page updated", { page });
  }),

  /** GET /admin/settings — all CMS settings. */
  getSettings: asyncHandler(async (_req: Request, res: Response) => {
    const settings = await cmsService.getSettings();
    sendSuccess(res, "CMS settings", settings);
  }),

  /** PATCH /admin/settings — set one CMS setting. */
  setSetting: asyncHandler(async (req: Request, res: Response) => {
    const result = await cmsService.setSetting(req.body.key, req.body.value, req.user!.id);
    sendSuccess(res, "CMS setting updated", result);
  }),
};
