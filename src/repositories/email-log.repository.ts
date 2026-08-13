import type { EmailLogType, EmailStatus, Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateEmailLogInput {
  recipientId?: string | null;
  email: string;
  subject: string;
  type: EmailLogType;
  status?: EmailStatus;
  error?: string | null;
  sentAt?: Date | null;
}

export interface ListEmailLogsQuery {
  page: number;
  limit: number;
  type?: EmailLogType;
  status?: EmailStatus;
}

export const emailLogRepository = {
  create(input: CreateEmailLogInput) {
    return prisma.emailLog.create({
      data: {
        recipientId: input.recipientId ?? null,
        email: input.email,
        subject: input.subject,
        type: input.type,
        status: input.status ?? "QUEUED",
        error: input.error ?? null,
        sentAt: input.sentAt ?? null,
      },
    });
  },

  async markSent(id: string) {
    return prisma.emailLog.update({
      where: { id },
      data: { status: "SENT", sentAt: new Date() },
    });
  },

  async markFailed(id: string, error: string) {
    return prisma.emailLog.update({
      where: { id },
      data: { status: "FAILED", error: error.slice(0, 1000) },
    });
  },

  async list(query: ListEmailLogsQuery) {
    const where: Prisma.EmailLogWhereInput = {
      ...(query.type ? { type: query.type } : {}),
      ...(query.status ? { status: query.status } : {}),
    };
    const [total, items] = await Promise.all([
      prisma.emailLog.count({ where }),
      prisma.emailLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: {
          id: true,
          email: true,
          subject: true,
          type: true,
          status: true,
          error: true,
          sentAt: true,
          createdAt: true,
        },
      }),
    ]);
    return { total, items };
  },
};
