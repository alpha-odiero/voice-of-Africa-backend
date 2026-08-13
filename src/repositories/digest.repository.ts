import type { DigestStatus, DigestType, Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateDigestLogInput {
  type: DigestType;
  periodStart: Date;
  periodEnd: Date;
  recipientCount: number;
  emailCount: number;
  status: DigestStatus;
  error?: string | null;
}

export const digestRepository = {
  create(input: CreateDigestLogInput) {
    return prisma.digestLog.create({
      data: {
        type: input.type,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        recipientCount: input.recipientCount,
        emailCount: input.emailCount,
        status: input.status,
        error: input.error ?? null,
      },
    });
  },

  /** Recent digest runs, newest first. */
  async listRecent(limit: number) {
    return prisma.digestLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },

  countSince(since: Date): Promise<number> {
    return prisma.digestLog.count({ where: { createdAt: { gte: since } } });
  },
};
