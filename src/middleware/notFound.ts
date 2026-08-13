import type { Request, Response } from "express";
import { HTTP_STATUS } from "../constants";
import { sendError } from "../utils/ApiResponse";

/** Catch-all 404 for unknown routes. */
export function notFound(req: Request, res: Response): void {
  sendError(
    res,
    `Route ${req.method} ${req.originalUrl} not found`,
    [],
    HTTP_STATUS.NOT_FOUND
  );
}
