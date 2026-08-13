/**
 * Centralised, validated environment configuration.
 *
 * All environment variables are read once at boot and validated with Zod so the
 * application fails fast (with a clear message) instead of crashing later with
 * a cryptic runtime error.
 */
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  API_VERSION: z.string().default("v1"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  CLIENT_ORIGINS: z.string().default("http://localhost:3000"),
  ACCESS_TOKEN_SECRET: z.string().min(32, "ACCESS_TOKEN_SECRET must be at least 32 chars"),
  REFRESH_TOKEN_SECRET: z.string().min(32, "REFRESH_TOKEN_SECRET must be at least 32 chars"),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default("15m"),
  REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().default(30),
  EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES: z.coerce.number().int().positive().default(15),
  PASSWORD_RESET_TOKEN_EXPIRES_MINUTES: z.coerce.number().int().positive().default(60),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().default("Voices of Africa <no-reply@voicesofafrica.example>"),
  FRONTEND_URL: z.string().default("http://localhost:3000"),

  // --- Platform administrator (bootstrap account + moderation alerts) ---
  ADMIN_EMAIL: z.string().email("ADMIN_EMAIL must be a valid email").optional(),
  ADMIN_PASSWORD: z.string().min(8, "ADMIN_PASSWORD must be at least 8 chars").optional(),
  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  TRUST_PROXY: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  LOG_LEVEL: z
    .enum(["error", "warn", "info", "http", "verbose", "debug", "silly"])
    .default("info"),

  // --- Rate limiting (per-IP unless the limiter is authenticated-user scoped) ---
  RATE_LIMIT_GENERAL_MAX: z.coerce.number().int().positive().default(300),
  RATE_LIMIT_AUTH_MAX: z.coerce.number().int().positive().default(30),
  RATE_LIMIT_LOGIN_MAX: z.coerce.number().int().positive().default(5),
  RATE_LIMIT_REGISTER_MAX: z.coerce.number().int().positive().default(5),
  RATE_LIMIT_VERIFY_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_RESEND_MAX: z.coerce.number().int().positive().default(3),
  RATE_LIMIT_PASSWORD_RESET_MAX: z.coerce.number().int().positive().default(3),
  RATE_LIMIT_RESET_MAX: z.coerce.number().int().positive().default(5),
  RATE_LIMIT_STORY_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_COMMENT_MAX: z.coerce.number().int().positive().default(20),
  RATE_LIMIT_FOLLOW_MAX: z.coerce.number().int().positive().default(30),
  RATE_LIMIT_UPLOAD_MAX: z.coerce.number().int().positive().default(20),
  RATE_LIMIT_EMAIL_ACTION_MAX: z.coerce.number().int().positive().default(5),

  // --- File uploads (local disk fallback unless Cloudinary is configured) ---
  UPLOAD_DIR: z.string().default("uploads"),
  MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(10 * 1024 * 1024),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // --- Cache (Upstash Redis; falls back to in-memory when unset) ---
  REDIS_URL: z.string().optional(),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(60),

  // --- Search (Meilisearch; falls back to DB LIKE search when unset) ---
  MEILISEARCH_HOST: z.string().optional(),
  MEILISEARCH_API_KEY: z.string().optional(),

  // --- AI (OpenAI) ---
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),

  // --- Analytics (PostHog) ---
  POSTHOG_API_KEY: z.string().optional(),
  POSTHOG_HOST: z.string().default("https://us.i.posthog.com"),

  // --- Error monitoring (Sentry) ---
  SENTRY_DSN: z.string().optional(),
  SENTRY_ENVIRONMENT: z.string().optional(),

  // --- Logging (Better Stack / Logtail) ---
  BETTER_STACK_SOURCE_TOKEN: z.string().optional(),

  // --- Push notifications (OneSignal) ---
  ONESIGNAL_APP_ID: z.string().optional(),
  ONESIGNAL_REST_API_KEY: z.string().optional(),

  // --- SMS (Africa's Talking) ---
  AFRICAS_TALKING_USERNAME: z.string().optional(),
  AFRICAS_TALKING_API_KEY: z.string().optional(),
  AFRICAS_TALKING_FROM: z.string().optional(),

  // --- Background jobs (Trigger.dev; runs in-process when unset) ---
  TRIGGER_SECRET_KEY: z.string().optional(),
  TRIGGER_API_URL: z.string().default("https://cloud.trigger.dev"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error("❌ Invalid environment variables:");
  for (const issue of parsed.error.issues) {
    // eslint-disable-next-line no-console
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;

/** Parsed TiDB / MySQL connection details (used to build the Prisma driver adapter). */
export const dbConfig = (() => {
  const url = new URL(env.DATABASE_URL);
  return {
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ssl: true, // TiDB Cloud requires TLS
  };
})();

/** Allowed CORS origins. If the list contains "*", every origin is allowed. */
export const corsOrigins: string[] = env.CLIENT_ORIGINS.split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export const isProduction = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";
