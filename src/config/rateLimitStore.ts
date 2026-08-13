import type { ClientRateLimitInfo, Options, Store } from "express-rate-limit";
import { cache } from "./cache";
import { logger } from "./logger";

const RESET_SUFFIX = ":reset";

/**
 * express-rate-limit Store backed by the shared cache abstraction
 * (Upstash Redis when `REDIS_URL` is set, otherwise in-process memory).
 *
 * One instance is created per limiter (each carries its own window length)
 * but every instance shares the same underlying Redis client/connection —
 * no duplicate Redis clients are created.
 *
 * A Redis outage never breaks requests: the store fails open (unlimited)
 * and logs at debug level, matching the fail-soft policy of `config/cache`.
 */
export class SharedCacheStore implements Store {
  private windowMs = 60_000;

  constructor(windowMs: number) {
    this.windowMs = windowMs;
  }

  init(options: Options): void {
    this.windowMs = options.windowMs;
  }

  async increment(key: string): Promise<ClientRateLimitInfo> {
    try {
      const resetFallback = new Date(Date.now() + this.windowMs);
      const totalHits = await cache.increment(key);
      if (totalHits <= 0) {
        return { totalHits: 0, resetTime: resetFallback };
      }
      if (totalHits === 1) {
        const ttlSeconds = Math.max(1, Math.ceil(this.windowMs / 1000));
        await cache.set(`${key}${RESET_SUFFIX}`, resetFallback.toISOString(), ttlSeconds);
        await cache.expire(key, ttlSeconds);
      }
      const raw = await cache.get(`${key}${RESET_SUFFIX}`);
      return {
        totalHits,
        resetTime: raw ? new Date(raw) : resetFallback,
      };
    } catch (err) {
      logger.debug("Rate limit increment failed — allowing request", {
        key,
        error: err instanceof Error ? err.message : err,
      });
      return { totalHits: 0, resetTime: new Date(Date.now() + this.windowMs) };
    }
  }

  async get(key: string): Promise<ClientRateLimitInfo | undefined> {
    try {
      const raw = await cache.get(key);
      const totalHits = raw ? Number(raw) : 0;
      if (totalHits <= 0) return undefined;
      const reset = await cache.get(`${key}${RESET_SUFFIX}`);
      return {
        totalHits,
        resetTime: reset ? new Date(reset) : undefined,
      };
    } catch (err) {
      logger.debug("Rate limit read failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
      return undefined;
    }
  }

  async decrement(key: string): Promise<void> {
    try {
      const raw = await cache.get(key);
      const current = raw ? Number(raw) : 0;
      if (current > 0) {
        await cache.increment(key, -1);
      }
    } catch (err) {
      logger.debug("Rate limit decrement failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
    }
  }

  async resetKey(key: string): Promise<void> {
    try {
      await cache.del(key);
      await cache.del(`${key}${RESET_SUFFIX}`);
    } catch (err) {
      logger.debug("Rate limit reset failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
    }
  }
}
