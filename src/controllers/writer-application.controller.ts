import type { Request, Response } from "express";
import type { WriterApplicationStatus } from "../../generated/prisma/client";
import { writerApplicationService } from "../services/writer-application.service";
import { sendCreated, sendSuccess } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const writerApplicationController = {
  /** POST /writer-applications — submit an application. */
  create: asyncHandler(async (req: Request, res: Response) => {
    const { message, portfolioUrl } = req.body as { message: string; portfolioUrl?: string };
    const application = await writerApplicationService.create(req.user!.id, { message, portfolioUrl });
    sendCreated(res, "Application submitted", { application });
  }),

  /** GET /writer-applications/me — the applicant's latest application. */
  me: asyncHandler(async (req: Request, res: Response) => {
    const application = await writerApplicationService.getMy(req.user!.id);
    sendSuccess(res, "Application retrieved", { application });
  }),

  /** GET /admin/writer-applications — list applications (ADMIN). */
  list: asyncHandler(async (req: Request, res: Response) => {
    const result = await writerApplicationService.list(req.validatedQuery as never);
    sendSuccess(res, "Applications retrieved", result);
  }),

  /** PATCH /admin/writer-applications/:id — approve or reject (ADMIN). */
  review: asyncHandler(async (req: Request, res: Response) => {
    const { status, feedback } = req.body as { status: WriterApplicationStatus; feedback?: string };
    const application = await writerApplicationService.review((req.params as { id: string }).id, req.user!.id, {
      status,
      feedback,
    });
    sendSuccess(res, "Application reviewed", { application });
  }),

  /** POST /admin/writer-applications/:id/approve — approve (ADMIN). */
  approve: asyncHandler(async (req: Request, res: Response) => {
    const { feedback } = req.body as { feedback?: string };
    const application = await writerApplicationService.review((req.params as { id: string }).id, req.user!.id, {
      status: "APPROVED",
      feedback,
    });
    sendSuccess(res, "Application approved", { application });
  }),

  /** POST /admin/writer-applications/:id/reject — reject (ADMIN). */
  reject: asyncHandler(async (req: Request, res: Response) => {
    const { feedback } = req.body as { feedback?: string };
    const application = await writerApplicationService.review((req.params as { id: string }).id, req.user!.id, {
      status: "REJECTED",
      feedback,
    });
    sendSuccess(res, "Application rejected", { application });
  }),
};
