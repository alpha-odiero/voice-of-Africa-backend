import type { Request, Response } from "express";
import { cmsService } from "../services/cms.service";
import { sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

/** Public CMS pages (published only). */
export const cmsController = {
  /** GET /cms/pages — published pages. */
  listPages: asyncHandler(async (_req: Request, res: Response) => {
    const items = await cmsService.listPublishedPages();
    sendSuccess(res, "CMS pages retrieved", { items });
  }),

  /** GET /cms/pages/:slug */
  getPage: asyncHandler(async (req: Request, res: Response) => {
    const page = await cmsService.getPublishedPage((req.params as { slug: string }).slug);
    sendSuccess(res, "Page retrieved", { page });
  }),

  /** GET /cms/navigation */
  getNavigation: asyncHandler(async (_req: Request, res: Response) => {
    const navigation = await cmsService.getNavigation();
    sendSuccess(res, "Navigation retrieved", { navigation });
  }),

  /** GET /cms/settings — site settings (public display config). */
  getSettings: asyncHandler(async (_req: Request, res: Response) => {
    const settings = await cmsService.getSettings();
    sendSuccess(res, "CMS settings retrieved", settings);
  }),

  /** GET /cms/homepage */
  getHomepage: asyncHandler(async (_req: Request, res: Response) => {
    const homepage = await cmsService.getHomepage();
    sendSuccess(res, "Homepage retrieved", { homepage });
  }),
};
