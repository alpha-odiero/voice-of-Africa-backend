import type { ReportReason, ReportStatus } from "../../generated/prisma/enums";
import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateReportData {
  reporterId: string;
  storyId: string;
  commentId?: string | null;
  reason: ReportReason;
  description?: string | null;
}

export interface ListReportsQuery {
  page: number;
  limit: number;
  status?: ReportStatus;
  storyId?: string;
}

export const reportRepository = {
  async create(data: CreateReportData) {
    return prisma.storyReport.create({ data });
  },

  async hasOpenReport(
    target: { storyId?: string; commentId?: string },
    reporterId: string
  ): Promise<boolean> {
    return prisma.storyReport
      .findFirst({
        where: {
          reporterId,
          status: "OPEN",
          ...(target.commentId ? { commentId: target.commentId } : {}),
          ...(target.storyId ? { storyId: target.storyId } : {}),
        },
        select: { id: true },
      })
      .then(Boolean);
  },

  async countOpen(): Promise<number> {
    return prisma.storyReport.count({ where: { status: "OPEN" } });
  },

  async list(query: ListReportsQuery) {
    const where: Prisma.StoryReportWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.storyId ? { storyId: query.storyId } : {}),
    };
    const [total, items] = await Promise.all([
      prisma.storyReport.count({ where }),
      prisma.storyReport.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: {
          id: true,
          reason: true,
          description: true,
          status: true,
          createdAt: true,
          reviewedAt: true,
          reporter: {
            select: {
              id: true,
              profile: { select: { username: true, displayName: true } },
            },
          },
          reviewer: {
            select: {
              id: true,
              profile: { select: { username: true } },
            },
          },
          story: {
            select: {
              id: true,
              title: true,
              slug: true,
              status: true,
              isHidden: true,
            },
          },
        },
      }),
    ]);
    return { total, items };
  },

  review(id: string, reviewerId: string, status: ReportStatus) {
    return prisma.storyReport.update({
      where: { id },
      data: { status, reviewedBy: reviewerId, reviewedAt: new Date() },
    });
  },
};
