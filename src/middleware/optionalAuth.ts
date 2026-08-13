import type { NextFunction, Request, RequestHandler, Response } from "express";
import { prisma } from "../config/database";
import { SESSION_ID_CLAIM } from "../constants";
import type { AuthenticatedUser } from "../types";
import { verifyAccessToken } from "../utils/token";

/**
 * Same as `authenticate` but never rejects: when no valid bearer token is
 * present the request continues anonymously. Used on public routes that want
 * to personalise responses (e.g. `isLiked`/`isBookmarked` flags).
 */
export const optionalAuth: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    next();
    return;
  }

  try {
    const payload = verifyAccessToken(header.slice("Bearer ".length));
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        isActive: true,
        deletedAt: true,
        profile: { select: { username: true, displayName: true, avatarMediaId: true } },
        userRoles: { select: { role: { select: { name: true } } } },
      },
    });

    if (!user || user.deletedAt || !user.isActive) {
      next();
      return;
    }

    const identity: AuthenticatedUser = {
      id: user.id,
      email: user.email,
      roles: user.userRoles.map((ur) => ur.role.name),
      sessionId: payload[SESSION_ID_CLAIM] ?? null,
    };

    req.user = identity;
    next();
  } catch {
    next();
  }
};
