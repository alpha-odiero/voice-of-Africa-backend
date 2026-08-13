import { HTTP_STATUS } from "../constants";

/**
 * Operational error with an HTTP status code.
 *
 * `isOperational` distinguishes expected errors (validation, bad auth, 404 …)
 * from unknown bugs so the error handler can decide whether to leak details.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errors?: Array<{ field?: string; message: string }>;

  constructor(
    message: string,
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    errors?: Array<{ field?: string; message: string }>,
    isOperational: boolean = true
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}
