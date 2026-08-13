import type { ReportReason, ReportStatus } from "../../generated/prisma/enums";
import { HTTP_STATUS } from "../constants";
import { commentRepository } from "../repositories/comment.repository";
import { reportRepository } from "../repositories/report.repository";
import { storyRepository } from "../repositories/story.repository";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";
import { auditService } from "./audit.service";

export const reportService = {
  async create(input: {
    storyId: string;
    reporterId: string;
    reason: string;
    description?: string | null;
  }) {
    const story = await storyRepository.findByIdentifier(input.storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }

    if (await reportRepository.hasOpenReport({ storyId: story.id }, input.reporterId)) {
      throw new AppError(
        "You have already reported this story; it is under review",
        HTTP_STATUS.CONFLICT
      );
    }

    const report = await reportRepository.create({
      reporterId: input.reporterId,
      storyId: story.id,
      reason: input.reason as ReportReason,
      description: input.description,
    });

    await auditService.log({
      userId: input.reporterId,
      action: "story.reported",
      resourceType: "Story",
      resourceId: story.id,
      metadata: { reportId: report.id, reason: input.reason },
    });

    return { id: report.id, storyId: story.id };
  },

  /** Reports a comment (kept in the same table, scoped by `commentId`). */
  async createCommentReport(input: {
    commentId: string;
    reporterId: string;
    reason: string;
    description?: string | null;
  }) {
    const comment = await commentRepository.findById(input.commentId);
    if (!comment) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }

    if (await reportRepository.hasOpenReport({ commentId: comment.id }, input.reporterId)) {
      throw new AppError(
        "You have already reported this comment; it is under review",
        HTTP_STATUS.CONFLICT
      );
    }

    const report = await reportRepository.create({
      reporterId: input.reporterId,
      storyId: comment.storyId,
      commentId: comment.id,
      reason: input.reason as ReportReason,
      description: input.description,
    });

    await auditService.log({
      userId: input.reporterId,
      action: "comment.reported",
      resourceType: "Comment",
      resourceId: comment.id,
      metadata: { reportId: report.id, reason: input.reason },
    });

    return { id: report.id, commentId: comment.id };
  },

  /**
   * Generic report entry point: reports either a story or a comment.
   * Used by the top-level POST /reports endpoint.
   */
  async createGeneric(input: {
    storyId?: string | null;
    commentId?: string | null;
    reporterId: string;
    reason: string;
    description?: string | null;
  }) {
    if (input.commentId) {
      return this.createCommentReport({
        commentId: input.commentId,
        reporterId: input.reporterId,
        reason: input.reason,
        description: input.description,
      });
    }
    if (!input.storyId) {
      throw new AppError("A report target is required", HTTP_STATUS.BAD_REQUEST);
    }
    return this.create({
      storyId: input.storyId,
      reporterId: input.reporterId,
      reason: input.reason,
      description: input.description,
    });
  },

  async list(query: {
    page: number;
    limit: number;
    status?: string;
    storyId?: string;
  }) {
    const { total, items } = await reportRepository.list({
      page: query.page,
      limit: query.limit,
      status: query.status as ReportStatus | undefined,
      storyId: query.storyId,
    });
    return {
      items,
      pagination: paginationMeta(query.page, query.limit, total),
    };
  },

  async review(input: {
    reportId: string;
    reviewerId: string;
    status: string;
  }) {
    const status = input.status.toUpperCase();
    if (!["OPEN", "REVIEWED", "DISMISSED"].includes(status)) {
      throw new AppError("Invalid report status", HTTP_STATUS.BAD_REQUEST);
    }
    await reportRepository.review(input.reportId, input.reviewerId, status as ReportStatus);
    await auditService.log({
      userId: input.reviewerId,
      action: "story.report_reviewed",
      resourceType: "StoryReport",
      resourceId: input.reportId,
      metadata: { status },
    });
    return { id: input.reportId, status };
  },
};
