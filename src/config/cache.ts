/**
 * Cache abstraction.
 *
 * - When `REDIS_URL` (Upstash) is configured, uses Upstash Redis — shared
 *   across instances and persistent.
 * - Otherwise falls back to an in-process TTL cache. This is fine for a
 *   single instance and keeps local/test environments dependency-free.
 *
 * All calls are defensive: a Redis outage never breaks application requests.
 */
import { Redis } from "@upstash/redis";
import { env } from "./env";
import { logger } from "./logger";

class InMemoryCache {
  private readonly store = new Map<string, { value: string; expiresAt: number }>();
  private static readonly NEW_KEY_TTL_SECONDS = 24 * 60 * 60;

  get(key: string): string | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key: string, value: string, ttlSeconds: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    if (this.store.size > 1000) {
      const now = Date.now();
      for (const [k, v] of this.store) {
        if (v.expiresAt < now) this.store.delete(k);
      }
    }
  }

  del(key: string): void {
    this.store.delete(key);
  }

  /** Atomically increments a counter, creating it if it does not exist. Preserves any existing TTL. */
  increment(key: string, delta = 1): number {
    const entry = this.store.get(key);
    const live = entry && entry.expiresAt > Date.now();
    const next = (live ? Number(entry.value) : 0) + delta;
    this.store.set(key, {
      value: String(next),
      expiresAt: live
        ? entry.expiresAt
        : Date.now() + InMemoryCache.NEW_KEY_TTL_SECONDS * 1000,
    });
    return next;
  }

  /** Sets/resets the TTL of an existing key. */
  expire(key: string, ttlSeconds: number): void {
    const entry = this.store.get(key);
    if (!entry) return;
    entry.expiresAt = Date.now() + ttlSeconds * 1000;
  }
}

function createUpstashClient(): Redis | null {
  const raw = env.REDIS_URL;
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    let token: string | undefined;
    if (parsed.username) {
      token = decodeURIComponent(parsed.username);
      parsed.username = "";
      parsed.password = "";
    }
    if (!token) {
      logger.warn("REDIS_URL has no token; falling back to in-memory cache");
      return null;
    }
    return new Redis({ url: parsed.toString(), token });
  } catch (err) {
    logger.warn("Invalid REDIS_URL; falling back to in-memory cache", {
      error: err instanceof Error ? err.message : err,
    });
    return null;
  }
}

const upstash = createUpstashClient();
const memory = new InMemoryCache();

export const cache = {
  /** True when a real shared store (Upstash Redis) is available. */
  get enabled(): boolean {
    return upstash !== null;
  },

  async get(key: string): Promise<string | null> {
    try {
      return upstash ? await upstash.get(key) : memory.get(key);
    } catch (err) {
      logger.debug("Cache get failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
      return null;
    }
  },

  async set(key: string, value: string, ttlSeconds = env.CACHE_TTL_SECONDS): Promise<void> {
    try {
      if (upstash) await upstash.set(key, value, { ex: ttlSeconds });
      else memory.set(key, value, ttlSeconds);
    } catch (err) {
      logger.debug("Cache set failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  async del(key: string): Promise<void> {
    try {
      if (upstash) await upstash.del(key);
      else memory.del(key);
    } catch (err) {
      logger.debug("Cache del failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  /** Atomically increments a counter key. Used by the rate-limiting store. */
  async increment(key: string, delta = 1): Promise<number> {
    try {
      if (upstash) return await upstash.incrby(key, delta);
      return memory.increment(key, delta);
    } catch (err) {
      logger.debug("Cache increment failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
      return 0;
    }
  },

  /** Sets the TTL of an existing key in seconds. Used by the rate-limiting store. */
  async expire(key: string, ttlSeconds: number): Promise<void> {
    try {
      if (upstash) await upstash.expire(key, ttlSeconds);
      else memory.expire(key, ttlSeconds);
    } catch (err) {
      logger.debug("Cache expire failed", {
        key,
        error: err instanceof Error ? err.message : err,
      });
    }
  },

  /** Builds a namespaced cache key. */
  key(...parts: Array<string | number>): string {
    return ["voa", env.API_VERSION, ...parts].join(":");
  },
};
