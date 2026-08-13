/**
 * Error monitoring (Sentry).
 *
 * - When `SENTRY_DSN` is configured, the error handler reports exceptions and
 *   the request handler adds HTTP instrumentation.
 * - Otherwise both functions are no-ops.
 */
import * as Sentry from "@sentry/node";
import { env } from "./env";
import { logger } from "./logger";

export function initSentry(): void {
  if (!env.SENTRY_DSN) return;
  try {
    Sentry.init({
      dsn: env.SENTRY_DSN,
      environment: env.SENTRY_ENVIRONMENT ?? env.NODE_ENV,
      tracesSampleRate: 0.1,
    });
    logger.info("Sentry initialised");
  } catch (err) {
    logger.warn("Failed to initialise Sentry", {
      error: err instanceof Error ? err.message : err,
    });
  }
}

/** Reports an exception to Sentry when configured. */
export function captureError(err: unknown): void {
  if (!env.SENTRY_DSN) return;
  try {
    Sentry.captureException(err);
  } catch {
    /* ignore */
  }
}

export { Sentry };
