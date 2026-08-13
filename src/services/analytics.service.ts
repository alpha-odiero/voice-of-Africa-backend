/**
 * Product analytics (PostHog).
 *
 * - When `POSTHOG_API_KEY` is configured, events are captured (fire-and-forget).
 * - Otherwise tracking is a no-op.
 */
import { PostHog } from "posthog-node";
import { env } from "../config/env";
import { logger } from "../config/logger";

let posthog: PostHog | null = null;
if (env.POSTHOG_API_KEY) {
  try {
    posthog = new PostHog(env.POSTHOG_API_KEY, {
      host: env.POSTHOG_HOST,
      flushAt: 5,
      flushInterval: 1000,
    });
  } catch (err) {
    logger.warn("Failed to initialise PostHog", {
      error: err instanceof Error ? err.message : err,
    });
  }
}

export const analyticsService = {
  get enabled(): boolean {
    return posthog !== null;
  },

  /** Fire-and-forget event capture; never throws into request handling. */
  track(
    userId: string | undefined,
    event: string,
    properties?: Record<string, unknown>
  ): void {
    if (!posthog) return;
    try {
      posthog.capture({
        distinctId: userId ?? "anonymous",
        event,
        properties,
      });
    } catch (err) {
      logger.debug("PostHog capture failed", {
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  /** Flushes any buffered events (call during graceful shutdown). */
  async shutdown(): Promise<void> {
    if (!posthog) return;
    try {
      await posthog.shutdown();
    } catch {
      /* ignore */
    }
  },
};
