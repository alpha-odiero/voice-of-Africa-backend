import type { Prisma, WriterApplicationStatus } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateWriterApplicationInput {
  userId: string;
  message?: string | null;
  portfolioUrl?: string | null;
  status?: WriterApplicationStatus;
}

export interface ListWriterApplicationsQuery {
  page: number;
  limit: number;
  status?: WriterApplicationStatus;
  search?: string;
}

export const writerApplicationRepository = {
  create(input: CreateWriterApplicationInput) {
    return prisma.writerApplication.create({
      data: {
        userId: input.userId,
        message: input.message ?? null,
        portfolioUrl: input.portfolioUrl ?? null,
        status: input.status ?? "PENDING",
      },
    });
  },

  /** The currently open (PENDING) application of a user, if any. */
  findPendingByUser(userId: string) {
    return prisma.writerApplication.findFirst({
      where: { userId, status: "PENDING" },
    });
  },

  /** The most recent application of a user regardless of status. */
  findLatestByUser(userId: string) {
    return prisma.writerApplication.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.writerApplication.findUnique({
      where: { id },
      include: {
        applicant: {
          select: {
            email: true,
            profile: { select: { username: true, displayName: true, bio: true, avatarMediaId: true } },
            userRoles: { select: { role: { select: { name: true } } } },
          },
        },
        reviewer: {
          select: { id: true, profile: { select: { username: true, displayName: true } } },
        },
      },
    });
  },

  /** Admin list with optional status filter + keyword search. */
  async list(query: ListWriterApplicationsQuery) {
    const where: Prisma.WriterApplicationWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { applicant: { email: { contains: query.search } } },
              { applicant: { profile: { username: { contains: query.search } } } },
              { applicant: { profile: { displayName: { contains: query.search } } } },
            ],
          }
        : {}),
    };
    const [total, items] = await Promise.all([
      prisma.writerApplication.count({ where }),
      prisma.writerApplication.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        include: {
          applicant: {
            select: {
              email: true,
              profile: { select: { username: true, displayName: true, avatarMediaId: true } },
            },
          },
          reviewer: {
            select: { id: true, profile: { select: { username: true, displayName: true } } },
          },
        },
      }),
    ]);
    return { total, items };
  },

  async review(id: string, data: { status: WriterApplicationStatus; reviewedBy: string; reviewNote?: string | null }) {
    return prisma.writerApplication.update({
      where: { id },
      data: {
        status: data.status,
        reviewedBy: data.reviewedBy,
        reviewNote: data.reviewNote ?? null,
        reviewedAt: new Date(),
      },
    });
  },

  async withdraw(id: string, userId: string) {
    const result = await prisma.writerApplication.updateMany({
      where: { id, userId, status: "PENDING" },
      data: { status: "WITHDRAWN" },
    });
    return result.count > 0;
  },

  countByStatus(status: WriterApplicationStatus) {
    return prisma.writerApplication.count({ where: { status } });
  },
};
