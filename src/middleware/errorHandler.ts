import type { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { Prisma } from "../../generated/prisma/client";
import { HTTP_STATUS } from "../constants";
import { logger } from "../config/logger";
import { AppError } from "../utils/AppError";
import { sendError } from "../utils/ApiResponse";
import { UploadTypeError } from "./upload";

/**
 * Centralised error handler — the single place where every error becomes an
 * HTTP response. Handles AppError, Zod, Prisma known errors, body-parser
 * syntax errors and unknown internal errors.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Operational errors created by our code.
  if (err instanceof AppError) {
    sendError(res, err.message, err.errors ?? [], err.statusCode);
    return;
  }

  // Malformed JSON body.
  if (isSyntaxError(err)) {
    sendError(res, "Invalid JSON payload", [], HTTP_STATUS.BAD_REQUEST);
    return;
  }

  // Rejected upload files (wrong type via UploadTypeError, or Multer limits).
  if (err instanceof UploadTypeError) {
    sendError(res, err.message, [], HTTP_STATUS.BAD_REQUEST);
    return;
  }
  if (err instanceof MulterError) {
    const isTooLarge = err.code === "LIMIT_FILE_SIZE";
    sendError(
      res,
      isTooLarge ? "File exceeds the maximum upload size" : `Upload error: ${err.code}`,
      [],
      isTooLarge ? HTTP_STATUS.PAYLOAD_TOO_LARGE : HTTP_STATUS.BAD_REQUEST
    );
    return;
  }

  // Prisma unique-constraint violation.
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = Array.isArray(err.meta?.target)
        ? (err.meta!.target as string[]).join(", ")
        : "field";
      sendError(
        res,
        `A record with the same ${target} already exists`,
        [{ field: target, message: "Value must be unique" }],
        HTTP_STATUS.CONFLICT
      );
      return;
    }
    if (err.code === "P2025") {
      sendError(res, "Record not found", [], HTTP_STATUS.NOT_FOUND);
      return;
    }
    if (err.code === "P2003") {
      sendError(res, "Related record does not exist", [], HTTP_STATUS.BAD_REQUEST);
      return;
    }
  }

  // Prisma validation error (bad input reaching the DB layer — usually a bug).
  if (err instanceof Prisma.PrismaClientValidationError) {
    logger.error("Prisma validation error", { error: err.message });
    sendError(res, "Invalid query", [], HTTP_STATUS.BAD_REQUEST);
    return;
  }

  // Unknown / programming error — do not leak internals.
  logger.error("Unhandled error", { error: err instanceof Error ? err.message : err, stack: err instanceof Error ? err.stack : undefined });
  sendError(
    res,
    "Internal server error",
    [],
    HTTP_STATUS.INTERNAL_SERVER_ERROR
  );
}

function isSyntaxError(err: unknown): boolean {
  return (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400 &&
    "body" in err
  );
}
