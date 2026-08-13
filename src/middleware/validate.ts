import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { sendError } from "../utils/ApiResponse";

type Source = "body" | "query" | "params";

/**
 * Validates a request field against a Zod schema.
 * On failure returns a 400 with the standard error envelope and a per-field
 * error list. On success the (coerced) value replaces the original field —
 * except for `query`, because Express 5 exposes `req.query` as a getter-only
 * property; validated query data is stored on `req.validatedQuery` instead.
 */
export function validate(schema: ZodType, source: Source = "body"): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "_",
        message: issue.message,
      }));
      sendError(res, "Validation failed", errors);
      return;
    }

    if (source === "query") {
      req.validatedQuery = result.data;
    } else {
      req[source] = result.data;
    }
    next();
  };
}
