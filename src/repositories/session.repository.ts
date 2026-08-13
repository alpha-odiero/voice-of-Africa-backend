import { prisma } from "../config/database";

export interface CreateSessionInput {
  userId: string;
  refreshTokenHash: string;
  ipAddress?: string;
  userAgent?: string;
  expiresAt: Date;
}

export const sessionRepository = {
  create(input: CreateSessionInput) {
    return prisma.session.create({ data: input });
  },

  /** Finds a non-revoked session by its hashed refresh token. */
  findActiveByTokenHash(refreshTokenHash: string) {
    return prisma.session.findFirst({
      where: { refreshTokenHash, revokedAt: null },
      include: {
        user: { select: { id: true, email: true, isActive: true, deletedAt: true } },
      },
    });
  },

  revokeById(id: string) {
    return prisma.session.update({ where: { id }, data: { revokedAt: new Date() } });
  },

  revokeAllByUserId(userId: string) {
    return prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  revokeByUserIdExcept(userId: string, exceptId?: string) {
    return prisma.session.updateMany({
      where: { userId, revokedAt: null, NOT: { id: exceptId } },
      data: { revokedAt: new Date() },
    });
  },

  deleteExpired() {
    return prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  },
};
