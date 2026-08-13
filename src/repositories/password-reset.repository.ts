import { prisma } from "../config/database";

export interface CreateTokenInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

/** Single-use password-reset tokens. */
export const passwordResetRepository = {
  create(input: CreateTokenInput) {
    return prisma.passwordResetToken.create({ data: input });
  },

  /** Returns the token only if it is unconsumed and unexpired. */
  findValidByTokenHash(tokenHash: string) {
    return prisma.passwordResetToken.findFirst({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: new Date() } },
    });
  },

  markConsumed(id: string) {
    return prisma.passwordResetToken.update({
      where: { id },
      data: { consumedAt: new Date() },
    });
  },

  deleteExpired() {
    return prisma.passwordResetToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  },
};
