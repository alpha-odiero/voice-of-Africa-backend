import type { Request, Response } from "express";
import { adminService } from "../services/admin.service";
import { reportService } from "../services/report.service";
import { sendCreated, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

/** Top-level report endpoints (staff listing + generic creation). */
export const reportController = {
  /** POST /reports — report a story or comment (generic). */
  create: asyncHandler(async (req: Request, res: Response) => {
    const { storyId, commentId, reason, description } = req.body as {
      storyId?: string;
      commentId?: string;
      reason: string;
      description?: string;
    };
    const result = await reportService.createGeneric({
      storyId: storyId ?? null,
      commentId: commentId ?? null,
      reporterId: req.user!.id,
      reason,
      description,
    });
    sendCreated(res, "Report submitted", result);
  }),

  /** GET /reports — list reports (MODERATOR/ADMIN). */
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await adminService.listReports(req.validatedQuery as never);
    sendSuccess(res, "Reports retrieved", result);
  }),
};
