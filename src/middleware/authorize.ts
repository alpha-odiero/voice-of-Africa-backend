import type { NextFunction, Request, RequestHandler, Response } from "express";
import { AppError } from "../utils/AppError";

/**
 * RBAC guard. Usage: `router.get("/admin", authorize("ADMIN"), handler)`.
 * Requires `authenticate` to have run first (it sets `req.user`).
 */
export function authorize(...allowedRoles: string[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      next(new AppError("Authentication required", 401, undefined, false));
      return;
    }

    const hasRole = user.roles.some((role) => allowedRoles.includes(role));
    if (!hasRole) {
      next(new AppError("You do not have permission to perform this action", 403));
      return;
    }

    next();
  };
}
