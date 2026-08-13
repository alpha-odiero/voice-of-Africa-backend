import { prisma } from "../config/database";

export interface CreateTokenInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

/** Single-use email-verification tokens. */
export const emailVerificationRepository = {
  create(input: CreateTokenInput) {
    return prisma.emailVerificationToken.create({ data: input });
  },

  /** Returns the token only if it is unconsumed and unexpired. */
  findValidByTokenHash(tokenHash: string) {
    return prisma.emailVerificationToken.findFirst({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: new Date() } },
    });
  },

  markConsumed(id: string) {
    return prisma.emailVerificationToken.update({
      where: { id },
      data: { consumedAt: new Date() },
    });
  },

  /**
   * Invalidates every still-valid verification token for a user so only the
   * most recently issued token can be used (single latest-code semantics).
   */
  invalidatePendingForUser(userId: string) {
    return prisma.emailVerificationToken.updateMany({
      where: { userId, consumedAt: null, expiresAt: { gt: new Date() } },
      data: { consumedAt: new Date() },
    });
  },

  deleteExpired() {
    return prisma.emailVerificationToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  },
};
