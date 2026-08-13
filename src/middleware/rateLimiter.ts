import rateLimit, {
  ipKeyGenerator,
  type Options,
  type RateLimitRequestHandler,
} from "express-rate-limit";
import type { Request } from "express";
import { env, isTest } from "../config/env";
import { logger } from "../config/logger";
import { SharedCacheStore } from "../config/rateLimitStore";
import type { ApiError } from "../types";

const minutes = (n: number): number => n * 60 * 1000;
const hours = (n: number): number => n * 60 * 60 * 1000;

/** Relaxed limit when running under Jest so tests are deterministic. */
const relax = (n: number): number => (isTest ? 1_000_000 : n);

function message(message: string): ApiError {
  return { success: false, message, errors: [] };
}

/** IP-based key. `ipKeyGenerator` normalises IPv6 subnets like the built-in. */
function ipKey(name: string): (req: Request) => string {
  return (req) => `${name}:${ipKeyGenerator(req.ip ?? "unknown")}`;
}

/**
 * Authenticated-user key with an IP fallback. The authenticated identity is
 * the source of truth; a client-supplied id is never trusted.
 */
function userKey(name: string): (req: Request) => string {
  return (req) => {
    const id = req.user?.id;
    return id ? `${name}:user:${id}` : `${name}:ip:${ipKeyGenerator(req.ip ?? "unknown")}`;
  };
}

/**
 * IP + email key used by email-triggering endpoints. Bounds both how many
 * addresses a single client can hit and how often a single address is hit,
 * without ever revealing whether an address exists in the response.
 */
function emailKey(name: string): (req: Request) => string {
  return (req) => {
    const raw = (req.body as { email?: unknown } | undefined)?.email;
    const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
    return `${name}:${ipKeyGenerator(req.ip ?? "unknown")}:${email || "noemail"}`;
  };
}

interface CreateLimiterOptions {
  name: string;
  windowMs: number;
  limit: number;
  message: string;
  keyGenerator: (req: Request) => string;
  skipSuccessfulRequests?: boolean;
}

/**
 * Builds an express-rate-limit middleware sharing the Redis-backed store.
 * Kept public so tests can instantiate tight limiters directly.
 */
export function createRateLimiter(options: CreateLimiterOptions): RateLimitRequestHandler {
  const key = options.keyGenerator;
  return rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    keyGenerator: key,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: options.skipSuccessfulRequests ?? false,
    store: new SharedCacheStore(options.windowMs),
    handler: (req, res, _next, opts: Options) => {
      logger.warn("Rate limit exceeded", { path: req.originalUrl });
      res.status(opts.statusCode).json(message(options.message));
    },
  });
}

/** Global API limiter — protects every endpoint from abuse. */
export const generalLimiter = createRateLimiter({
  name: "general",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_GENERAL_MAX),
  keyGenerator: ipKey("general"),
  message: "Too many requests. Please try again later.",
});

/** Auth endpoints limiter (refresh, misc auth). */
export const authLimiter = createRateLimiter({
  name: "auth",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_AUTH_MAX),
  keyGenerator: ipKey("auth"),
  message: "Too many authentication attempts. Please try again later.",
});

/** Login limiter — counts failures only (successful logins are skipped). */
export const loginLimiter = createRateLimiter({
  name: "login",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_LOGIN_MAX),
  keyGenerator: ipKey("login"),
  skipSuccessfulRequests: true,
  message: "Too many login attempts. Please try again later.",
});

/** Registration limiter — per IP, per hour. */
export const registrationLimiter = createRateLimiter({
  name: "register",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_REGISTER_MAX),
  keyGenerator: ipKey("register"),
  message: "Too many registration attempts. Please try again later.",
});

/** Email-verification limiter — guards against verification-token guessing. */
export const verifyEmailLimiter = createRateLimiter({
  name: "verify",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_VERIFY_MAX),
  keyGenerator: ipKey("verify"),
  skipSuccessfulRequests: true,
  message: "Too many verification attempts. Please try again later.",
});

/** Resend-verification limiter — per IP + email, per hour. */
export const resendVerificationLimiter = createRateLimiter({
  name: "resend",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_RESEND_MAX),
  keyGenerator: emailKey("resend"),
  message: "Too many verification emails requested. Please try again later.",
});

/** Forgot-password limiter — per IP + email, per hour (anti-enumeration + anti-bombing). */
export const forgotPasswordLimiter = createRateLimiter({
  name: "forgot",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_PASSWORD_RESET_MAX),
  keyGenerator: emailKey("forgot"),
  message: "Too many reset requests. Please try again later.",
});

/** Password-reset submission limiter — guards against reset-token guessing. */
export const passwordResetLimiter = createRateLimiter({
  name: "reset",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_RESET_MAX),
  keyGenerator: ipKey("reset"),
  skipSuccessfulRequests: true,
  message: "Too many reset attempts. Please try again later.",
});

/** Story publishing limiter — per authenticated writer, per hour. */
export const storyPublishLimiter = createRateLimiter({
  name: "story",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_STORY_MAX),
  keyGenerator: userKey("story"),
  message: "You have reached the story publishing limit for this hour. Please try again later.",
});

/** Comment limiter — per authenticated user, per minute. */
export const commentLimiter = createRateLimiter({
  name: "comment",
  windowMs: minutes(1),
  limit: relax(env.RATE_LIMIT_COMMENT_MAX),
  keyGenerator: userKey("comment"),
  message: "You are commenting too quickly. Please wait a moment.",
});

/** Follow/unfollow limiter — per authenticated user, per minute. */
export const followLimiter = createRateLimiter({
  name: "follow",
  windowMs: minutes(1),
  limit: relax(env.RATE_LIMIT_FOLLOW_MAX),
  keyGenerator: userKey("follow"),
  message: "Too many follow actions. Please wait a moment.",
});

/** Image-upload limiter — per authenticated user, per hour. */
export const uploadLimiter = createRateLimiter({
  name: "upload",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_UPLOAD_MAX),
  keyGenerator: userKey("upload"),
  message: "You have reached the upload limit for this hour. Please try again later.",
});

/** Generic email-triggering action limiter — per authenticated user, per hour. */
export const emailActionLimiter = createRateLimiter({
  name: "email-action",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_EMAIL_ACTION_MAX),
  keyGenerator: userKey("email-action"),
  message: "Too many requests. Please try again later.",
});
