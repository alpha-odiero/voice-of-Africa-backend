import express from "express";
import type { Request } from "express";
import { ipKeyGenerator } from "express-rate-limit";
import request from "supertest";
import { cache } from "../../src/config/cache";
import { createRateLimiter } from "../../src/middleware/rateLimiter";

const windowMs = 60_000;
// The shared cache is backed by Upstash Redis in this environment, so fixed
// key prefixes would leak counters between runs (keys live up to windowMs).
// Namespacing per process makes every run start from a clean slate.
const RUN_TOKEN = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
const resetKey = (name: string, key: string): string => `${name}:${RUN_TOKEN}:${key}`;

/**
 * Rate-limit tests use `createRateLimiter` with tight limits directly, because
 * the named limiters are relaxed (1,000,000) under Jest so existing tests stay
 * deterministic.
 */
describe("Rate limiting", () => {
  it("returns 429 with the API error envelope once an IP exceeds the limit", async () => {
    const limiter = createRateLimiter({
      name: "rl-test-ip",
      windowMs,
      limit: 3,
      keyGenerator: (req) => resetKey("rl-test-ip", ipKeyGenerator(req.ip ?? "unknown")),
      message: "Too many requests. Please try again later.",
    });
    const app = express();
    app.use(limiter);
    app.get("/", (_req, res) => res.status(200).json({ ok: true }));

    for (let i = 0; i < 3; i += 1) {
      const ok = await request(app).get("/");
      expect(ok.status).toBe(200);
    }
    const blocked = await request(app).get("/");
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      success: false,
      message: "Too many requests. Please try again later.",
      errors: [],
    });
  });

  it("skips successful requests when skipSuccessfulRequests is set", async () => {
    // The shared store decrements a successful request's hit only after the
    // response finishes (an async round trip), so a naive loop can race ahead
    // of the decrement. We poll the shared cache until the counter actually
    // drains before sending the next request.
    let lastKey = "";
    const keyGenerator = (req: Request): string => {
      lastKey = resetKey("rl-test-skip", ipKeyGenerator(req.ip ?? "unknown"));
      return lastKey;
    };
    const limiter = createRateLimiter({
      name: "rl-test-skip",
      windowMs,
      limit: 2,
      keyGenerator,
      message: "Limited",
      skipSuccessfulRequests: true,
    });
    const app = express();
    app.use(limiter);
    // Always succeeds — must never be blocked.
    app.get("/ok", (_req, res) => res.status(200).json({ ok: true }));
    // Always fails — failures count toward the limit.
    app.get("/fail", (_req, res) => res.status(400).json({ ok: false }));

    const waitDrained = async (): Promise<void> => {
      const deadline = Date.now() + 2000;
      while (Date.now() < deadline) {
        const value = await cache.get(lastKey);
        // Upstash may return the numeric 0, the in-memory store the string "0".
        if (value === null || value === undefined || Number(value) === 0) return;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      throw new Error(`counter ${lastKey} did not drain`);
    };

    for (let i = 0; i < 5; i += 1) {
      expect((await request(app).get("/ok")).status).toBe(200);
      await waitDrained();
    }
    for (let i = 0; i < 2; i += 1) {
      expect((await request(app).get("/fail")).status).toBe(400);
    }
    expect((await request(app).get("/fail")).status).toBe(429);
  });

  it("keys resend-style limiters by IP + email, not IP alone", async () => {
    const limiter = createRateLimiter({
      name: "rl-test-email",
      windowMs,
      limit: 2,
      keyGenerator: (req) => {
        const raw = (req.body as { email?: unknown }).email;
        const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
        return resetKey("rl-test-email", `${ipKeyGenerator(req.ip ?? "unknown")}:${email}`);
      },
      message: "Too many verification emails requested. Please try again later.",
    });
    const app = express();
    app.use(express.json());
    app.use(limiter);
    app.post("/resend", (_req, res) => res.status(200).json({ ok: true }));

    for (let i = 0; i < 2; i += 1) {
      expect((await request(app).post("/resend").send({ email: "a@test.com" })).status).toBe(200);
      expect((await request(app).post("/resend").send({ email: "b@test.com" })).status).toBe(200);
    }
    // Both emails from the same IP hit their own 2-request limit.
    expect((await request(app).post("/resend").send({ email: "a@test.com" })).status).toBe(429);
    expect((await request(app).post("/resend").send({ email: "b@test.com" })).status).toBe(429);
  });

  it("keys story-style limiters by authenticated user, so a shared IP is not blocked", async () => {
    const limiter = createRateLimiter({
      name: "rl-test-user",
      windowMs,
      limit: 2,
      keyGenerator: (req) => {
        const id = (req.user as { id?: string } | undefined)?.id;
        return id
          ? resetKey("rl-test-user", `user:${id}`)
          : resetKey("rl-test-user", `ip:${ipKeyGenerator(req.ip ?? "unknown")}`);
      },
      message: "You have reached the story publishing limit for this hour. Please try again later.",
    });

    const setUser = (id: string) => (_req: Request, res: express.Response, next: express.NextFunction) => {
      (_req as Request & { user?: { id: string; email: string; roles: string[]; sessionId: string | null } }).user = {
        id,
        email: `${id}@test.com`,
        roles: ["AUTHOR"],
        sessionId: "test-session",
      };
      next();
    };

    const app = express();
    app.get("/story", setUser("user-a"), limiter, (_req, res) => res.status(200).json({ ok: true }));

    for (let i = 0; i < 2; i += 1) {
      expect((await request(app).get("/story")).status).toBe(200);
    }
    expect((await request(app).get("/story")).status).toBe(429);

    // A different user behind the same IP (127.0.0.1) has its own bucket.
    const appB = express();
    appB.get("/story", setUser("user-b"), limiter, (_req, res) => res.status(200).json({ ok: true }));
    expect((await request(appB).get("/story")).status).toBe(200);
  });
});
