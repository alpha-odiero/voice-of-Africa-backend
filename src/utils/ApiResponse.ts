import type { Response } from "express";
import { HTTP_STATUS } from "../constants";
import type { ApiError, ApiSuccess } from "../types";

/** Sends a standard success envelope: { success: true, message, data }. */
export function sendSuccess<T>(
  res: Response,
  message: string,
  data: T,
  statusCode: number = HTTP_STATUS.OK
): void {
  const body: ApiSuccess<T> = { success: true, message, data };
  res.status(statusCode).json(body);
}

export function sendCreated<T>(res: Response, message: string, data: T): void {
  sendSuccess(res, message, data, HTTP_STATUS.CREATED);
}

export function sendNoContent(res: Response): void {
  res.status(HTTP_STATUS.NO_CONTENT).send();
}

/** Sends a standard error envelope: { success: false, message, errors }. */
export function sendError(
  res: Response,
  message: string,
  errors: Array<{ field?: string; message: string }> = [],
  statusCode: number = HTTP_STATUS.BAD_REQUEST
): void {
  const body: ApiError = { success: false, message, errors };
  res.status(statusCode).json(body);
}
