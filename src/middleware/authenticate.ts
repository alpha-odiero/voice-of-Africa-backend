import type { NextFunction, Request, RequestHandler, Response } from "express";
import { prisma } from "../config/database";
import { SESSION_ID_CLAIM } from "../constants";
import type { AuthenticatedUser } from "../types";
import { AppError } from "../utils/AppError";
import { verifyAccessToken } from "../utils/token";

/**
 * Protects routes behind a valid JWT access token.
 *
 * Re-reads the user (and current roles) from the database on every request so
 * deactivated/deleted accounts and role changes take effect immediately.
 */
export const authenticate: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401, undefined, false);
    }

    const token = header.slice("Bearer ".length);

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError("Invalid or expired access token", 401, undefined, false);
    }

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

    if (!user || user.deletedAt) {
      throw new AppError("Account no longer exists", 401, undefined, false);
    }
    if (!user.isActive) {
      throw new AppError("Account is deactivated", 403, undefined, false);
    }

    const identity: AuthenticatedUser = {
      id: user.id,
      email: user.email,
      roles: user.userRoles.map((ur) => ur.role.name),
      sessionId: payload[SESSION_ID_CLAIM] ?? null,
    };

    req.user = identity;
    next();
  } catch (err) {
    next(err);
  }
};
