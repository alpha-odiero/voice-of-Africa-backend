import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger";

/** Logs method, path, status code and duration for every completed request. */
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    logger.http(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
    );
  });

  next();
}
