"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/app.ts
var import_node_path2 = __toESM(require("path"));
var import_compression = __toESM(require("compression"));
var import_cookie_parser = __toESM(require("cookie-parser"));
var import_cors = __toESM(require("cors"));
var import_express23 = __toESM(require("express"));
var import_helmet = __toESM(require("helmet"));

// src/config/swagger.ts
var import_swagger_jsdoc = __toESM(require("swagger-jsdoc"));
var import_swagger_ui_express = __toESM(require("swagger-ui-express"));

// src/config/env.ts
var import_config = require("dotenv/config");
var import_zod = require("zod");
var envSchema = import_zod.z.object({
  NODE_ENV: import_zod.z.enum(["development", "test", "production"]).default("development"),
  PORT: import_zod.z.coerce.number().int().positive().default(4e3),
  API_VERSION: import_zod.z.string().default("v1"),
  DATABASE_URL: import_zod.z.string().min(1, "DATABASE_URL is required"),
  CLIENT_ORIGINS: import_zod.z.string().default("http://localhost:3000"),
  ACCESS_TOKEN_SECRET: import_zod.z.string().min(32, "ACCESS_TOKEN_SECRET must be at least 32 chars"),
  REFRESH_TOKEN_SECRET: import_zod.z.string().min(32, "REFRESH_TOKEN_SECRET must be at least 32 chars"),
  ACCESS_TOKEN_EXPIRES_IN: import_zod.z.string().default("15m"),
  REFRESH_TOKEN_EXPIRES_DAYS: import_zod.z.coerce.number().int().positive().default(30),
  EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES: import_zod.z.coerce.number().int().positive().default(15),
  PASSWORD_RESET_TOKEN_EXPIRES_MINUTES: import_zod.z.coerce.number().int().positive().default(60),
  SMTP_HOST: import_zod.z.string().optional(),
  SMTP_PORT: import_zod.z.coerce.number().int().positive().default(587),
  SMTP_USER: import_zod.z.string().optional(),
  SMTP_PASS: import_zod.z.string().optional(),
  SMTP_FROM: import_zod.z.string().default("Voices of Africa <no-reply@voicesofafrica.example>"),
  FRONTEND_URL: import_zod.z.string().default("http://localhost:3000"),
  // --- Platform administrator (bootstrap account + moderation alerts) ---
  ADMIN_EMAIL: import_zod.z.string().email("ADMIN_EMAIL must be a valid email").optional(),
  ADMIN_PASSWORD: import_zod.z.string().min(8, "ADMIN_PASSWORD must be at least 8 chars").optional(),
  COOKIE_SECURE: import_zod.z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
  TRUST_PROXY: import_zod.z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
  LOG_LEVEL: import_zod.z.enum(["error", "warn", "info", "http", "verbose", "debug", "silly"]).default("info"),
  // --- Rate limiting (per-IP unless the limiter is authenticated-user scoped) ---
  RATE_LIMIT_GENERAL_MAX: import_zod.z.coerce.number().int().positive().default(300),
  RATE_LIMIT_AUTH_MAX: import_zod.z.coerce.number().int().positive().default(30),
  RATE_LIMIT_LOGIN_MAX: import_zod.z.coerce.number().int().positive().default(5),
  RATE_LIMIT_REGISTER_MAX: import_zod.z.coerce.number().int().positive().default(5),
  RATE_LIMIT_VERIFY_MAX: import_zod.z.coerce.number().int().positive().default(10),
  RATE_LIMIT_RESEND_MAX: import_zod.z.coerce.number().int().positive().default(3),
  RATE_LIMIT_PASSWORD_RESET_MAX: import_zod.z.coerce.number().int().positive().default(3),
  RATE_LIMIT_RESET_MAX: import_zod.z.coerce.number().int().positive().default(5),
  RATE_LIMIT_STORY_MAX: import_zod.z.coerce.number().int().positive().default(10),
  RATE_LIMIT_COMMENT_MAX: import_zod.z.coerce.number().int().positive().default(20),
  RATE_LIMIT_FOLLOW_MAX: import_zod.z.coerce.number().int().positive().default(30),
  RATE_LIMIT_UPLOAD_MAX: import_zod.z.coerce.number().int().positive().default(20),
  RATE_LIMIT_EMAIL_ACTION_MAX: import_zod.z.coerce.number().int().positive().default(5),
  // --- File uploads (local disk fallback unless Cloudinary is configured) ---
  UPLOAD_DIR: import_zod.z.string().default("uploads"),
  MAX_UPLOAD_BYTES: import_zod.z.coerce.number().int().positive().default(10 * 1024 * 1024),
  CLOUDINARY_CLOUD_NAME: import_zod.z.string().optional(),
  CLOUDINARY_API_KEY: import_zod.z.string().optional(),
  CLOUDINARY_API_SECRET: import_zod.z.string().optional(),
  // --- Cache (Upstash Redis; falls back to in-memory when unset) ---
  REDIS_URL: import_zod.z.string().optional(),
  CACHE_TTL_SECONDS: import_zod.z.coerce.number().int().positive().default(60),
  // --- Search (Meilisearch; falls back to DB LIKE search when unset) ---
  MEILISEARCH_HOST: import_zod.z.string().optional(),
  MEILISEARCH_API_KEY: import_zod.z.string().optional(),
  // --- AI (OpenAI) ---
  OPENAI_API_KEY: import_zod.z.string().optional(),
  OPENAI_MODEL: import_zod.z.string().default("gpt-4o-mini"),
  // --- Analytics (PostHog) ---
  POSTHOG_API_KEY: import_zod.z.string().optional(),
  POSTHOG_HOST: import_zod.z.string().default("https://us.i.posthog.com"),
  // --- Error monitoring (Sentry) ---
  SENTRY_DSN: import_zod.z.string().optional(),
  SENTRY_ENVIRONMENT: import_zod.z.string().optional(),
  // --- Logging (Better Stack / Logtail) ---
  BETTER_STACK_SOURCE_TOKEN: import_zod.z.string().optional(),
  // --- Push notifications (OneSignal) ---
  ONESIGNAL_APP_ID: import_zod.z.string().optional(),
  ONESIGNAL_REST_API_KEY: import_zod.z.string().optional(),
  // --- SMS (Africa's Talking) ---
  AFRICAS_TALKING_USERNAME: import_zod.z.string().optional(),
  AFRICAS_TALKING_API_KEY: import_zod.z.string().optional(),
  AFRICAS_TALKING_FROM: import_zod.z.string().optional(),
  // --- Background jobs (Trigger.dev; runs in-process when unset) ---
  TRIGGER_SECRET_KEY: import_zod.z.string().optional(),
  TRIGGER_API_URL: import_zod.z.string().default("https://cloud.trigger.dev")
});
var parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("\u274C Invalid environment variables:");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}
var env = parsed.data;
var dbConfig = (() => {
  const url = new URL(env.DATABASE_URL);
  return {
    host: url.hostname,
    port: Number(url.port || 4e3),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ssl: true
    // TiDB Cloud requires TLS
  };
})();
var corsOrigins = env.CLIENT_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean);
var isProduction = env.NODE_ENV === "production";
var isTest = env.NODE_ENV === "test";

// src/config/swagger.ts
var apiPrefix = `/api${env.API_VERSION ? `/${env.API_VERSION}` : ""}`;
var options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Voices of Africa API",
      version: "1.0.0",
      description: "REST API for Voices of Africa, a storytelling platform. Authentication module. Responses follow a unified envelope: `{ success, message, data }` on success and `{ success, message, errors }` on failure."
    },
    servers: [{ url: apiPrefix, description: "Local server" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" }
      }
    },
    tags: [
      { name: "Health", description: "Service health" },
      { name: "Auth", description: "Registration, authentication and account security" },
      { name: "Users", description: "Profile, avatar and authored stories" },
      { name: "Authors", description: "Public author profiles and story lists" },
      { name: "Stories", description: "Story CRUD, publishing, likes, bookmarks, moderation" },
      { name: "Chapters", description: "Chapter CRUD and publishing" },
      { name: "Comments", description: "Comment CRUD, likes, and reports" },
      { name: "Follows", description: "Following and follower relationships" },
      { name: "Categories", description: "Category browsing and management" },
      { name: "Tags", description: "Tag browsing and management" },
      { name: "Library", description: "Reading lists and reading progress" },
      { name: "Notifications", description: "In-app notifications and preferences" },
      { name: "Feed", description: "Personal story feed" },
      { name: "Search", description: "Story and author search" },
      { name: "CMS", description: "Public CMS pages" },
      { name: "Uploads", description: "Media uploads" },
      { name: "Analytics", description: "Writer dashboard analytics" },
      { name: "Admin", description: "Moderation and platform administration" }
    ]
  },
  apis: ["src/routes/v1/*.routes.ts"]
};
var swaggerSpec = (0, import_swagger_jsdoc.default)(options);

// src/middleware/errorHandler.ts
var import_multer2 = require("multer");

// generated/prisma/internal/class.ts
var runtime = __toESM(require("@prisma/client/runtime/client"));
var config = {
  "previewFeatures": [],
  "clientVersion": "7.9.1",
  "engineVersion": "e922089b7d7502aff4249d5da3420f6fa55fc6ad",
  "activeProvider": "mysql",
  "inlineSchema": '// Voices of Africa Storytelling Platform \u2014 Prisma Schema (MySQL / TiDB Cloud)\n// Provider: mysql. TiDB is MySQL-compatible. MySQL has no native UUID type,\n// so all IDs are VARCHAR(36) holding a UUID generated by Prisma Client.\n//\n// Referential actions use Prisma defaults (Restrict for required relations,\n// SetNull for optional) so MySQL does not trip over "multiple cascade paths"\n// (several FKs from the same table back to `users`).\n\ngenerator client {\n  provider     = "prisma-client"\n  output       = "../generated/prisma"\n  moduleFormat = "cjs"\n}\n\ndatasource db {\n  provider = "mysql"\n}\n\n// =============================================================================\n// Enums\n// =============================================================================\n\nenum StoryStatus {\n  DRAFT\n  SCHEDULED\n  PUBLISHED\n  ARCHIVED\n  // Moderation lifecycle: new values are appended so the MySQL enum storage\n  // indices of existing rows are preserved.\n  SUBMITTED\n  UNDER_REVIEW\n  APPROVED\n  REJECTED\n}\n\nenum StoryVisibility {\n  PUBLIC\n  UNLISTED\n  PRIVATE\n}\n\nenum NotificationType {\n  COMMENT\n  LIKE\n  BOOKMARK\n  FOLLOW\n  REPORT\n  SYSTEM\n  // Moderation + account + digest notifications (appended to preserve storage\n  // indices of existing rows).\n  AUTHOR_APPROVED\n  AUTHOR_REJECTED\n  STORY_APPROVED\n  STORY_REJECTED\n  STORY_REVISION_REQUESTED\n  STORY_SUBMITTED\n  WRITER_APPLICATION_SUBMITTED\n  STORY_TRENDING\n  STORY_LATEST\n  STORY_FEATURED\n  ACCOUNT_CREATED\n  ACCOUNT_UPDATED\n  PASSWORD_CHANGED\n  EMAIL_CHANGED\n  ADMIN_BROADCAST\n  // Story published automatically (writer submissions no longer wait for approval).\n  STORY_PUBLISHED\n}\n\nenum ReportStatus {\n  OPEN\n  REVIEWED\n  DISMISSED\n}\n\nenum ChapterStatus {\n  DRAFT\n  PUBLISHED\n}\n\nenum ReportReason {\n  SPAM\n  INAPPROPRIATE\n  HARASSMENT\n  PLAGIARISM\n  OTHER\n}\n\n// =============================================================================\n// Upgrade enums (moderation, discovery, digest, email, media)\n// =============================================================================\n\n/**\n * Purpose of an uploaded media asset (drives Cloudinary folder + usage).\n */\nenum MediaType {\n  PROFILE_IMAGE\n  STORY_COVER\n  STORY_CONTENT\n  GENERIC\n}\n\n/**\n * Lifecycle of a writer application.\n */\nenum WriterApplicationStatus {\n  PENDING\n  APPROVED\n  REJECTED\n  WITHDRAWN\n}\n\n/**\n * Auditable moderation actions applied to a story.\n */\nenum ModerationActionType {\n  SUBMITTED\n  APPROVED\n  REJECTED\n  REVISION_REQUESTED\n  PUBLISHED\n  UNPUBLISHED\n  HIDDEN\n  UNHIDDEN\n  DELETED\n}\n\n/**\n * Categorisation of outbound email for the email log.\n */\nenum EmailLogType {\n  VERIFICATION\n  PASSWORD_RESET\n  WRITER_APPROVED\n  WRITER_REJECTED\n  STORY_APPROVED\n  STORY_REJECTED\n  STORY_REVISION_REQUESTED\n  STORY_TRENDING\n  STORY_LATEST\n  STORY_FEATURED\n  ACCOUNT_CREATED\n  ACCOUNT_UPDATED\n  PASSWORD_CHANGED\n  EMAIL_CHANGED\n  ADMIN_MESSAGE\n  DAILY_DIGEST\n  WEEKLY_DIGEST\n  STORY_SUBMITTED\n  STORY_PUBLISHED\n}\n\n/**\n * Delivery state of a logged email.\n */\nenum EmailStatus {\n  QUEUED\n  SENT\n  FAILED\n}\n\nenum DigestType {\n  DAILY\n  WEEKLY\n}\n\nenum DigestStatus {\n  SUCCESS\n  PARTIAL\n  FAILED\n}\n\n// =============================================================================\n// Model: User\n// The identity record. One row per human who can log in to the platform.\n// =============================================================================\nmodel User {\n  id                  String    @id @default(uuid()) @db.VarChar(36)\n  email               String    @unique @db.VarChar(320)\n  passwordHash        String\n  isEmailVerified     Boolean   @default(false)\n  isActive            Boolean   @default(true)\n  lastLoginAt         DateTime?\n  failedLoginAttempts Int       @default(0)\n  lockedUntil         DateTime?\n  createdAt           DateTime  @default(now())\n  updatedAt           DateTime  @updatedAt\n  deletedAt           DateTime?\n\n  profile Profile? // 1:1\n\n  userRoles               UserRole[]\n  sessions                Session[]\n  emailVerificationTokens EmailVerificationToken[]\n  passwordResetTokens     PasswordResetToken[]\n  uploadedMedia           Media[]\n  notificationPreference  NotificationPreference?\n\n  authoredStories Story[] @relation("StoryAuthor") // 1:M\n  storiesCreated  Story[] @relation("StoryCreatedBy") // 1:M\n  storiesUpdated  Story[] @relation("StoryUpdatedBy") // 1:M\n  storiesDeleted  Story[] @relation("StoryDeletedBy") // 1:M\n  storiesReviewed Story[] @relation("StoryReviewedBy") // 1:M (moderation decisions)\n\n  comments         Comment[]\n  storyLikes       StoryLike[]\n  bookmarks        Bookmark[]\n  readingHistories ReadingHistory[]\n\n  followers Follow[] @relation("FollowFollower") // 1:M (self-relation, join table)\n  following Follow[] @relation("FollowFollowing") // 1:M (self-relation, join table)\n\n  commentLikes CommentLike[]\n  readingLists ReadingList[]\n\n  cmsPagesUpdated CmsPage[] @relation("CmsPageUpdater") // 1:M\n\n  receivedNotifications Notification[] @relation("NotificationRecipient") // 1:M\n  sentNotifications     Notification[] @relation("NotificationSender") // 1:M\n\n  reportsMade     StoryReport[] @relation("ReportReporter") // 1:M\n  reportsReviewed StoryReport[] @relation("ReportReviewer") // 1:M\n\n  auditLogs       AuditLog[] // 1:M\n  settingsUpdated SystemSetting[] // 1:M\n\n  // --- Moderation + writer applications + digests + email preferences ---\n  writerApplications   WriterApplication[] @relation("WriterApplicationApplicant") // 1:M\n  reviewedApplications WriterApplication[] @relation("WriterApplicationReviewer") // 1:M\n  moderationActions    ModerationAction[]  @relation("ModerationActionModerator") // 1:M\n  featuredAuthorRows   FeaturedAuthor[]    @relation("FeaturedAuthorAuthor") // 1:M\n  featuredByCurator    FeaturedAuthor[]    @relation("FeaturedAuthorCurator") // 1:M\n  emailLogs            EmailLog[]          @relation("EmailLogRecipient") // 1:M\n  emailPreference      EmailPreference? // 1:1\n\n  @@map("users")\n}\n\n// =============================================================================\n// Model: Profile\n// One-to-one public identity with User.\n// =============================================================================\nmodel Profile {\n  id            String    @id @default(uuid()) @db.VarChar(36)\n  userId        String    @unique @db.VarChar(36)\n  displayName   String?   @db.VarChar(120)\n  username      String    @unique @db.VarChar(50)\n  bio           String?   @db.Text\n  avatarMediaId String?   @db.VarChar(36)\n  websiteUrl    String?   @db.Text\n  location      String?   @db.VarChar(160)\n  createdAt     DateTime  @default(now())\n  updatedAt     DateTime  @updatedAt\n  deletedAt     DateTime?\n\n  user        User   @relation(fields: [userId], references: [id], onDelete: Cascade)\n  avatarMedia Media? @relation(fields: [avatarMediaId], references: [id])\n\n  @@map("profiles")\n}\n\n// =============================================================================\n// Model: Role\n// Lookup table of permission buckets (USER, AUTHOR, MODERATOR, ADMIN).\n// =============================================================================\nmodel Role {\n  id          String   @id @default(uuid()) @db.VarChar(36)\n  name        String   @unique @db.VarChar(80)\n  description String?  @db.Text\n  createdAt   DateTime @default(now())\n  updatedAt   DateTime @updatedAt\n\n  userRoles UserRole[]\n\n  @@map("roles")\n}\n\n// =============================================================================\n// Model: UserRole\n// Join table between User and Role (M:N).\n// =============================================================================\nmodel UserRole {\n  id     String @id @default(uuid()) @db.VarChar(36)\n  userId String @db.VarChar(36)\n  roleId String @db.VarChar(36)\n  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)\n  role   Role   @relation(fields: [roleId], references: [id], onDelete: Cascade)\n\n  @@unique([userId, roleId])\n  @@map("userRoles")\n}\n\n// =============================================================================\n// Model: Session\n// Long-lived refresh-token session. Tokens are stored hashed (SHA-256).\n// =============================================================================\nmodel Session {\n  id               String    @id @default(uuid()) @db.VarChar(36)\n  userId           String    @db.VarChar(36)\n  refreshTokenHash String    @db.VarChar(64)\n  ipAddress        String?   @db.VarChar(45)\n  userAgent        String?   @db.VarChar(500)\n  expiresAt        DateTime\n  lastUsedAt       DateTime  @default(now())\n  revokedAt        DateTime?\n  createdAt        DateTime  @default(now())\n  updatedAt        DateTime  @updatedAt\n  user             User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@index([userId])\n  @@index([refreshTokenHash])\n  @@map("sessions")\n}\n\n// =============================================================================\n// Model: EmailVerificationToken\n// Single-use tokens for confirming an email address.\n// =============================================================================\nmodel EmailVerificationToken {\n  id         String    @id @default(uuid()) @db.VarChar(36)\n  userId     String    @db.VarChar(36)\n  tokenHash  String    @unique @db.VarChar(64)\n  expiresAt  DateTime\n  consumedAt DateTime?\n  createdAt  DateTime  @default(now())\n  user       User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@index([userId])\n  @@map("emailVerificationTokens")\n}\n\n// =============================================================================\n// Model: PasswordResetToken\n// Single-use tokens for resetting a password.\n// =============================================================================\nmodel PasswordResetToken {\n  id         String    @id @default(uuid()) @db.VarChar(36)\n  userId     String    @db.VarChar(36)\n  tokenHash  String    @unique @db.VarChar(64)\n  expiresAt  DateTime\n  consumedAt DateTime?\n  createdAt  DateTime  @default(now())\n  user       User      @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@index([userId])\n  @@map("passwordResetTokens")\n}\n\n// =============================================================================\n// Model: Media\n// Uploaded file records (local disk fallback or Cloudinary).\n// =============================================================================\nmodel Media {\n  id           String    @id @default(uuid()) @db.VarChar(36)\n  uploadedBy   String    @db.VarChar(36)\n  publicId     String?   @db.VarChar(255)\n  url          String    @db.VarChar(2048)\n  resourceType String?   @db.VarChar(50)\n  type         MediaType @default(GENERIC)\n  format       String?   @db.VarChar(20)\n  width        Int?\n  height       Int?\n  bytes        Int?\n  createdAt    DateTime  @default(now())\n  updatedAt    DateTime  @updatedAt\n  deletedAt    DateTime?\n\n  uploader       User      @relation(fields: [uploadedBy], references: [id])\n  profileAvatars Profile[]\n  storyCovers    Story[]\n\n  @@index([uploadedBy])\n  @@map("media")\n}\n\n// =============================================================================\n// Model: Story\n// The core content object of the platform.\n// =============================================================================\nmodel Story {\n  id                 String          @id @default(uuid()) @db.VarChar(36)\n  authorId           String          @db.VarChar(36)\n  createdBy          String          @db.VarChar(36)\n  updatedBy          String?         @db.VarChar(36)\n  title              String          @db.VarChar(255)\n  slug               String          @unique @db.VarChar(300)\n  subtitle           String?         @db.VarChar(500)\n  content            String          @db.LongText\n  plainTextContent   String?         @db.LongText\n  excerpt            String?         @db.VarChar(1000)\n  coverMediaId       String?         @db.VarChar(36)\n  categoryId         String?         @db.VarChar(36)\n  subcategoryId      String?         @db.VarChar(36)\n  status             StoryStatus     @default(DRAFT)\n  visibility         StoryVisibility @default(PUBLIC)\n  scheduledFor       DateTime?\n  publishedAt        DateTime?\n  readingTimeMinutes Int             @default(1)\n  wordCount          Int             @default(0)\n  viewCount          Int             @default(0)\n  likeCount          Int             @default(0)\n  bookmarkCount      Int             @default(0)\n  commentCount       Int             @default(0)\n  isHidden           Boolean         @default(false)\n  featured           Boolean         @default(false)\n  submittedAt        DateTime?\n  approvedAt         DateTime?\n  rejectionReason    String?         @db.Text\n  reviewedAt         DateTime? // when a moderator/admin made the last decision\n  reviewedBy         String?         @db.VarChar(36)\n  deletedAt          DateTime?\n  deletedBy          String?         @db.VarChar(36)\n  deletionReason     String?         @db.Text\n  createdAt          DateTime        @default(now())\n  updatedAt          DateTime        @updatedAt\n\n  author   User   @relation("StoryAuthor", fields: [authorId], references: [id])\n  creator  User   @relation("StoryCreatedBy", fields: [createdBy], references: [id])\n  updater  User?  @relation("StoryUpdatedBy", fields: [updatedBy], references: [id])\n  deleter  User?  @relation("StoryDeletedBy", fields: [deletedBy], references: [id])\n  reviewer User?  @relation("StoryReviewedBy", fields: [reviewedBy], references: [id])\n  cover    Media? @relation(fields: [coverMediaId], references: [id])\n\n  categories Category[] @relation("StoryCategories")\n  tags       Tag[]      @relation("StoryTags")\n\n  category    Category?    @relation("StoryPrimaryCategory", fields: [categoryId], references: [id])\n  subcategory Subcategory? @relation(fields: [subcategoryId], references: [id])\n\n  comments          Comment[]\n  storyLikes        StoryLike[]\n  bookmarks         Bookmark[]\n  readingHistory    ReadingHistory[]\n  readingListItems  ReadingListItem[]\n  chapters          Chapter[]\n  reports           StoryReport[]\n  moderationActions ModerationAction[]\n\n  @@index([authorId])\n  @@index([status, publishedAt])\n  @@index([status, submittedAt])\n  @@index([publishedAt])\n  @@index([createdAt])\n  @@index([categoryId])\n  @@map("stories")\n}\n\n// =============================================================================\n// Model: Category\n// Top-level story category. A story picks one primary category via\n// `Story.categoryId` (in addition to the historical M:N `categories` join) and\n// may optionally belong to one of the category\'s `Subcategory` rows.\n// =============================================================================\nmodel Category {\n  id          String   @id @default(uuid()) @db.VarChar(36)\n  name        String   @unique @db.VarChar(80)\n  slug        String   @unique @db.VarChar(100)\n  description String?  @db.Text\n  icon        String?  @db.VarChar(64)\n  createdAt   DateTime @default(now())\n  updatedAt   DateTime @updatedAt\n\n  stories           Story[]       @relation("StoryCategories")\n  storiesByCategory Story[]       @relation("StoryPrimaryCategory")\n  subcategories     Subcategory[]\n\n  @@map("categories")\n}\n\n// =============================================================================\n// Model: Subcategory\n// A second-level topic within a Category. Slugs/names are unique per parent so\n// the same label can exist under different categories.\n// =============================================================================\nmodel Subcategory {\n  id          String   @id @default(uuid()) @db.VarChar(36)\n  categoryId  String   @db.VarChar(36)\n  name        String   @db.VarChar(80)\n  slug        String   @db.VarChar(100)\n  description String?  @db.Text\n  icon        String?  @db.VarChar(64)\n  createdAt   DateTime @default(now())\n  updatedAt   DateTime @updatedAt\n\n  category Category @relation(fields: [categoryId], references: [id])\n  stories  Story[]\n\n  @@unique([categoryId, name])\n  @@unique([categoryId, slug])\n  @@index([categoryId])\n  @@map("subcategories")\n}\n\n// =============================================================================\n// Model: Tag\n// Story tag (M:N with Story via implicit join table).\n// =============================================================================\nmodel Tag {\n  id        String   @id @default(uuid()) @db.VarChar(36)\n  name      String   @unique @db.VarChar(50)\n  slug      String   @unique @db.VarChar(60)\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  stories Story[] @relation("StoryTags")\n\n  @@map("tags")\n}\n\n// =============================================================================\n// Model: Comment\n// Nested comments on stories (one level of replies via self-relation).\n// =============================================================================\nmodel Comment {\n  id        String    @id @default(uuid()) @db.VarChar(36)\n  storyId   String    @db.VarChar(36)\n  authorId  String    @db.VarChar(36)\n  parentId  String?   @db.VarChar(36)\n  content   String    @db.Text\n  editedAt  DateTime?\n  isHidden  Boolean   @default(false)\n  deletedAt DateTime?\n  createdAt DateTime  @default(now())\n  updatedAt DateTime  @updatedAt\n\n  story   Story         @relation(fields: [storyId], references: [id])\n  author  User          @relation(fields: [authorId], references: [id])\n  parent  Comment?      @relation("CommentReplies", fields: [parentId], references: [id])\n  replies Comment[]     @relation("CommentReplies")\n  likes   CommentLike[]\n  reports StoryReport[]\n\n  @@index([storyId, parentId])\n  @@index([authorId])\n  @@map("comments")\n}\n\n// =============================================================================\n// Model: StoryLike\n// M:N like relation between User and Story.\n// =============================================================================\nmodel StoryLike {\n  id        String   @id @default(uuid()) @db.VarChar(36)\n  storyId   String   @db.VarChar(36)\n  userId    String   @db.VarChar(36)\n  createdAt DateTime @default(now())\n\n  story Story @relation(fields: [storyId], references: [id])\n  user  User  @relation(fields: [userId], references: [id])\n\n  @@unique([storyId, userId])\n  @@index([storyId])\n  @@index([userId])\n  @@map("storyLikes")\n}\n\n// =============================================================================\n// Model: Bookmark\n// M:N bookmark relation between User and Story.\n// =============================================================================\nmodel Bookmark {\n  id        String   @id @default(uuid()) @db.VarChar(36)\n  storyId   String   @db.VarChar(36)\n  userId    String   @db.VarChar(36)\n  createdAt DateTime @default(now())\n\n  story Story @relation(fields: [storyId], references: [id])\n  user  User  @relation(fields: [userId], references: [id])\n\n  @@unique([storyId, userId])\n  @@index([storyId])\n  @@index([userId])\n  @@map("bookmarks")\n}\n\n// =============================================================================\n// Model: ReadingHistory\n// Per-user reading progress on a story.\n// =============================================================================\nmodel ReadingHistory {\n  id              String   @id @default(uuid()) @db.VarChar(36)\n  userId          String   @db.VarChar(36)\n  storyId         String   @db.VarChar(36)\n  progressPercent Int      @default(0)\n  readCount       Int      @default(1)\n  lastReadAt      DateTime @default(now())\n  createdAt       DateTime @default(now())\n\n  user  User  @relation(fields: [userId], references: [id])\n  story Story @relation(fields: [storyId], references: [id])\n\n  @@unique([userId, storyId])\n  @@index([userId])\n  @@index([storyId])\n  @@map("readingHistory")\n}\n\n// =============================================================================\n// Model: Follow\n// Self-relation join table for "user X follows user Y".\n// =============================================================================\nmodel Follow {\n  id          String   @id @default(uuid()) @db.VarChar(36)\n  followerId  String   @db.VarChar(36)\n  followingId String   @db.VarChar(36)\n  createdAt   DateTime @default(now())\n\n  follower  User @relation("FollowFollower", fields: [followerId], references: [id])\n  following User @relation("FollowFollowing", fields: [followingId], references: [id])\n\n  @@unique([followerId, followingId])\n  @@index([followingId])\n  @@index([followerId])\n  @@map("follows")\n}\n\n// =============================================================================\n// Model: Notification\n// In-app notification (optionally pushed via OneSignal / email).\n// =============================================================================\nmodel Notification {\n  id          String           @id @default(uuid()) @db.VarChar(36)\n  recipientId String           @db.VarChar(36)\n  senderId    String?          @db.VarChar(36)\n  type        NotificationType @default(SYSTEM)\n  title       String           @db.VarChar(255)\n  body        String?          @db.VarChar(2000)\n  data        Json?\n  readAt      DateTime?\n  createdAt   DateTime         @default(now())\n\n  recipient User  @relation("NotificationRecipient", fields: [recipientId], references: [id])\n  sender    User? @relation("NotificationSender", fields: [senderId], references: [id])\n\n  @@index([recipientId, readAt])\n  @@index([senderId])\n  @@map("notifications")\n}\n\n// =============================================================================\n// Model: NotificationPreference\n// Per-user notification delivery preferences.\n// =============================================================================\nmodel NotificationPreference {\n  id            String   @id @default(uuid()) @db.VarChar(36)\n  userId        String   @unique @db.VarChar(36)\n  inAppEnabled  Boolean  @default(true)\n  emailEnabled  Boolean  @default(false)\n  pushEnabled   Boolean  @default(false)\n  commentNotifs Boolean  @default(true)\n  likeNotifs    Boolean  @default(true)\n  followNotifs  Boolean  @default(true)\n  systemNotifs  Boolean  @default(true)\n  createdAt     DateTime @default(now())\n  updatedAt     DateTime @updatedAt\n\n  user User @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@map("notificationPreferences")\n}\n\n// =============================================================================\n// Model: StoryReport\n// Moderation reports raised against a story.\n// =============================================================================\nmodel StoryReport {\n  id          String       @id @default(uuid()) @db.VarChar(36)\n  reporterId  String       @db.VarChar(36)\n  storyId     String       @db.VarChar(36)\n  commentId   String?      @db.VarChar(36)\n  reason      ReportReason @default(OTHER)\n  description String?      @db.Text\n  status      ReportStatus @default(OPEN)\n  reviewedBy  String?      @db.VarChar(36)\n  reviewedAt  DateTime?\n  createdAt   DateTime     @default(now())\n\n  reporter User     @relation("ReportReporter", fields: [reporterId], references: [id])\n  reviewer User?    @relation("ReportReviewer", fields: [reviewedBy], references: [id])\n  story    Story    @relation(fields: [storyId], references: [id])\n  comment  Comment? @relation(fields: [commentId], references: [id])\n\n  @@index([status])\n  @@index([storyId])\n  @@index([commentId])\n  @@map("storyReports")\n}\n\n// =============================================================================\n// Model: AuditLog\n// Append-only trail of significant user actions (admin/security events).\n// =============================================================================\nmodel AuditLog {\n  id           String   @id @default(uuid()) @db.VarChar(36)\n  userId       String   @db.VarChar(36)\n  action       String   @db.VarChar(100)\n  resourceType String?  @db.VarChar(50)\n  resourceId   String?  @db.VarChar(36)\n  metadata     Json?\n  ipAddress    String?  @db.VarChar(45)\n  createdAt    DateTime @default(now())\n\n  user User @relation(fields: [userId], references: [id])\n\n  @@index([userId])\n  @@index([resourceType, resourceId])\n  @@map("auditLogs")\n}\n\n// =============================================================================\n// Model: SystemSetting\n// Key/value runtime configuration managed by admins.\n// =============================================================================\nmodel SystemSetting {\n  id        String   @id @default(uuid()) @db.VarChar(36)\n  key       String   @unique @db.VarChar(100)\n  value     String   @db.Text\n  updatedBy String   @db.VarChar(36)\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  user User @relation(fields: [updatedBy], references: [id])\n\n  @@map("systemSettings")\n}\n\n// =============================================================================\n// Model: Chapter\n// Optional chapter structure inside a story. Stories keep a single `content`\n// field; chapters are an additional way to lay out long-form work.\n// =============================================================================\nmodel Chapter {\n  id          String        @id @default(uuid()) @db.VarChar(36)\n  storyId     String        @db.VarChar(36)\n  title       String        @db.VarChar(255)\n  content     String        @db.LongText\n  wordCount   Int           @default(0)\n  status      ChapterStatus @default(DRAFT)\n  publishedAt DateTime?\n  order       Int           @default(1)\n  createdAt   DateTime      @default(now())\n  updatedAt   DateTime      @updatedAt\n\n  story Story @relation(fields: [storyId], references: [id], onDelete: Cascade)\n\n  @@index([storyId])\n  @@map("chapters")\n}\n\n// =============================================================================\n// Model: CommentLike\n// M:N like relation between User and Comment.\n// =============================================================================\nmodel CommentLike {\n  id        String   @id @default(uuid()) @db.VarChar(36)\n  commentId String   @db.VarChar(36)\n  userId    String   @db.VarChar(36)\n  createdAt DateTime @default(now())\n\n  comment Comment @relation(fields: [commentId], references: [id], onDelete: Cascade)\n  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@unique([commentId, userId])\n  @@index([userId])\n  @@map("commentLikes")\n}\n\n// =============================================================================\n// Model: ReadingList\n// A user-curated collection of stories.\n// =============================================================================\nmodel ReadingList {\n  id          String   @id @default(uuid()) @db.VarChar(36)\n  userId      String   @db.VarChar(36)\n  name        String   @db.VarChar(120)\n  description String?  @db.Text\n  isPrivate   Boolean  @default(true)\n  createdAt   DateTime @default(now())\n  updatedAt   DateTime @updatedAt\n\n  user  User              @relation(fields: [userId], references: [id], onDelete: Cascade)\n  items ReadingListItem[]\n\n  @@index([userId])\n  @@map("readingLists")\n}\n\n// =============================================================================\n// Model: ReadingListItem\n// Join table between ReadingList and Story.\n// =============================================================================\nmodel ReadingListItem {\n  id      String   @id @default(uuid()) @db.VarChar(36)\n  listId  String   @db.VarChar(36)\n  storyId String   @db.VarChar(36)\n  addedAt DateTime @default(now())\n\n  list  ReadingList @relation(fields: [listId], references: [id], onDelete: Cascade)\n  story Story       @relation(fields: [storyId], references: [id], onDelete: Cascade)\n\n  @@unique([listId, storyId])\n  @@index([storyId])\n  @@map("readingListItems")\n}\n\n// =============================================================================\n// Model: CmsPage\n// Free-form website content pages (About, Guidelines, Privacy, \u2026).\n// =============================================================================\nmodel CmsPage {\n  id        String   @id @default(uuid()) @db.VarChar(36)\n  slug      String   @unique @db.VarChar(120)\n  title     String   @db.VarChar(255)\n  content   String   @db.LongText\n  published Boolean  @default(false)\n  updatedBy String?  @db.VarChar(36)\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n\n  updater User? @relation("CmsPageUpdater", fields: [updatedBy], references: [id])\n\n  @@map("cmsPages")\n}\n\n// =============================================================================\n// Model: WriterApplication\n// A user\'s request to be promoted to AUTHOR. One pending application per user\n// is enforced in the service layer; rejected/withdrawn applications may be\n// resubmitted with a new row.\n// =============================================================================\nmodel WriterApplication {\n  id           String                  @id @default(uuid()) @db.VarChar(36)\n  userId       String                  @db.VarChar(36)\n  message      String?                 @db.Text\n  portfolioUrl String?                 @db.VarChar(2048)\n  status       WriterApplicationStatus @default(PENDING)\n  reviewedBy   String?                 @db.VarChar(36)\n  reviewNote   String?                 @db.Text\n  reviewedAt   DateTime?\n  createdAt    DateTime                @default(now())\n  updatedAt    DateTime                @updatedAt\n\n  applicant User  @relation("WriterApplicationApplicant", fields: [userId], references: [id], onDelete: Cascade)\n  reviewer  User? @relation("WriterApplicationReviewer", fields: [reviewedBy], references: [id])\n\n  @@index([userId])\n  @@index([status])\n  @@index([reviewedBy])\n  @@map("writerApplications")\n}\n\n// =============================================================================\n// Model: ModerationAction\n// Append-only history of moderation decisions applied to a story.\n// =============================================================================\nmodel ModerationAction {\n  id          String               @id @default(uuid()) @db.VarChar(36)\n  storyId     String               @db.VarChar(36)\n  moderatorId String               @db.VarChar(36)\n  action      ModerationActionType\n  note        String?              @db.Text\n  createdAt   DateTime             @default(now())\n\n  story     Story @relation(fields: [storyId], references: [id], onDelete: Cascade)\n  moderator User  @relation("ModerationActionModerator", fields: [moderatorId], references: [id])\n\n  @@index([storyId])\n  @@index([moderatorId])\n  @@map("moderationActions")\n}\n\n// =============================================================================\n// Model: FeaturedAuthor\n// Author curation \u2014 used by the admin team and surfaced on discovery pages.\n// =============================================================================\nmodel FeaturedAuthor {\n  id         String    @id @default(uuid()) @db.VarChar(36)\n  authorId   String    @db.VarChar(36)\n  featuredBy String    @db.VarChar(36)\n  reason     String?   @db.Text\n  startsAt   DateTime  @default(now())\n  endsAt     DateTime?\n  isActive   Boolean   @default(true)\n  createdAt  DateTime  @default(now())\n  updatedAt  DateTime  @updatedAt\n\n  author  User @relation("FeaturedAuthorAuthor", fields: [authorId], references: [id])\n  curator User @relation("FeaturedAuthorCurator", fields: [featuredBy], references: [id])\n\n  @@index([authorId])\n  @@index([isActive])\n  @@map("featuredAuthors")\n}\n\n// =============================================================================\n// Model: EmailLog\n// Append-only record of every outbound email for audit and debugging.\n// =============================================================================\nmodel EmailLog {\n  id          String       @id @default(uuid()) @db.VarChar(36)\n  recipientId String?      @db.VarChar(36)\n  email       String       @db.VarChar(320)\n  subject     String       @db.VarChar(255)\n  type        EmailLogType\n  status      EmailStatus  @default(QUEUED)\n  error       String?      @db.Text\n  sentAt      DateTime?\n  createdAt   DateTime     @default(now())\n\n  recipient User? @relation("EmailLogRecipient", fields: [recipientId], references: [id])\n\n  @@index([recipientId])\n  @@index([type, createdAt])\n  @@map("emailLogs")\n}\n\n// =============================================================================\n// Model: EmailPreference\n// Per-user opt-in/out controls for the discovery + digest emails.\n// =============================================================================\nmodel EmailPreference {\n  id            String   @id @default(uuid()) @db.VarChar(36)\n  userId        String   @unique @db.VarChar(36)\n  dailyTrending Boolean  @default(true)\n  weeklyDigest  Boolean  @default(true)\n  latestStories Boolean  @default(true)\n  authorUpdates Boolean  @default(true)\n  systemEmails  Boolean  @default(true)\n  createdAt     DateTime @default(now())\n  updatedAt     DateTime @updatedAt\n\n  user User @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@map("emailPreferences")\n}\n\n// =============================================================================\n// Model: DigestLog\n// Records each digest generation run and its outcome.\n// =============================================================================\nmodel DigestLog {\n  id             String       @id @default(uuid()) @db.VarChar(36)\n  type           DigestType\n  periodStart    DateTime\n  periodEnd      DateTime\n  recipientCount Int          @default(0)\n  emailCount     Int          @default(0)\n  status         DigestStatus @default(SUCCESS)\n  error          String?      @db.Text\n  createdAt      DateTime     @default(now())\n\n  @@index([type, createdAt])\n  @@map("digestLogs")\n}\n',
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config.runtimeDataModel = JSON.parse('{"models":{"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"passwordHash","kind":"scalar","type":"String"},{"name":"isEmailVerified","kind":"scalar","type":"Boolean"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"lastLoginAt","kind":"scalar","type":"DateTime"},{"name":"failedLoginAttempts","kind":"scalar","type":"Int"},{"name":"lockedUntil","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"profile","kind":"object","type":"Profile","relationName":"ProfileToUser"},{"name":"userRoles","kind":"object","type":"UserRole","relationName":"UserToUserRole"},{"name":"sessions","kind":"object","type":"Session","relationName":"SessionToUser"},{"name":"emailVerificationTokens","kind":"object","type":"EmailVerificationToken","relationName":"EmailVerificationTokenToUser"},{"name":"passwordResetTokens","kind":"object","type":"PasswordResetToken","relationName":"PasswordResetTokenToUser"},{"name":"uploadedMedia","kind":"object","type":"Media","relationName":"MediaToUser"},{"name":"notificationPreference","kind":"object","type":"NotificationPreference","relationName":"NotificationPreferenceToUser"},{"name":"authoredStories","kind":"object","type":"Story","relationName":"StoryAuthor"},{"name":"storiesCreated","kind":"object","type":"Story","relationName":"StoryCreatedBy"},{"name":"storiesUpdated","kind":"object","type":"Story","relationName":"StoryUpdatedBy"},{"name":"storiesDeleted","kind":"object","type":"Story","relationName":"StoryDeletedBy"},{"name":"storiesReviewed","kind":"object","type":"Story","relationName":"StoryReviewedBy"},{"name":"comments","kind":"object","type":"Comment","relationName":"CommentToUser"},{"name":"storyLikes","kind":"object","type":"StoryLike","relationName":"StoryLikeToUser"},{"name":"bookmarks","kind":"object","type":"Bookmark","relationName":"BookmarkToUser"},{"name":"readingHistories","kind":"object","type":"ReadingHistory","relationName":"ReadingHistoryToUser"},{"name":"followers","kind":"object","type":"Follow","relationName":"FollowFollower"},{"name":"following","kind":"object","type":"Follow","relationName":"FollowFollowing"},{"name":"commentLikes","kind":"object","type":"CommentLike","relationName":"CommentLikeToUser"},{"name":"readingLists","kind":"object","type":"ReadingList","relationName":"ReadingListToUser"},{"name":"cmsPagesUpdated","kind":"object","type":"CmsPage","relationName":"CmsPageUpdater"},{"name":"receivedNotifications","kind":"object","type":"Notification","relationName":"NotificationRecipient"},{"name":"sentNotifications","kind":"object","type":"Notification","relationName":"NotificationSender"},{"name":"reportsMade","kind":"object","type":"StoryReport","relationName":"ReportReporter"},{"name":"reportsReviewed","kind":"object","type":"StoryReport","relationName":"ReportReviewer"},{"name":"auditLogs","kind":"object","type":"AuditLog","relationName":"AuditLogToUser"},{"name":"settingsUpdated","kind":"object","type":"SystemSetting","relationName":"SystemSettingToUser"},{"name":"writerApplications","kind":"object","type":"WriterApplication","relationName":"WriterApplicationApplicant"},{"name":"reviewedApplications","kind":"object","type":"WriterApplication","relationName":"WriterApplicationReviewer"},{"name":"moderationActions","kind":"object","type":"ModerationAction","relationName":"ModerationActionModerator"},{"name":"featuredAuthorRows","kind":"object","type":"FeaturedAuthor","relationName":"FeaturedAuthorAuthor"},{"name":"featuredByCurator","kind":"object","type":"FeaturedAuthor","relationName":"FeaturedAuthorCurator"},{"name":"emailLogs","kind":"object","type":"EmailLog","relationName":"EmailLogRecipient"},{"name":"emailPreference","kind":"object","type":"EmailPreference","relationName":"EmailPreferenceToUser"}],"dbName":"users"},"Profile":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"displayName","kind":"scalar","type":"String"},{"name":"username","kind":"scalar","type":"String"},{"name":"bio","kind":"scalar","type":"String"},{"name":"avatarMediaId","kind":"scalar","type":"String"},{"name":"websiteUrl","kind":"scalar","type":"String"},{"name":"location","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"ProfileToUser"},{"name":"avatarMedia","kind":"object","type":"Media","relationName":"MediaToProfile"}],"dbName":"profiles"},"Role":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"userRoles","kind":"object","type":"UserRole","relationName":"RoleToUserRole"}],"dbName":"roles"},"UserRole":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"roleId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"UserToUserRole"},{"name":"role","kind":"object","type":"Role","relationName":"RoleToUserRole"}],"dbName":"userRoles"},"Session":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"refreshTokenHash","kind":"scalar","type":"String"},{"name":"ipAddress","kind":"scalar","type":"String"},{"name":"userAgent","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"lastUsedAt","kind":"scalar","type":"DateTime"},{"name":"revokedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"SessionToUser"}],"dbName":"sessions"},"EmailVerificationToken":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"tokenHash","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"consumedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"EmailVerificationTokenToUser"}],"dbName":"emailVerificationTokens"},"PasswordResetToken":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"tokenHash","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"consumedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"PasswordResetTokenToUser"}],"dbName":"passwordResetTokens"},"Media":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"uploadedBy","kind":"scalar","type":"String"},{"name":"publicId","kind":"scalar","type":"String"},{"name":"url","kind":"scalar","type":"String"},{"name":"resourceType","kind":"scalar","type":"String"},{"name":"type","kind":"enum","type":"MediaType"},{"name":"format","kind":"scalar","type":"String"},{"name":"width","kind":"scalar","type":"Int"},{"name":"height","kind":"scalar","type":"Int"},{"name":"bytes","kind":"scalar","type":"Int"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"uploader","kind":"object","type":"User","relationName":"MediaToUser"},{"name":"profileAvatars","kind":"object","type":"Profile","relationName":"MediaToProfile"},{"name":"storyCovers","kind":"object","type":"Story","relationName":"MediaToStory"}],"dbName":"media"},"Story":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"authorId","kind":"scalar","type":"String"},{"name":"createdBy","kind":"scalar","type":"String"},{"name":"updatedBy","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"subtitle","kind":"scalar","type":"String"},{"name":"content","kind":"scalar","type":"String"},{"name":"plainTextContent","kind":"scalar","type":"String"},{"name":"excerpt","kind":"scalar","type":"String"},{"name":"coverMediaId","kind":"scalar","type":"String"},{"name":"categoryId","kind":"scalar","type":"String"},{"name":"subcategoryId","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"StoryStatus"},{"name":"visibility","kind":"enum","type":"StoryVisibility"},{"name":"scheduledFor","kind":"scalar","type":"DateTime"},{"name":"publishedAt","kind":"scalar","type":"DateTime"},{"name":"readingTimeMinutes","kind":"scalar","type":"Int"},{"name":"wordCount","kind":"scalar","type":"Int"},{"name":"viewCount","kind":"scalar","type":"Int"},{"name":"likeCount","kind":"scalar","type":"Int"},{"name":"bookmarkCount","kind":"scalar","type":"Int"},{"name":"commentCount","kind":"scalar","type":"Int"},{"name":"isHidden","kind":"scalar","type":"Boolean"},{"name":"featured","kind":"scalar","type":"Boolean"},{"name":"submittedAt","kind":"scalar","type":"DateTime"},{"name":"approvedAt","kind":"scalar","type":"DateTime"},{"name":"rejectionReason","kind":"scalar","type":"String"},{"name":"reviewedAt","kind":"scalar","type":"DateTime"},{"name":"reviewedBy","kind":"scalar","type":"String"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"deletedBy","kind":"scalar","type":"String"},{"name":"deletionReason","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"author","kind":"object","type":"User","relationName":"StoryAuthor"},{"name":"creator","kind":"object","type":"User","relationName":"StoryCreatedBy"},{"name":"updater","kind":"object","type":"User","relationName":"StoryUpdatedBy"},{"name":"deleter","kind":"object","type":"User","relationName":"StoryDeletedBy"},{"name":"reviewer","kind":"object","type":"User","relationName":"StoryReviewedBy"},{"name":"cover","kind":"object","type":"Media","relationName":"MediaToStory"},{"name":"categories","kind":"object","type":"Category","relationName":"StoryCategories"},{"name":"tags","kind":"object","type":"Tag","relationName":"StoryTags"},{"name":"category","kind":"object","type":"Category","relationName":"StoryPrimaryCategory"},{"name":"subcategory","kind":"object","type":"Subcategory","relationName":"StoryToSubcategory"},{"name":"comments","kind":"object","type":"Comment","relationName":"CommentToStory"},{"name":"storyLikes","kind":"object","type":"StoryLike","relationName":"StoryToStoryLike"},{"name":"bookmarks","kind":"object","type":"Bookmark","relationName":"BookmarkToStory"},{"name":"readingHistory","kind":"object","type":"ReadingHistory","relationName":"ReadingHistoryToStory"},{"name":"readingListItems","kind":"object","type":"ReadingListItem","relationName":"ReadingListItemToStory"},{"name":"chapters","kind":"object","type":"Chapter","relationName":"ChapterToStory"},{"name":"reports","kind":"object","type":"StoryReport","relationName":"StoryToStoryReport"},{"name":"moderationActions","kind":"object","type":"ModerationAction","relationName":"ModerationActionToStory"}],"dbName":"stories"},"Category":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"icon","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"stories","kind":"object","type":"Story","relationName":"StoryCategories"},{"name":"storiesByCategory","kind":"object","type":"Story","relationName":"StoryPrimaryCategory"},{"name":"subcategories","kind":"object","type":"Subcategory","relationName":"CategoryToSubcategory"}],"dbName":"categories"},"Subcategory":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"categoryId","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"icon","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"category","kind":"object","type":"Category","relationName":"CategoryToSubcategory"},{"name":"stories","kind":"object","type":"Story","relationName":"StoryToSubcategory"}],"dbName":"subcategories"},"Tag":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"stories","kind":"object","type":"Story","relationName":"StoryTags"}],"dbName":"tags"},"Comment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"authorId","kind":"scalar","type":"String"},{"name":"parentId","kind":"scalar","type":"String"},{"name":"content","kind":"scalar","type":"String"},{"name":"editedAt","kind":"scalar","type":"DateTime"},{"name":"isHidden","kind":"scalar","type":"Boolean"},{"name":"deletedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"story","kind":"object","type":"Story","relationName":"CommentToStory"},{"name":"author","kind":"object","type":"User","relationName":"CommentToUser"},{"name":"parent","kind":"object","type":"Comment","relationName":"CommentReplies"},{"name":"replies","kind":"object","type":"Comment","relationName":"CommentReplies"},{"name":"likes","kind":"object","type":"CommentLike","relationName":"CommentToCommentLike"},{"name":"reports","kind":"object","type":"StoryReport","relationName":"CommentToStoryReport"}],"dbName":"comments"},"StoryLike":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"story","kind":"object","type":"Story","relationName":"StoryToStoryLike"},{"name":"user","kind":"object","type":"User","relationName":"StoryLikeToUser"}],"dbName":"storyLikes"},"Bookmark":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"story","kind":"object","type":"Story","relationName":"BookmarkToStory"},{"name":"user","kind":"object","type":"User","relationName":"BookmarkToUser"}],"dbName":"bookmarks"},"ReadingHistory":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"progressPercent","kind":"scalar","type":"Int"},{"name":"readCount","kind":"scalar","type":"Int"},{"name":"lastReadAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"ReadingHistoryToUser"},{"name":"story","kind":"object","type":"Story","relationName":"ReadingHistoryToStory"}],"dbName":"readingHistory"},"Follow":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"followerId","kind":"scalar","type":"String"},{"name":"followingId","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"follower","kind":"object","type":"User","relationName":"FollowFollower"},{"name":"following","kind":"object","type":"User","relationName":"FollowFollowing"}],"dbName":"follows"},"Notification":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"recipientId","kind":"scalar","type":"String"},{"name":"senderId","kind":"scalar","type":"String"},{"name":"type","kind":"enum","type":"NotificationType"},{"name":"title","kind":"scalar","type":"String"},{"name":"body","kind":"scalar","type":"String"},{"name":"data","kind":"scalar","type":"Json"},{"name":"readAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"recipient","kind":"object","type":"User","relationName":"NotificationRecipient"},{"name":"sender","kind":"object","type":"User","relationName":"NotificationSender"}],"dbName":"notifications"},"NotificationPreference":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"inAppEnabled","kind":"scalar","type":"Boolean"},{"name":"emailEnabled","kind":"scalar","type":"Boolean"},{"name":"pushEnabled","kind":"scalar","type":"Boolean"},{"name":"commentNotifs","kind":"scalar","type":"Boolean"},{"name":"likeNotifs","kind":"scalar","type":"Boolean"},{"name":"followNotifs","kind":"scalar","type":"Boolean"},{"name":"systemNotifs","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"NotificationPreferenceToUser"}],"dbName":"notificationPreferences"},"StoryReport":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"reporterId","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"commentId","kind":"scalar","type":"String"},{"name":"reason","kind":"enum","type":"ReportReason"},{"name":"description","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"ReportStatus"},{"name":"reviewedBy","kind":"scalar","type":"String"},{"name":"reviewedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"reporter","kind":"object","type":"User","relationName":"ReportReporter"},{"name":"reviewer","kind":"object","type":"User","relationName":"ReportReviewer"},{"name":"story","kind":"object","type":"Story","relationName":"StoryToStoryReport"},{"name":"comment","kind":"object","type":"Comment","relationName":"CommentToStoryReport"}],"dbName":"storyReports"},"AuditLog":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"action","kind":"scalar","type":"String"},{"name":"resourceType","kind":"scalar","type":"String"},{"name":"resourceId","kind":"scalar","type":"String"},{"name":"metadata","kind":"scalar","type":"Json"},{"name":"ipAddress","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"AuditLogToUser"}],"dbName":"auditLogs"},"SystemSetting":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"key","kind":"scalar","type":"String"},{"name":"value","kind":"scalar","type":"String"},{"name":"updatedBy","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"SystemSettingToUser"}],"dbName":"systemSettings"},"Chapter":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"content","kind":"scalar","type":"String"},{"name":"wordCount","kind":"scalar","type":"Int"},{"name":"status","kind":"enum","type":"ChapterStatus"},{"name":"publishedAt","kind":"scalar","type":"DateTime"},{"name":"order","kind":"scalar","type":"Int"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"story","kind":"object","type":"Story","relationName":"ChapterToStory"}],"dbName":"chapters"},"CommentLike":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"commentId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"comment","kind":"object","type":"Comment","relationName":"CommentToCommentLike"},{"name":"user","kind":"object","type":"User","relationName":"CommentLikeToUser"}],"dbName":"commentLikes"},"ReadingList":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"isPrivate","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"ReadingListToUser"},{"name":"items","kind":"object","type":"ReadingListItem","relationName":"ReadingListToReadingListItem"}],"dbName":"readingLists"},"ReadingListItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"listId","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"addedAt","kind":"scalar","type":"DateTime"},{"name":"list","kind":"object","type":"ReadingList","relationName":"ReadingListToReadingListItem"},{"name":"story","kind":"object","type":"Story","relationName":"ReadingListItemToStory"}],"dbName":"readingListItems"},"CmsPage":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"content","kind":"scalar","type":"String"},{"name":"published","kind":"scalar","type":"Boolean"},{"name":"updatedBy","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"updater","kind":"object","type":"User","relationName":"CmsPageUpdater"}],"dbName":"cmsPages"},"WriterApplication":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"message","kind":"scalar","type":"String"},{"name":"portfolioUrl","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"WriterApplicationStatus"},{"name":"reviewedBy","kind":"scalar","type":"String"},{"name":"reviewNote","kind":"scalar","type":"String"},{"name":"reviewedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"applicant","kind":"object","type":"User","relationName":"WriterApplicationApplicant"},{"name":"reviewer","kind":"object","type":"User","relationName":"WriterApplicationReviewer"}],"dbName":"writerApplications"},"ModerationAction":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"storyId","kind":"scalar","type":"String"},{"name":"moderatorId","kind":"scalar","type":"String"},{"name":"action","kind":"enum","type":"ModerationActionType"},{"name":"note","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"story","kind":"object","type":"Story","relationName":"ModerationActionToStory"},{"name":"moderator","kind":"object","type":"User","relationName":"ModerationActionModerator"}],"dbName":"moderationActions"},"FeaturedAuthor":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"authorId","kind":"scalar","type":"String"},{"name":"featuredBy","kind":"scalar","type":"String"},{"name":"reason","kind":"scalar","type":"String"},{"name":"startsAt","kind":"scalar","type":"DateTime"},{"name":"endsAt","kind":"scalar","type":"DateTime"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"author","kind":"object","type":"User","relationName":"FeaturedAuthorAuthor"},{"name":"curator","kind":"object","type":"User","relationName":"FeaturedAuthorCurator"}],"dbName":"featuredAuthors"},"EmailLog":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"recipientId","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"subject","kind":"scalar","type":"String"},{"name":"type","kind":"enum","type":"EmailLogType"},{"name":"status","kind":"enum","type":"EmailStatus"},{"name":"error","kind":"scalar","type":"String"},{"name":"sentAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"recipient","kind":"object","type":"User","relationName":"EmailLogRecipient"}],"dbName":"emailLogs"},"EmailPreference":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"dailyTrending","kind":"scalar","type":"Boolean"},{"name":"weeklyDigest","kind":"scalar","type":"Boolean"},{"name":"latestStories","kind":"scalar","type":"Boolean"},{"name":"authorUpdates","kind":"scalar","type":"Boolean"},{"name":"systemEmails","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"EmailPreferenceToUser"}],"dbName":"emailPreferences"},"DigestLog":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"type","kind":"enum","type":"DigestType"},{"name":"periodStart","kind":"scalar","type":"DateTime"},{"name":"periodEnd","kind":"scalar","type":"DateTime"},{"name":"recipientCount","kind":"scalar","type":"Int"},{"name":"emailCount","kind":"scalar","type":"Int"},{"name":"status","kind":"enum","type":"DigestStatus"},{"name":"error","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"}],"dbName":"digestLogs"}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","user","uploader","orderBy","cursor","profileAvatars","author","creator","updater","deleter","reviewer","cover","stories","storiesByCategory","category","_count","subcategories","categories","tags","subcategory","story","parent","replies","comment","likes","reporter","reports","comments","storyLikes","bookmarks","readingHistory","items","list","readingListItems","chapters","moderator","moderationActions","storyCovers","avatarMedia","profile","userRoles","role","sessions","emailVerificationTokens","passwordResetTokens","uploadedMedia","notificationPreference","authoredStories","storiesCreated","storiesUpdated","storiesDeleted","storiesReviewed","readingHistories","follower","following","followers","commentLikes","readingLists","cmsPagesUpdated","recipient","sender","receivedNotifications","sentNotifications","reportsMade","reportsReviewed","auditLogs","settingsUpdated","applicant","writerApplications","reviewedApplications","curator","featuredAuthorRows","featuredByCurator","emailLogs","emailPreference","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","data","User.createOne","User.createMany","User.updateOne","User.updateMany","create","update","User.upsertOne","User.deleteOne","User.deleteMany","having","_avg","_sum","_min","_max","User.groupBy","User.aggregate","Profile.findUnique","Profile.findUniqueOrThrow","Profile.findFirst","Profile.findFirstOrThrow","Profile.findMany","Profile.createOne","Profile.createMany","Profile.updateOne","Profile.updateMany","Profile.upsertOne","Profile.deleteOne","Profile.deleteMany","Profile.groupBy","Profile.aggregate","Role.findUnique","Role.findUniqueOrThrow","Role.findFirst","Role.findFirstOrThrow","Role.findMany","Role.createOne","Role.createMany","Role.updateOne","Role.updateMany","Role.upsertOne","Role.deleteOne","Role.deleteMany","Role.groupBy","Role.aggregate","UserRole.findUnique","UserRole.findUniqueOrThrow","UserRole.findFirst","UserRole.findFirstOrThrow","UserRole.findMany","UserRole.createOne","UserRole.createMany","UserRole.updateOne","UserRole.updateMany","UserRole.upsertOne","UserRole.deleteOne","UserRole.deleteMany","UserRole.groupBy","UserRole.aggregate","Session.findUnique","Session.findUniqueOrThrow","Session.findFirst","Session.findFirstOrThrow","Session.findMany","Session.createOne","Session.createMany","Session.updateOne","Session.updateMany","Session.upsertOne","Session.deleteOne","Session.deleteMany","Session.groupBy","Session.aggregate","EmailVerificationToken.findUnique","EmailVerificationToken.findUniqueOrThrow","EmailVerificationToken.findFirst","EmailVerificationToken.findFirstOrThrow","EmailVerificationToken.findMany","EmailVerificationToken.createOne","EmailVerificationToken.createMany","EmailVerificationToken.updateOne","EmailVerificationToken.updateMany","EmailVerificationToken.upsertOne","EmailVerificationToken.deleteOne","EmailVerificationToken.deleteMany","EmailVerificationToken.groupBy","EmailVerificationToken.aggregate","PasswordResetToken.findUnique","PasswordResetToken.findUniqueOrThrow","PasswordResetToken.findFirst","PasswordResetToken.findFirstOrThrow","PasswordResetToken.findMany","PasswordResetToken.createOne","PasswordResetToken.createMany","PasswordResetToken.updateOne","PasswordResetToken.updateMany","PasswordResetToken.upsertOne","PasswordResetToken.deleteOne","PasswordResetToken.deleteMany","PasswordResetToken.groupBy","PasswordResetToken.aggregate","Media.findUnique","Media.findUniqueOrThrow","Media.findFirst","Media.findFirstOrThrow","Media.findMany","Media.createOne","Media.createMany","Media.updateOne","Media.updateMany","Media.upsertOne","Media.deleteOne","Media.deleteMany","Media.groupBy","Media.aggregate","Story.findUnique","Story.findUniqueOrThrow","Story.findFirst","Story.findFirstOrThrow","Story.findMany","Story.createOne","Story.createMany","Story.updateOne","Story.updateMany","Story.upsertOne","Story.deleteOne","Story.deleteMany","Story.groupBy","Story.aggregate","Category.findUnique","Category.findUniqueOrThrow","Category.findFirst","Category.findFirstOrThrow","Category.findMany","Category.createOne","Category.createMany","Category.updateOne","Category.updateMany","Category.upsertOne","Category.deleteOne","Category.deleteMany","Category.groupBy","Category.aggregate","Subcategory.findUnique","Subcategory.findUniqueOrThrow","Subcategory.findFirst","Subcategory.findFirstOrThrow","Subcategory.findMany","Subcategory.createOne","Subcategory.createMany","Subcategory.updateOne","Subcategory.updateMany","Subcategory.upsertOne","Subcategory.deleteOne","Subcategory.deleteMany","Subcategory.groupBy","Subcategory.aggregate","Tag.findUnique","Tag.findUniqueOrThrow","Tag.findFirst","Tag.findFirstOrThrow","Tag.findMany","Tag.createOne","Tag.createMany","Tag.updateOne","Tag.updateMany","Tag.upsertOne","Tag.deleteOne","Tag.deleteMany","Tag.groupBy","Tag.aggregate","Comment.findUnique","Comment.findUniqueOrThrow","Comment.findFirst","Comment.findFirstOrThrow","Comment.findMany","Comment.createOne","Comment.createMany","Comment.updateOne","Comment.updateMany","Comment.upsertOne","Comment.deleteOne","Comment.deleteMany","Comment.groupBy","Comment.aggregate","StoryLike.findUnique","StoryLike.findUniqueOrThrow","StoryLike.findFirst","StoryLike.findFirstOrThrow","StoryLike.findMany","StoryLike.createOne","StoryLike.createMany","StoryLike.updateOne","StoryLike.updateMany","StoryLike.upsertOne","StoryLike.deleteOne","StoryLike.deleteMany","StoryLike.groupBy","StoryLike.aggregate","Bookmark.findUnique","Bookmark.findUniqueOrThrow","Bookmark.findFirst","Bookmark.findFirstOrThrow","Bookmark.findMany","Bookmark.createOne","Bookmark.createMany","Bookmark.updateOne","Bookmark.updateMany","Bookmark.upsertOne","Bookmark.deleteOne","Bookmark.deleteMany","Bookmark.groupBy","Bookmark.aggregate","ReadingHistory.findUnique","ReadingHistory.findUniqueOrThrow","ReadingHistory.findFirst","ReadingHistory.findFirstOrThrow","ReadingHistory.findMany","ReadingHistory.createOne","ReadingHistory.createMany","ReadingHistory.updateOne","ReadingHistory.updateMany","ReadingHistory.upsertOne","ReadingHistory.deleteOne","ReadingHistory.deleteMany","ReadingHistory.groupBy","ReadingHistory.aggregate","Follow.findUnique","Follow.findUniqueOrThrow","Follow.findFirst","Follow.findFirstOrThrow","Follow.findMany","Follow.createOne","Follow.createMany","Follow.updateOne","Follow.updateMany","Follow.upsertOne","Follow.deleteOne","Follow.deleteMany","Follow.groupBy","Follow.aggregate","Notification.findUnique","Notification.findUniqueOrThrow","Notification.findFirst","Notification.findFirstOrThrow","Notification.findMany","Notification.createOne","Notification.createMany","Notification.updateOne","Notification.updateMany","Notification.upsertOne","Notification.deleteOne","Notification.deleteMany","Notification.groupBy","Notification.aggregate","NotificationPreference.findUnique","NotificationPreference.findUniqueOrThrow","NotificationPreference.findFirst","NotificationPreference.findFirstOrThrow","NotificationPreference.findMany","NotificationPreference.createOne","NotificationPreference.createMany","NotificationPreference.updateOne","NotificationPreference.updateMany","NotificationPreference.upsertOne","NotificationPreference.deleteOne","NotificationPreference.deleteMany","NotificationPreference.groupBy","NotificationPreference.aggregate","StoryReport.findUnique","StoryReport.findUniqueOrThrow","StoryReport.findFirst","StoryReport.findFirstOrThrow","StoryReport.findMany","StoryReport.createOne","StoryReport.createMany","StoryReport.updateOne","StoryReport.updateMany","StoryReport.upsertOne","StoryReport.deleteOne","StoryReport.deleteMany","StoryReport.groupBy","StoryReport.aggregate","AuditLog.findUnique","AuditLog.findUniqueOrThrow","AuditLog.findFirst","AuditLog.findFirstOrThrow","AuditLog.findMany","AuditLog.createOne","AuditLog.createMany","AuditLog.updateOne","AuditLog.updateMany","AuditLog.upsertOne","AuditLog.deleteOne","AuditLog.deleteMany","AuditLog.groupBy","AuditLog.aggregate","SystemSetting.findUnique","SystemSetting.findUniqueOrThrow","SystemSetting.findFirst","SystemSetting.findFirstOrThrow","SystemSetting.findMany","SystemSetting.createOne","SystemSetting.createMany","SystemSetting.updateOne","SystemSetting.updateMany","SystemSetting.upsertOne","SystemSetting.deleteOne","SystemSetting.deleteMany","SystemSetting.groupBy","SystemSetting.aggregate","Chapter.findUnique","Chapter.findUniqueOrThrow","Chapter.findFirst","Chapter.findFirstOrThrow","Chapter.findMany","Chapter.createOne","Chapter.createMany","Chapter.updateOne","Chapter.updateMany","Chapter.upsertOne","Chapter.deleteOne","Chapter.deleteMany","Chapter.groupBy","Chapter.aggregate","CommentLike.findUnique","CommentLike.findUniqueOrThrow","CommentLike.findFirst","CommentLike.findFirstOrThrow","CommentLike.findMany","CommentLike.createOne","CommentLike.createMany","CommentLike.updateOne","CommentLike.updateMany","CommentLike.upsertOne","CommentLike.deleteOne","CommentLike.deleteMany","CommentLike.groupBy","CommentLike.aggregate","ReadingList.findUnique","ReadingList.findUniqueOrThrow","ReadingList.findFirst","ReadingList.findFirstOrThrow","ReadingList.findMany","ReadingList.createOne","ReadingList.createMany","ReadingList.updateOne","ReadingList.updateMany","ReadingList.upsertOne","ReadingList.deleteOne","ReadingList.deleteMany","ReadingList.groupBy","ReadingList.aggregate","ReadingListItem.findUnique","ReadingListItem.findUniqueOrThrow","ReadingListItem.findFirst","ReadingListItem.findFirstOrThrow","ReadingListItem.findMany","ReadingListItem.createOne","ReadingListItem.createMany","ReadingListItem.updateOne","ReadingListItem.updateMany","ReadingListItem.upsertOne","ReadingListItem.deleteOne","ReadingListItem.deleteMany","ReadingListItem.groupBy","ReadingListItem.aggregate","CmsPage.findUnique","CmsPage.findUniqueOrThrow","CmsPage.findFirst","CmsPage.findFirstOrThrow","CmsPage.findMany","CmsPage.createOne","CmsPage.createMany","CmsPage.updateOne","CmsPage.updateMany","CmsPage.upsertOne","CmsPage.deleteOne","CmsPage.deleteMany","CmsPage.groupBy","CmsPage.aggregate","WriterApplication.findUnique","WriterApplication.findUniqueOrThrow","WriterApplication.findFirst","WriterApplication.findFirstOrThrow","WriterApplication.findMany","WriterApplication.createOne","WriterApplication.createMany","WriterApplication.updateOne","WriterApplication.updateMany","WriterApplication.upsertOne","WriterApplication.deleteOne","WriterApplication.deleteMany","WriterApplication.groupBy","WriterApplication.aggregate","ModerationAction.findUnique","ModerationAction.findUniqueOrThrow","ModerationAction.findFirst","ModerationAction.findFirstOrThrow","ModerationAction.findMany","ModerationAction.createOne","ModerationAction.createMany","ModerationAction.updateOne","ModerationAction.updateMany","ModerationAction.upsertOne","ModerationAction.deleteOne","ModerationAction.deleteMany","ModerationAction.groupBy","ModerationAction.aggregate","FeaturedAuthor.findUnique","FeaturedAuthor.findUniqueOrThrow","FeaturedAuthor.findFirst","FeaturedAuthor.findFirstOrThrow","FeaturedAuthor.findMany","FeaturedAuthor.createOne","FeaturedAuthor.createMany","FeaturedAuthor.updateOne","FeaturedAuthor.updateMany","FeaturedAuthor.upsertOne","FeaturedAuthor.deleteOne","FeaturedAuthor.deleteMany","FeaturedAuthor.groupBy","FeaturedAuthor.aggregate","EmailLog.findUnique","EmailLog.findUniqueOrThrow","EmailLog.findFirst","EmailLog.findFirstOrThrow","EmailLog.findMany","EmailLog.createOne","EmailLog.createMany","EmailLog.updateOne","EmailLog.updateMany","EmailLog.upsertOne","EmailLog.deleteOne","EmailLog.deleteMany","EmailLog.groupBy","EmailLog.aggregate","EmailPreference.findUnique","EmailPreference.findUniqueOrThrow","EmailPreference.findFirst","EmailPreference.findFirstOrThrow","EmailPreference.findMany","EmailPreference.createOne","EmailPreference.createMany","EmailPreference.updateOne","EmailPreference.updateMany","EmailPreference.upsertOne","EmailPreference.deleteOne","EmailPreference.deleteMany","EmailPreference.groupBy","EmailPreference.aggregate","DigestLog.findUnique","DigestLog.findUniqueOrThrow","DigestLog.findFirst","DigestLog.findFirstOrThrow","DigestLog.findMany","DigestLog.createOne","DigestLog.createMany","DigestLog.updateOne","DigestLog.updateMany","DigestLog.upsertOne","DigestLog.deleteOne","DigestLog.deleteMany","DigestLog.groupBy","DigestLog.aggregate","AND","OR","NOT","id","DigestType","type","periodStart","periodEnd","recipientCount","emailCount","DigestStatus","status","error","createdAt","equals","in","notIn","lt","lte","gt","gte","contains","startsWith","endsWith","search","not","userId","dailyTrending","weeklyDigest","latestStories","authorUpdates","systemEmails","updatedAt","recipientId","email","subject","EmailLogType","EmailStatus","sentAt","authorId","featuredBy","reason","startsAt","endsAt","isActive","storyId","moderatorId","ModerationActionType","action","note","message","portfolioUrl","WriterApplicationStatus","reviewedBy","reviewNote","reviewedAt","slug","title","content","published","updatedBy","listId","addedAt","name","description","isPrivate","commentId","wordCount","ChapterStatus","publishedAt","order","key","value","resourceType","resourceId","metadata","ipAddress","string_contains","string_starts_with","string_ends_with","array_starts_with","array_ends_with","array_contains","reporterId","ReportReason","ReportStatus","inAppEnabled","emailEnabled","pushEnabled","commentNotifs","likeNotifs","followNotifs","systemNotifs","senderId","NotificationType","body","readAt","followerId","followingId","progressPercent","readCount","lastReadAt","parentId","editedAt","isHidden","deletedAt","categoryId","icon","createdBy","subtitle","plainTextContent","excerpt","coverMediaId","subcategoryId","StoryStatus","StoryVisibility","visibility","scheduledFor","readingTimeMinutes","viewCount","likeCount","bookmarkCount","commentCount","featured","submittedAt","approvedAt","rejectionReason","deletedBy","deletionReason","uploadedBy","publicId","url","MediaType","format","width","height","bytes","tokenHash","expiresAt","consumedAt","refreshTokenHash","userAgent","lastUsedAt","revokedAt","roleId","every","some","none","displayName","username","bio","avatarMediaId","websiteUrl","location","passwordHash","isEmailVerified","lastLoginAt","failedLoginAttempts","lockedUntil","followerId_followingId","userId_roleId","listId_storyId","userId_storyId","storyId_userId","commentId_userId","categoryId_name","categoryId_slug","is","isNot","_relevance","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","increment","decrement","multiply","divide"]'),
  graph: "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_gcAMKIEAABUABCjBAAA_gcAMKQEAQCJBwAhrgRAAIsHACHOBAEAiQcAIc8EAQCJBwAh0QQAAP8H0QQi0gQBAI4HACEEFAAAhRAAICMAANAIACDSBAAAvQgAIMoFAACGEAAgCxQAAIAIACAjAACVBwAgoQQAAP4HADCiBAAAVAAQowQAAP4HADCkBAEAAAABrgRAAIsHACHOBAEAiQcAIc8EAQCJBwAh0QQAAP8H0QQi0gQBAI4HACEDAAAAVAAgAwAAVQAwBAAAVgAgAQAAABMAIAEAAAAiACABAAAAKgAgAQAAAD0AIAEAAABBACABAAAARQAgAQAAAEkAIAEAAABPACABAAAANAAgAQAAAFQAIAEAAAADACABAAAACgAgCAEAAJUHACApAAD9BwAgoQQAAPwHADCiBAAAZAAQowQAAPwHADCkBAEAiQcAIbsEAQCJBwAhsQUBAIkHACEDAQAA0AgAICkAAIMQACDKBQAAhBAAIAkBAACVBwAgKQAA_QcAIKEEAAD8BwAwogQAAGQAEKMEAAD8BwAwpAQBAAAAAbsEAQCJBwAhsQUBAIkHACHBBQAA-wcAIAMAAABkACADAABlADAEAABmACADAAAAZAAgAwAAZQAwBAAAZgAgAQAAAGQAIA4BAACVBwAgoQQAAPoHADCiBAAAagAQowQAAPoHADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHBBEAAiwcAIe0EAQCOBwAhqwVAAIsHACGtBQEAiQcAIa4FAQCOBwAhrwVAAIsHACGwBUAA5AcAIQUBAADQCAAg7QQAAL0IACCuBQAAvQgAILAFAAC9CAAgygUAAIIQACAOAQAAlQcAIKEEAAD6BwAwogQAAGoAEKMEAAD6BwAwpAQBAAAAAa4EQACLBwAhuwQBAIkHACHBBEAAiwcAIe0EAQCOBwAhqwVAAIsHACGtBQEAiQcAIa4FAQCOBwAhrwVAAIsHACGwBUAA5AcAIQMAAABqACADAABrADAEAABsACAKAQAAlQcAIKEEAAD5BwAwogQAAG4AEKMEAAD5BwAwpAQBAIkHACGuBEAAiwcAIbsEAQCJBwAhqgUBAIkHACGrBUAAiwcAIawFQADkBwAhAwEAANAIACCsBQAAvQgAIMoFAACBEAAgCgEAAJUHACChBAAA-QcAMKIEAABuABCjBAAA-QcAMKQEAQAAAAGuBEAAiwcAIbsEAQCJBwAhqgUBAAAAAasFQACLBwAhrAVAAOQHACEDAAAAbgAgAwAAbwAwBAAAcAAgCgEAAJUHACChBAAA-AcAMKIEAAByABCjBAAA-AcAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIaoFAQCJBwAhqwVAAIsHACGsBUAA5AcAIQMBAADQCAAgrAUAAL0IACDKBQAAgBAAIAoBAACVBwAgoQQAAPgHADCiBAAAcgAQowQAAPgHADCkBAEAAAABrgRAAIsHACG7BAEAiQcAIaoFAQAAAAGrBUAAiwcAIawFQADkBwAhAwAAAHIAIAMAAHMAMAQAAHQAIAsCAADQCAAgBQAA_g8AICUAAOEPACDqBAAAvQgAIIoFAAC9CAAgowUAAL0IACCmBQAAvQgAIKcFAAC9CAAgqAUAAL0IACCpBQAAvQgAIMoFAAD_DwAgEwIAAJUHACAFAAD2BwAgJQAA9wcAIKEEAADzBwAwogQAAAUAEKMEAADzBwAwpAQBAAAAAaYEAAD0B6YFIq4EQACLBwAhwQRAAIsHACHqBAEAjgcAIYoFQADkBwAhogUBAIkHACGjBQEAjgcAIaQFAQCJBwAhpgUBAI4HACGnBQIA9QcAIagFAgD1BwAhqQUCAPUHACEDAAAABQAgAwAAdgAwBAAAdwAgDwEAAJUHACChBAAAvQcAMKIEAAB5ABCjBAAAvQcAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIcEEQACLBwAh9wQgAJQHACH4BCAAlAcAIfkEIACUBwAh-gQgAJQHACH7BCAAlAcAIfwEIACUBwAh_QQgAJQHACEBAAAAeQAgAwAAAAoAIAMAAAsAMAQAAAwAIAMAAAAKACADAAALADAEAAAMACADAAAACgAgAwAACwAwBAAADAAgAwAAAAoAIAMAAAsAMAQAAAwAIAMAAAAKACADAAALADAEAAAMACADAAAAKgAgAwAAKwAwBAAALAAgAwAAAD0AIAMAAD4AMAQAAD8AIAMAAABBACADAABCADAEAABDACADAAAARQAgAwAARgAwBAAARwAgCTUAAJUHACA2AACVBwAgoQQAAPIHADCiBAAAhAEAEKMEAADyBwAwpAQBAIkHACGuBEAAiwcAIYIFAQCJBwAhgwUBAIkHACEDNQAA0AgAIDYAANAIACDKBQAA_Q8AIAo1AACVBwAgNgAAlQcAIKEEAADyBwAwogQAAIQBABCjBAAA8gcAMKQEAQAAAAGuBEAAiwcAIYIFAQCJBwAhgwUBAIkHACHABQAA8QcAIAMAAACEAQAgAwAAhQEAMAQAAIYBACADAAAAhAEAIAMAAIUBADAEAACGAQAgAwAAADAAIAMAADEAMAQAADIAIAwBAACVBwAgHwAA8AcAIKEEAADvBwAwogQAAIoBABCjBAAA7wcAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIcEEQACLBwAh4AQBAIkHACHhBAEAjgcAIeIEIACUBwAhBAEAANAIACAfAAD7DwAg4QQAAL0IACDKBQAA_A8AIAwBAACVBwAgHwAA8AcAIKEEAADvBwAwogQAAIoBABCjBAAA7wcAMKQEAQAAAAGuBEAAiwcAIbsEAQCJBwAhwQRAAIsHACHgBAEAiQcAIeEEAQCOBwAh4gQgAJQHACEDAAAAigEAIAMAAIsBADAEAACMAQAgDAgAAOUHACChBAAA7gcAMKIEAACOAQAQowQAAO4HADCkBAEAiQcAIa4EQACLBwAhwQRAAIsHACHZBAEAiQcAIdoEAQCJBwAh2wQBAIkHACHcBCAAlAcAId0EAQCOBwAhAwgAANAIACDdBAAAvQgAIMoFAAD6DwAgDAgAAOUHACChBAAA7gcAMKIEAACOAQAQowQAAO4HADCkBAEAAAABrgRAAIsHACHBBEAAiwcAIdkEAQAAAAHaBAEAiQcAIdsEAQCJBwAh3AQgAJQHACHdBAEAjgcAIQMAAACOAQAgAwAAjwEAMAQAAJABACABAAAADgAgDjsAAJUHACA8AADlBwAgUAAA6wcAIKEEAADsBwAwogQAAJMBABCjBAAA7AcAMKQEAQCJBwAhpgQAAO0HgAUirgRAAIsHACHCBAEAiQcAIdoEAQCJBwAh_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_BQAAvQgAIMoFAADzDwAgAwAAAA4AIAMAANYBADAEAAABACADAAAADgAgAwAA1gEAMAQAAAEAIAMAAAAOACADAADWAQAwBAAAAQAgLRsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIEoAANoPACCkBAEAAAABrgRAAAAAAcEEQAAAAAHDBAEAAAABzQQgAAAAAYoFQAAAAAG7BQEAAAABvAUgAAAAAb0FQAAAAAG-BQIAAAABvwVAAAAAAQFQAADaAQAgC6QEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAVAAANwBADAtGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACECAAAAAQAgUAAA3gEAIAukBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhAgAAAA4AIFAAAOABACADAAAAAQAgVQAA2gEAIFYAAN4BACABAAAAAQAgAQAAAA4AIAgPAADFDAAgWwAAxgwAIFwAAMkMACBdAADIDAAgXgAAxwwAIIoFAAC9CAAgvQUAAL0IACC_BQAAvQgAIA6hBAAA4AcAMKIEAADmAQAQowQAAOAHADCkBAEA9AYAIa4EQAD2BgAhwQRAAPYGACHDBAEA9AYAIc0EIACQBwAhigVAAJkHACG7BQEA9AYAIbwFIACQBwAhvQVAAJkHACG-BQIA9wYAIb8FQACZBwAhAwAAAA4AIAMAAOUBADBaAADmAQAgAwAAAA4AIAMAANYBADAEAAABACABAAAACAAgAQAAAAgAIAMAAAADACADAAAHADAEAAAIACADAAAAAwAgAwAABwAwBAAACAAgAwAAAAMAIAMAAAcAMAQAAAgAIA0BAACTDAAgJgAAxAwAIKQEAQAAAAGuBEAAAAABuwQBAAAAAcEEQAAAAAGKBUAAAAABtQUBAAAAAbYFAQAAAAG3BQEAAAABuAUBAAAAAbkFAQAAAAG6BQEAAAABAVAAAO4BACALpAQBAAAAAa4EQAAAAAG7BAEAAAABwQRAAAAAAYoFQAAAAAG1BQEAAAABtgUBAAAAAbcFAQAAAAG4BQEAAAABuQUBAAAAAboFAQAAAAEBUAAA8AEAMA0BAACRDAAgJgAAwwwAIKQEAQDDCAAhrgRAAMUIACG7BAEAwwgAIcEEQADFCAAhigVAANcIACG1BQEAyAgAIbYFAQDDCAAhtwUBAMgIACG4BQEAyAgAIbkFAQDICAAhugUBAMgIACECAAAACAAgUAAA8gEAIAukBAEAwwgAIa4EQADFCAAhuwQBAMMIACHBBEAAxQgAIYoFQADXCAAhtQUBAMgIACG2BQEAwwgAIbcFAQDICAAhuAUBAMgIACG5BQEAyAgAIboFAQDICAAhAgAAAAMAIFAAAPQBACADAAAACAAgVQAA7gEAIFYAAPIBACABAAAACAAgAQAAAAMAIAkPAADADAAgXQAAwgwAIF4AAMEMACCKBQAAvQgAILUFAAC9CAAgtwUAAL0IACC4BQAAvQgAILkFAAC9CAAgugUAAL0IACAOoQQAAN8HADCiBAAA-gEAEKMEAADfBwAwpAQBAPQGACGuBEAA9gYAIbsEAQD0BgAhwQRAAPYGACGKBUAAmQcAIbUFAQD5BgAhtgUBAPQGACG3BQEA-QYAIbgFAQD5BgAhuQUBAPkGACG6BQEA-QYAIQMAAAADACADAAD5AQAwWgAA-gEAIAMAAAADACADAAAHADAEAAAIACAJKAAA3gcAIKEEAADdBwAwogQAAIACABCjBAAA3QcAMKQEAQAAAAGuBEAAiwcAIcEEQACLBwAh4AQBAAAAAeEEAQCOBwAhAQAAAP0BACABAAAA_QEAIAkoAADeBwAgoQQAAN0HADCiBAAAgAIAEKMEAADdBwAwpAQBAIkHACGuBEAAiwcAIcEEQACLBwAh4AQBAIkHACHhBAEAjgcAIQMoAAC-DAAg4QQAAL0IACDKBQAAvwwAIAMAAACAAgAgAwAAgQIAMAQAAP0BACADAAAAgAIAIAMAAIECADAEAAD9AQAgAwAAAIACACADAACBAgAwBAAA_QEAIAYoAAC9DAAgpAQBAAAAAa4EQAAAAAHBBEAAAAAB4AQBAAAAAeEEAQAAAAEBUAAAhQIAIAWkBAEAAAABrgRAAAAAAcEEQAAAAAHgBAEAAAAB4QQBAAAAAQFQAACHAgAwBigAALAMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHgBAEAwwgAIeEEAQDICAAhAgAAAP0BACBQAACJAgAgBaQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIeAEAQDDCAAh4QQBAMgIACECAAAAgAIAIFAAAIsCACADAAAA_QEAIFUAAIUCACBWAACJAgAgAQAAAP0BACABAAAAgAIAIAQPAACtDAAgXQAArwwAIF4AAK4MACDhBAAAvQgAIAihBAAA3AcAMKIEAACRAgAQowQAANwHADCkBAEA9AYAIa4EQAD2BgAhwQRAAPYGACHgBAEA9AYAIeEEAQD5BgAhAwAAAIACACADAACQAgAwWgAAkQIAIAMAAACAAgAgAwAAgQIAMAQAAP0BACABAAAAZgAgAQAAAGYAIAMAAABkACADAABlADAEAABmACADAAAAZAAgAwAAZQAwBAAAZgAgAwAAAGQAIAMAAGUAMAQAAGYAIAUBAACrDAAgKQAArAwAIKQEAQAAAAG7BAEAAAABsQUBAAAAAQFQAACZAgAgA6QEAQAAAAG7BAEAAAABsQUBAAAAAQFQAACbAgAwBQEAAKkMACApAACqDAAgpAQBAMMIACG7BAEAwwgAIbEFAQDDCAAhAgAAAGYAIFAAAJ0CACADpAQBAMMIACG7BAEAwwgAIbEFAQDDCAAhAgAAAGQAIFAAAJ8CACADAAAAZgAgVQAAmQIAIFYAAJ0CACABAAAAZgAgAQAAAGQAIAMPAACmDAAgXQAAqAwAIF4AAKcMACAGoQQAANsHADCiBAAApQIAEKMEAADbBwAwpAQBAPQGACG7BAEA9AYAIbEFAQD0BgAhAwAAAGQAIAMAAKQCADBaAAClAgAgAwAAAGQAIAMAAGUAMAQAAGYAIAEAAABsACABAAAAbAAgAwAAAGoAIAMAAGsAMAQAAGwAIAMAAABqACADAABrADAEAABsACADAAAAagAgAwAAawAwBAAAbAAgCwEAAKUMACCkBAEAAAABrgRAAAAAAbsEAQAAAAHBBEAAAAAB7QQBAAAAAasFQAAAAAGtBQEAAAABrgUBAAAAAa8FQAAAAAGwBUAAAAABAVAAAK0CACAKpAQBAAAAAa4EQAAAAAG7BAEAAAABwQRAAAAAAe0EAQAAAAGrBUAAAAABrQUBAAAAAa4FAQAAAAGvBUAAAAABsAVAAAAAAQFQAACvAgAwCwEAAKQMACCkBAEAwwgAIa4EQADFCAAhuwQBAMMIACHBBEAAxQgAIe0EAQDICAAhqwVAAMUIACGtBQEAwwgAIa4FAQDICAAhrwVAAMUIACGwBUAA1wgAIQIAAABsACBQAACxAgAgCqQEAQDDCAAhrgRAAMUIACG7BAEAwwgAIcEEQADFCAAh7QQBAMgIACGrBUAAxQgAIa0FAQDDCAAhrgUBAMgIACGvBUAAxQgAIbAFQADXCAAhAgAAAGoAIFAAALMCACADAAAAbAAgVQAArQIAIFYAALECACABAAAAbAAgAQAAAGoAIAYPAAChDAAgXQAAowwAIF4AAKIMACDtBAAAvQgAIK4FAAC9CAAgsAUAAL0IACANoQQAANoHADCiBAAAuQIAEKMEAADaBwAwpAQBAPQGACGuBEAA9gYAIbsEAQD0BgAhwQRAAPYGACHtBAEA-QYAIasFQAD2BgAhrQUBAPQGACGuBQEA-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_QIAICOkBAEAAAABrAQAAACUBQKuBEAAAAABwQRAAAAAAcgEAQAAAAHWBAEAAAAB2ARAAAAAAdkEAQAAAAHaBAEAAAAB2wQBAAAAAd0EAQAAAAHkBAIAAAAB5gRAAAAAAYkFIAAAAAGKBUAAAAABiwUBAAAAAY0FAQAAAAGOBQEAAAABjwUBAAAAAZAFAQAAAAGRBQEAAAABkgUBAAAAAZUFAAAAlQUClgVAAAAAAZcFAgAAAAGYBQIAAAABmQUCAAAAAZoFAgAAAAGbBQIAAAABnAUgAAAAAZ0FQAAAAAGeBUAAAAABnwUBAAAAAaAFAQAAAAGhBQEAAAABAVAAAP8CADA1BgAApQoAIAcAAKYKACAIAACnCgAgCQAAqAoAIAoAAKkKACALAACqCgAgDgAArAoAIBEAAKsKACASAACtCwAgEwAArQoAIBoAALQKACAbAACuCgAgHAAArwoAIB0AALAKACAeAACxCgAgIQAAsgoAICIAALMKACAkAAC1CgAgpAQBAMMIACGsBAAAogqUBSKuBEAAxQgAIcEEQADFCAAhyAQBAMMIACHWBAEAyAgAIdgEQADXCAAh2QQBAMMIACHaBAEAwwgAIdsEAQDDCAAh3QQBAMgIACHkBAIAxggAIeYEQADXCAAhiQUgAM0IACGKBUAA1wgAIYsFAQDICAAhjQUBAMMIACGOBQEAyAgAIY8FAQDICAAhkAUBAMgIACGRBQEAyAgAIZIFAQDICAAhlQUAAKMKlQUilgVAANcIACGXBQIAxggAIZgFAgDGCAAhmQUCAMYIACGaBQIAxggAIZsFAgDGCAAhnAUgAM0IACGdBUAA1wgAIZ4FQADXCAAhnwUBAMgIACGgBQEAyAgAIaEFAQDICAAhAgAAAAwAIFAAAIEDACAjpAQBAMMIACGsBAAAogqUBSKuBEAAxQgAIcEEQADFCAAhyAQBAMMIACHWBAEAyAgAIdgEQADXCAAh2QQBAMMIACHaBAEAwwgAIdsEAQDDCAAh3QQBAMgIACHkBAIAxggAIeYEQADXCAAhiQUgAM0IACGKBUAA1wgAIYsFAQDICAAhjQUBAMMIACGOBQEAyAgAIY8FAQDICAAhkAUBAMgIACGRBQEAyAgAIZIFAQDICAAhlQUAAKMKlQUilgVAANcIACGXBQIAxggAIZgFAgDGCAAhmQUCAMYIACGaBQIAxggAIZsFAgDGCAAhnAUgAM0IACGdBUAA1wgAIZ4FQADXCAAhnwUBAMgIACGgBQEAyAgAIaEFAQDICAAhAgAAAAoAIFAAAIMDACADAAAADAAgVQAA_QIAIFYAAIEDACABAAAADAAgAQAAAAoAIBYPAADuCwAgWwAA7wsAIFwAAPILACBdAADxCwAgXgAA8AsAINYEAAC9CAAg2AQAAL0IACDdBAAAvQgAIOYEAAC9CAAgigUAAL0IACCLBQAAvQgAII4FAAC9CAAgjwUAAL0IACCQBQAAvQgAIJEFAAC9CAAgkgUAAL0IACCWBQAAvQgAIJ0FAAC9CAAgngUAAL0IACCfBQAAvQgAIKAFAAC9CAAgoQUAAL0IACAmoQQAAMoHADCiBAAAiQMAEKMEAADKBwAwpAQBAPQGACGsBAAAyweUBSKuBEAA9gYAIcEEQAD2BgAhyAQBAPQGACHWBAEA-QYAIdgEQACZBwAh2QQBAPQGACHaBAEA9AYAIdsEAQD0BgAh3QQBAPkGACHkBAIA9wYAIeYEQACZBwAhiQUgAJAHACGKBUAAmQcAIYsFAQD5BgAhjQUBAPQGACGOBQEA-QYAIY8FAQD5BgAhkAUBAPkGACGRBQEA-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_ACABAAAAPwAgAwAAAD0AIAMAAD4AMAQAAD8AIAMAAAA9ACADAAA-ADAEAAA_ACADAAAAPQAgAwAAPgAwBAAAPwAgBgEAAOEJACAUAADgCQAgpAQBAAAAAa4EQAAAAAG7BAEAAAABzgQBAAAAAQFQAADhAwAgBKQEAQAAAAGuBEAAAAABuwQBAAAAAc4EAQAAAAEBUAAA4wMAMAYBAADfCQAgFAAA3gkAIKQEAQDDCAAhrgRAAMUIACG7BAEAwwgAIc4EAQDDCAAhAgAAAD8AIFAAAOUDACAEpAQBAMMIACGuBEAAxQgAIbsEAQDDCAAhzgQBAMMIACECAAAAPQAgUAAA5wMAIAMAAAA_ACBVAADhAwAgVgAA5QMAIAEAAAA_ACABAAAAPQAgAw8AANsJACBdAADdCQAgXgAA3AkAIAehBAAAxQcAMKIEAADtAwAQowQAAMUHADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACHOBAEA9AYAIQMAAAA9ACADAADsAwAwWgAA7QMAIAMAAAA9ACADAAA-ADAEAAA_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_gQAAL0IACCABQAAvQgAIIEFAAC9CAAgDFAAALMHACChBAAAvgcAMKIEAAC9BAAQowQAAL4HADCkBAEA9AYAIaYEAAC_B4AFIq4EQAD2BgAhwgQBAPQGACHaBAEA9AYAIf4EAQD5BgAhgAUBAPkGACGBBUAAmQcAIQMAAACTAQAgAwAAvAQAMFoAAL0EACADAAAAkwEAIAMAAJQBADAEAACVAQAgDwEAAJUHACChBAAAvQcAMKIEAAB5ABCjBAAAvQcAMKQEAQAAAAGuBEAAiwcAIbsEAQAAAAHBBEAAiwcAIfcEIACUBwAh-AQgAJQHACH5BCAAlAcAIfoEIACUBwAh-wQgAJQHACH8BCAAlAcAIf0EIACUBwAhAQAAAMAEACABAAAAwAQAIAIBAADQCAAgygUAALsJACADAAAAeQAgAwAAwwQAMAQAAMAEACADAAAAeQAgAwAAwwQAMAQAAMAEACADAAAAeQAgAwAAwwQAMAQAAMAEACAMAQAAugkAIKQEAQAAAAGuBEAAAAABuwQBAAAAAcEEQAAAAAH3BCAAAAAB-AQgAAAAAfkEIAAAAAH6BCAAAAAB-wQgAAAAAfwEIAAAAAH9BCAAAAABAVAAAMcEACALpAQBAAAAAa4EQAAAAAG7BAEAAAABwQRAAAAAAfcEIAAAAAH4BCAAAAAB-QQgAAAAAfoEIAAAAAH7BCAAAAAB_AQgAAAAAf0EIAAAAAEBUAAAyQQAMAwBAAC5CQAgpAQBAMMIACGuBEAAxQgAIbsEAQDDCAAhwQRAAMUIACH3BCAAzQgAIfgEIADNCAAh-QQgAM0IACH6BCAAzQgAIfsEIADNCAAh_AQgAM0IACH9BCAAzQgAIQIAAADABAAgUAAAywQAIAukBAEAwwgAIa4EQADFCAAhuwQBAMMIACHBBEAAxQgAIfcEIADNCAAh-AQgAM0IACH5BCAAzQgAIfoEIADNCAAh-wQgAM0IACH8BCAAzQgAIf0EIADNCAAhAgAAAHkAIFAAAM0EACADAAAAwAQAIFUAAMcEACBWAADLBAAgAQAAAMAEACABAAAAeQAgAw8AALYJACBdAAC4CQAgXgAAtwkAIA6hBAAAvAcAMKIEAADTBAAQowQAALwHADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACHBBEAA9gYAIfcEIACQBwAh-AQgAJAHACH5BCAAkAcAIfoEIACQBwAh-wQgAJAHACH8BCAAkAcAIf0EIACQBwAhAwAAAHkAIAMAANIEADBaAADTBAAgAwAAAHkAIAMAAMMEADAEAADABAAgAQAAADYAIAEAAAA2ACADAAAANAAgAwAANQAwBAAANgAgAwAAADQAIAMAADUAMAQAADYAIAMAAAA0ACADAAA1ADAEAAA2ACAOCgAAswkAIBQAALQJACAXAAC1CQAgGQAAsgkAIKQEAQAAAAGsBAAAAPcEAq4EQAAAAAHKBAAAAPYEAs4EAQAAAAHWBAEAAAAB2ARAAAAAAeEEAQAAAAHjBAEAAAAB9AQBAAAAAQFQAADbBAAgCqQEAQAAAAGsBAAAAPcEAq4EQAAAAAHKBAAAAPYEAs4EAQAAAAHWBAEAAAAB2ARAAAAAAeEEAQAAAAHjBAEAAAAB9AQBAAAAAQFQAADdBAAwDgoAAK8JACAUAACwCQAgFwAAsQkAIBkAAK4JACCkBAEAwwgAIawEAACtCfcEIq4EQADFCAAhygQAAKwJ9gQizgQBAMMIACHWBAEAyAgAIdgEQADXCAAh4QQBAMgIACHjBAEAyAgAIfQEAQDDCAAhAgAAADYAIFAAAN8EACAKpAQBAMMIACGsBAAArQn3BCKuBEAAxQgAIcoEAACsCfYEIs4EAQDDCAAh1gQBAMgIACHYBEAA1wgAIeEEAQDICAAh4wQBAMgIACH0BAEAwwgAIQIAAAA0ACBQAADhBAAgAwAAADYAIFUAANsEACBWAADfBAAgAQAAADYAIAEAAAA0ACAHDwAAqQkAIF0AAKsJACBeAACqCQAg1gQAAL0IACDYBAAAvQgAIOEEAAC9CAAg4wQAAL0IACANoQQAALUHADCiBAAA5wQAEKMEAAC1BwAwpAQBAPQGACGsBAAAtwf3BCKuBEAA9gYAIcoEAAC2B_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_wgAIF4AAP4IACDhBAAAvQgAIAqhBAAAqwcAMKIEAADLBQAQowQAAKsHADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACHBBEAA9gYAIeAEAQD0BgAh4QQBAPkGACHiBCAAkAcAIQMAAACKAQAgAwAAygUAMFoAAMsFACADAAAAigEAIAMAAIsBADAEAACMAQAgAQAAAEsAIAEAAABLACADAAAASQAgAwAASgAwBAAASwAgAwAAAEkAIAMAAEoAMAQAAEsAIAMAAABJACADAABKADAEAABLACAGFAAA_AgAICAAAPsIACCkBAEAAAABzgQBAAAAAd4EAQAAAAHfBEAAAAABAVAAANMFACAEpAQBAAAAAc4EAQAAAAHeBAEAAAAB3wRAAAAAAQFQAADVBQAwBhQAAPoIACAgAAD5CAAgpAQBAMMIACHOBAEAwwgAId4EAQDDCAAh3wRAAMUIACECAAAASwAgUAAA1wUAIASkBAEAwwgAIc4EAQDDCAAh3gQBAMMIACHfBEAAxQgAIQIAAABJACBQAADZBQAgAwAAAEsAIFUAANMFACBWAADXBQAgAQAAAEsAIAEAAABJACADDwAA9ggAIF0AAPgIACBeAAD3CAAgB6EEAACqBwAwogQAAN8FABCjBAAAqgcAMKQEAQD0BgAhzgQBAPQGACHeBAEA9AYAId8EQAD2BgAhAwAAAEkAIAMAAN4FADBaAADfBQAgAwAAAEkAIAMAAEoAMAQAAEsAIAEAAACQAQAgAQAAAJABACADAAAAjgEAIAMAAI8BADAEAACQAQAgAwAAAI4BACADAACPAQAwBAAAkAEAIAMAAACOAQAgAwAAjwEAMAQAAJABACAJCAAA9QgAIKQEAQAAAAGuBEAAAAABwQRAAAAAAdkEAQAAAAHaBAEAAAAB2wQBAAAAAdwEIAAAAAHdBAEAAAABAVAAAOcFACAIpAQBAAAAAa4EQAAAAAHBBEAAAAAB2QQBAAAAAdoEAQAAAAHbBAEAAAAB3AQgAAAAAd0EAQAAAAEBUAAA6QUAMAkIAAD0CAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAh2QQBAMMIACHaBAEAwwgAIdsEAQDDCAAh3AQgAM0IACHdBAEAyAgAIQIAAACQAQAgUAAA6wUAIAikBAEAwwgAIa4EQADFCAAhwQRAAMUIACHZBAEAwwgAIdoEAQDDCAAh2wQBAMMIACHcBCAAzQgAId0EAQDICAAhAgAAAI4BACBQAADtBQAgAwAAAJABACBVAADnBQAgVgAA6wUAIAEAAACQAQAgAQAAAI4BACAEDwAA8QgAIF0AAPMIACBeAADyCAAg3QQAAL0IACALoQQAAKkHADCiBAAA8wUAEKMEAACpBwAwpAQBAPQGACGuBEAA9gYAIcEEQAD2BgAh2QQBAPQGACHaBAEA9AYAIdsEAQD0BgAh3AQgAJAHACHdBAEA-QYAIQMAAACOAQAgAwAA8gUAMFoAAPMFACADAAAAjgEAIAMAAI8BADAEAACQAQAgAQAAAKUBACABAAAApQEAIAMAAACjAQAgAwAApAEAMAQAAKUBACADAAAAowEAIAMAAKQBADAEAAClAQAgAwAAAKMBACADAACkAQAwBAAApQEAIAwKAADwCAAgQwAA7wgAIKQEAQAAAAGsBAAAANYEAq4EQAAAAAG7BAEAAAABwQRAAAAAAdMEAQAAAAHUBAEAAAAB1gQBAAAAAdcEAQAAAAHYBEAAAAABAVAAAPsFACAKpAQBAAAAAawEAAAA1gQCrgRAAAAAAbsEAQAAAAHBBEAAAAAB0wQBAAAAAdQEAQAAAAHWBAEAAAAB1wQBAAAAAdgEQAAAAAEBUAAA_QUAMAwKAADuCAAgQwAA7QgAIKQEAQDDCAAhrAQAAOwI1gQirgRAAMUIACG7BAEAwwgAIcEEQADFCAAh0wQBAMgIACHUBAEAyAgAIdYEAQDICAAh1wQBAMgIACHYBEAA1wgAIQIAAAClAQAgUAAA_wUAIAqkBAEAwwgAIawEAADsCNYEIq4EQADFCAAhuwQBAMMIACHBBEAAxQgAIdMEAQDICAAh1AQBAMgIACHWBAEAyAgAIdcEAQDICAAh2ARAANcIACECAAAAowEAIFAAAIEGACADAAAApQEAIFUAAPsFACBWAAD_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_BCAAlAcAIcAEIACUBwAhwQRAAIsHACEBAAAAxgYAIAEAAADGBgAgAgEAANAIACDKBQAA0QgAIAMAAAC0AQAgAwAAyQYAMAQAAMYGACADAAAAtAEAIAMAAMkGADAEAADGBgAgAwAAALQBACADAADJBgAwBAAAxgYAIAoBAADPCAAgpAQBAAAAAa4EQAAAAAG7BAEAAAABvAQgAAAAAb0EIAAAAAG-BCAAAAABvwQgAAAAAcAEIAAAAAHBBEAAAAABAVAAAM0GACAJpAQBAAAAAa4EQAAAAAG7BAEAAAABvAQgAAAAAb0EIAAAAAG-BCAAAAABvwQgAAAAAcAEIAAAAAHBBEAAAAABAVAAAM8GADAKAQAAzggAIKQEAQDDCAAhrgRAAMUIACG7BAEAwwgAIbwEIADNCAAhvQQgAM0IACG-BCAAzQgAIb8EIADNCAAhwAQgAM0IACHBBEAAxQgAIQIAAADGBgAgUAAA0QYAIAmkBAEAwwgAIa4EQADFCAAhuwQBAMMIACG8BCAAzQgAIb0EIADNCAAhvgQgAM0IACG_BCAAzQgAIcAEIADNCAAhwQRAAMUIACECAAAAtAEAIFAAANMGACADAAAAxgYAIFUAAM0GACBWAADRBgAgAQAAAMYGACABAAAAtAEAIAMPAADKCAAgXQAAzAgAIF4AAMsIACAMoQQAAI8HADCiBAAA2QYAEKMEAACPBwAwpAQBAPQGACGuBEAA9gYAIbsEAQD0BgAhvAQgAJAHACG9BCAAkAcAIb4EIACQBwAhvwQgAJAHACHABCAAkAcAIcEEQAD2BgAhAwAAALQBACADAADYBgAwWgAA2QYAIAMAAAC0AQAgAwAAyQYAMAQAAMYGACAMoQQAAIgHADCiBAAA3wYAEKMEAACIBwAwpAQBAAAAAaYEAACKB6YEIqcEQACLBwAhqARAAIsHACGpBAIAjAcAIaoEAgCMBwAhrAQAAI0HrAQirQQBAI4HACGuBEAAiwcAIQEAAADcBgAgAQAAANwGACAMoQQAAIgHADCiBAAA3wYAEKMEAACIBwAwpAQBAIkHACGmBAAAigemBCKnBEAAiwcAIagEQACLBwAhqQQCAIwHACGqBAIAjAcAIawEAACNB6wEIq0EAQCOBwAhrgRAAIsHACECrQQAAL0IACDKBQAAyQgAIAMAAADfBgAgAwAA4AYAMAQAANwGACADAAAA3wYAIAMAAOAGADAEAADcBgAgAwAAAN8GACADAADgBgAwBAAA3AYAIAmkBAEAAAABpgQAAACmBAKnBEAAAAABqARAAAAAAakEAgAAAAGqBAIAAAABrAQAAACsBAKtBAEAAAABrgRAAAAAAQFQAADkBgAgCaQEAQAAAAGmBAAAAKYEAqcEQAAAAAGoBEAAAAABqQQCAAAAAaoEAgAAAAGsBAAAAKwEAq0EAQAAAAGuBEAAAAABAVAAAOYGADAJpAQBAMMIACGmBAAAxAimBCKnBEAAxQgAIagEQADFCAAhqQQCAMYIACGqBAIAxggAIawEAADHCKwEIq0EAQDICAAhrgRAAMUIACECAAAA3AYAIFAAAOgGACAJpAQBAMMIACGmBAAAxAimBCKnBEAAxQgAIagEQADFCAAhqQQCAMYIACGqBAIAxggAIawEAADHCKwEIq0EAQDICAAhrgRAAMUIACECAAAA3wYAIFAAAOoGACADAAAA3AYAIFUAAOQGACBWAADoBgAgAQAAANwGACABAAAA3wYAIAYPAAC-CAAgWwAAvwgAIFwAAMIIACBdAADBCAAgXgAAwAgAIK0EAAC9CAAgDKEEAADzBgAwogQAAPAGABCjBAAA8wYAMKQEAQD0BgAhpgQAAPUGpgQipwRAAPYGACGoBEAA9gYAIakEAgD3BgAhqgQCAPcGACGsBAAA-AasBCKtBAEA-QYAIa4EQAD2BgAhAwAAAN8GACADAADvBgAwWgAA8AYAIAMAAADfBgAgAwAA4AYAMAQAANwGACAMoQQAAPMGADCiBAAA8AYAEKMEAADzBgAwpAQBAPQGACGmBAAA9QamBCKnBEAA9gYAIagEQAD2BgAhqQQCAPcGACGqBAIA9wYAIawEAAD4BqwEIq0EAQD5BgAhrgRAAPYGACEPDwAA_gYAIF0AAIcHACBeAACHBwAgrwQBAAAAAbAEAQAAAASxBAEAAAAEsgQBAAAAAbMEAQAAAAG0BAEAAAABtQQBAAAAAbYEAQAAAAG3BAEAAAABuAQBAAAAAbkEAQAAAAG6BAEAhgcAIQcPAAD-BgAgXQAAhQcAIF4AAIUHACCvBAAAAKYEArAEAAAApgQIsQQAAACmBAi6BAAAhAemBCILDwAA_gYAIF0AAIMHACBeAACDBwAgrwRAAAAAAbAEQAAAAASxBEAAAAAEsgRAAAAAAbMEQAAAAAG0BEAAAAABtQRAAAAAAboEQACCBwAhDQ8AAP4GACBbAACBBwAgXAAA_gYAIF0AAP4GACBeAAD-BgAgrwQCAAAAAbAEAgAAAASxBAIAAAAEsgQCAAAAAbMEAgAAAAG0BAIAAAABtQQCAAAAAboEAgCABwAhBw8AAP4GACBdAAD_BgAgXgAA_wYAIK8EAAAArAQCsAQAAACsBAixBAAAAKwECLoEAAD9BqwEIg8PAAD7BgAgXQAA_AYAIF4AAPwGACCvBAEAAAABsAQBAAAABbEEAQAAAAWyBAEAAAABswQBAAAAAbQEAQAAAAG1BAEAAAABtgQBAAAAAbcEAQAAAAG4BAEAAAABuQQBAAAAAboEAQD6BgAhDw8AAPsGACBdAAD8BgAgXgAA_AYAIK8EAQAAAAGwBAEAAAAFsQQBAAAABbIEAQAAAAGzBAEAAAABtAQBAAAAAbUEAQAAAAG2BAEAAAABtwQBAAAAAbgEAQAAAAG5BAEAAAABugQBAPoGACEIrwQCAAAAAbAEAgAAAAWxBAIAAAAFsgQCAAAAAbMEAgAAAAG0BAIAAAABtQQCAAAAAboEAgD7BgAhDK8EAQAAAAGwBAEAAAAFsQQBAAAABbIEAQAAAAGzBAEAAAABtAQBAAAAAbUEAQAAAAG2BAEAAAABtwQBAAAAAbgEAQAAAAG5BAEAAAABugQBAPwGACEHDwAA_gYAIF0AAP8GACBeAAD_BgAgrwQAAACsBAKwBAAAAKwECLEEAAAArAQIugQAAP0GrAQiCK8EAgAAAAGwBAIAAAAEsQQCAAAABLIEAgAAAAGzBAIAAAABtAQCAAAAAbUEAgAAAAG6BAIA_gYAIQSvBAAAAKwEArAEAAAArAQIsQQAAACsBAi6BAAA_wasBCINDwAA_gYAIFsAAIEHACBcAAD-BgAgXQAA_gYAIF4AAP4GACCvBAIAAAABsAQCAAAABLEEAgAAAASyBAIAAAABswQCAAAAAbQEAgAAAAG1BAIAAAABugQCAIAHACEIrwQIAAAAAbAECAAAAASxBAgAAAAEsgQIAAAAAbMECAAAAAG0BAgAAAABtQQIAAAAAboECACBBwAhCw8AAP4GACBdAACDBwAgXgAAgwcAIK8EQAAAAAGwBEAAAAAEsQRAAAAABLIEQAAAAAGzBEAAAAABtARAAAAAAbUEQAAAAAG6BEAAggcAIQivBEAAAAABsARAAAAABLEEQAAAAASyBEAAAAABswRAAAAAAbQEQAAAAAG1BEAAAAABugRAAIMHACEHDwAA_gYAIF0AAIUHACBeAACFBwAgrwQAAACmBAKwBAAAAKYECLEEAAAApgQIugQAAIQHpgQiBK8EAAAApgQCsAQAAACmBAixBAAAAKYECLoEAACFB6YEIg8PAAD-BgAgXQAAhwcAIF4AAIcHACCvBAEAAAABsAQBAAAABLEEAQAAAASyBAEAAAABswQBAAAAAbQEAQAAAAG1BAEAAAABtgQBAAAAAbcEAQAAAAG4BAEAAAABuQQBAAAAAboEAQCGBwAhDK8EAQAAAAGwBAEAAAAEsQQBAAAABLIEAQAAAAGzBAEAAAABtAQBAAAAAbUEAQAAAAG2BAEAAAABtwQBAAAAAbgEAQAAAAG5BAEAAAABugQBAIcHACEMoQQAAIgHADCiBAAA3wYAEKMEAACIBwAwpAQBAIkHACGmBAAAigemBCKnBEAAiwcAIagEQACLBwAhqQQCAIwHACGqBAIAjAcAIawEAACNB6wEIq0EAQCOBwAhrgRAAIsHACEMrwQBAAAAAbAEAQAAAASxBAEAAAAEsgQBAAAAAbMEAQAAAAG0BAEAAAABtQQBAAAAAbYEAQAAAAG3BAEAAAABuAQBAAAAAbkEAQAAAAG6BAEAhwcAIQSvBAAAAKYEArAEAAAApgQIsQQAAACmBAi6BAAAhQemBCIIrwRAAAAAAbAEQAAAAASxBEAAAAAEsgRAAAAAAbMEQAAAAAG0BEAAAAABtQRAAAAAAboEQACDBwAhCK8EAgAAAAGwBAIAAAAEsQQCAAAABLIEAgAAAAGzBAIAAAABtAQCAAAAAbUEAgAAAAG6BAIA_gYAIQSvBAAAAKwEArAEAAAArAQIsQQAAACsBAi6BAAA_wasBCIMrwQBAAAAAbAEAQAAAAWxBAEAAAAFsgQBAAAAAbMEAQAAAAG0BAEAAAABtQQBAAAAAbYEAQAAAAG3BAEAAAABuAQBAAAAAbkEAQAAAAG6BAEA_AYAIQyhBAAAjwcAMKIEAADZBgAQowQAAI8HADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACG8BCAAkAcAIb0EIACQBwAhvgQgAJAHACG_BCAAkAcAIcAEIACQBwAhwQRAAPYGACEFDwAA_gYAIF0AAJIHACBeAACSBwAgrwQgAAAAAboEIACRBwAhBQ8AAP4GACBdAACSBwAgXgAAkgcAIK8EIAAAAAG6BCAAkQcAIQKvBCAAAAABugQgAJIHACENAQAAlQcAIKEEAACTBwAwogQAALQBABCjBAAAkwcAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIbwEIACUBwAhvQQgAJQHACG-BCAAlAcAIb8EIACUBwAhwAQgAJQHACHBBEAAiwcAIQKvBCAAAAABugQgAJIHACEyGwAAlAgAIBwAAKUIACAdAACmCAAgJAAArwgAICcAAJ8IACAoAADeBwAgKgAAoAgAICsAAKEIACAsAACiCAAgLQAAowgAIC4AAKQIACAvAAD3BwAgMAAA9wcAIDEAAPcHACAyAAD3BwAgMwAA9wcAIDQAAKcIACA2AACoCAAgNwAAqAgAIDgAAJUIACA5AACpCAAgOgAAqggAID0AAKsIACA-AACrCAAgPwAAlggAIEAAAJYIACBBAACsCAAgQgAArQgAIEQAAK4IACBFAACuCAAgRwAAsAgAIEgAALAIACBJAACxCAAgSgAAsggAIKEEAACeCAAwogQAAA4AEKMEAACeCAAwpAQBAIkHACGuBEAAiwcAIcEEQACLBwAhwwQBAIkHACHNBCAAlAcAIYoFQADkBwAhuwUBAIkHACG8BSAAlAcAIb0FQADkBwAhvgUCAIwHACG_BUAA5AcAIcgFAAAOACDJBQAADgAgDKEEAACWBwAwogQAAMMGABCjBAAAlgcAMKQEAQD0BgAhpgQAAJcHxgQirAQAAJgHxwQirQQBAPkGACGuBEAA9gYAIcIEAQD5BgAhwwQBAPQGACHEBAEA9AYAIccEQACZBwAhBw8AAP4GACBdAACfBwAgXgAAnwcAIK8EAAAAxgQCsAQAAADGBAixBAAAAMYECLoEAACeB8YEIgcPAAD-BgAgXQAAnQcAIF4AAJ0HACCvBAAAAMcEArAEAAAAxwQIsQQAAADHBAi6BAAAnAfHBCILDwAA-wYAIF0AAJsHACBeAACbBwAgrwRAAAAAAbAEQAAAAAWxBEAAAAAFsgRAAAAAAbMEQAAAAAG0BEAAAAABtQRAAAAAAboEQACaBwAhCw8AAPsGACBdAACbBwAgXgAAmwcAIK8EQAAAAAGwBEAAAAAFsQRAAAAABbIEQAAAAAGzBEAAAAABtARAAAAAAbUEQAAAAAG6BEAAmgcAIQivBEAAAAABsARAAAAABbEEQAAAAAWyBEAAAAABswRAAAAAAbQEQAAAAAG1BEAAAAABugRAAJsHACEHDwAA_gYAIF0AAJ0HACBeAACdBwAgrwQAAADHBAKwBAAAAMcECLEEAAAAxwQIugQAAJwHxwQiBK8EAAAAxwQCsAQAAADHBAixBAAAAMcECLoEAACdB8cEIgcPAAD-BgAgXQAAnwcAIF4AAJ8HACCvBAAAAMYEArAEAAAAxgQIsQQAAADGBAi6BAAAngfGBCIErwQAAADGBAKwBAAAAMYECLEEAAAAxgQIugQAAJ8HxgQiDKEEAACgBwAwogQAAK8GABCjBAAAoAcAMKQEAQD0BgAhrgRAAPYGACHBBEAA9gYAIcgEAQD0BgAhyQQBAPQGACHKBAEA-QYAIcsEQAD2BgAhzARAAJkHACHNBCAAkAcAIQmhBAAAoQcAMKIEAACbBgAQowQAAKEHADCkBAEA9AYAIa4EQAD2BgAhzgQBAPQGACHPBAEA9AYAIdEEAACiB9EEItIEAQD5BgAhBw8AAP4GACBdAACkBwAgXgAApAcAIK8EAAAA0QQCsAQAAADRBAixBAAAANEECLoEAACjB9EEIgcPAAD-BgAgXQAApAcAIF4AAKQHACCvBAAAANEEArAEAAAA0QQIsQQAAADRBAi6BAAAowfRBCIErwQAAADRBAKwBAAAANEECLEEAAAA0QQIugQAAKQH0QQiDaEEAAClBwAwogQAAIcGABCjBAAApQcAMKQEAQD0BgAhrAQAAKYH1gQirgRAAPYGACG7BAEA9AYAIcEEQAD2BgAh0wQBAPkGACHUBAEA-QYAIdYEAQD5BgAh1wQBAPkGACHYBEAAmQcAIQcPAAD-BgAgXQAAqAcAIF4AAKgHACCvBAAAANYEArAEAAAA1gQIsQQAAADWBAi6BAAApwfWBCIHDwAA_gYAIF0AAKgHACBeAACoBwAgrwQAAADWBAKwBAAAANYECLEEAAAA1gQIugQAAKcH1gQiBK8EAAAA1gQCsAQAAADWBAixBAAAANYECLoEAACoB9YEIguhBAAAqQcAMKIEAADzBQAQowQAAKkHADCkBAEA9AYAIa4EQAD2BgAhwQRAAPYGACHZBAEA9AYAIdoEAQD0BgAh2wQBAPQGACHcBCAAkAcAId0EAQD5BgAhB6EEAACqBwAwogQAAN8FABCjBAAAqgcAMKQEAQD0BgAhzgQBAPQGACHeBAEA9AYAId8EQAD2BgAhCqEEAACrBwAwogQAAMsFABCjBAAAqwcAMKQEAQD0BgAhrgRAAPYGACG7BAEA9AYAIcEEQAD2BgAh4AQBAPQGACHhBAEA-QYAIeIEIACQBwAhB6EEAACsBwAwogQAALcFABCjBAAArAcAMKQEAQD0BgAhrgRAAPYGACG7BAEA9AYAIeMEAQD0BgAhDaEEAACtBwAwogQAAKMFABCjBAAArQcAMKQEAQD0BgAhrAQAAK4H5gQirgRAAPYGACHBBEAA9gYAIc4EAQD0BgAh2gQBAPQGACHbBAEA9AYAIeQEAgD3BgAh5gRAAJkHACHnBAIA9wYAIQcPAAD-BgAgXQAAsAcAIF4AALAHACCvBAAAAOYEArAEAAAA5gQIsQQAAADmBAi6BAAArwfmBCIHDwAA_gYAIF0AALAHACBeAACwBwAgrwQAAADmBAKwBAAAAOYECLEEAAAA5gQIugQAAK8H5gQiBK8EAAAA5gQCsAQAAADmBAixBAAAAOYECLoEAACwB-YEIgmhBAAAsQcAMKIEAACPBQAQowQAALEHADCkBAEA9AYAIa4EQAD2BgAhwQRAAPYGACHdBAEA9AYAIegEAQD0BgAh6QQBAPQGACELoQQAALIHADCiBAAA-wQAEKMEAACyBwAwpAQBAPQGACGuBEAA9gYAIbsEAQD0BgAh0QQBAPQGACHqBAEA-QYAIesEAQD5BgAh7AQAALMHACDtBAEA-QYAIQ8PAAD7BgAgXQAAtAcAIF4AALQHACCvBIAAAAABsgSAAAAAAbMEgAAAAAG0BIAAAAABtQSAAAAAAboEgAAAAAHuBAEAAAAB7wQBAAAAAfAEAQAAAAHxBIAAAAAB8gSAAAAAAfMEgAAAAAEMrwSAAAAAAbIEgAAAAAGzBIAAAAABtASAAAAAAbUEgAAAAAG6BIAAAAAB7gQBAAAAAe8EAQAAAAHwBAEAAAAB8QSAAAAAAfIEgAAAAAHzBIAAAAABDaEEAAC1BwAwogQAAOcEABCjBAAAtQcAMKQEAQD0BgAhrAQAALcH9wQirgRAAPYGACHKBAAAtgf2BCLOBAEA9AYAIdYEAQD5BgAh2ARAAJkHACHhBAEA-QYAIeMEAQD5BgAh9AQBAPQGACEHDwAA_gYAIF0AALsHACBeAAC7BwAgrwQAAAD2BAKwBAAAAPYECLEEAAAA9gQIugQAALoH9gQiBw8AAP4GACBdAAC5BwAgXgAAuQcAIK8EAAAA9wQCsAQAAAD3BAixBAAAAPcECLoEAAC4B_cEIgcPAAD-BgAgXQAAuQcAIF4AALkHACCvBAAAAPcEArAEAAAA9wQIsQQAAAD3BAi6BAAAuAf3BCIErwQAAAD3BAKwBAAAAPcECLEEAAAA9wQIugQAALkH9wQiBw8AAP4GACBdAAC7BwAgXgAAuwcAIK8EAAAA9gQCsAQAAAD2BAixBAAAAPYECLoEAAC6B_YEIgSvBAAAAPYEArAEAAAA9gQIsQQAAAD2BAi6BAAAuwf2BCIOoQQAALwHADCiBAAA0wQAEKMEAAC8BwAwpAQBAPQGACGuBEAA9gYAIbsEAQD0BgAhwQRAAPYGACH3BCAAkAcAIfgEIACQBwAh-QQgAJAHACH6BCAAkAcAIfsEIACQBwAh_AQgAJAHACH9BCAAkAcAIQ8BAACVBwAgoQQAAL0HADCiBAAAeQAQowQAAL0HADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHBBEAAiwcAIfcEIACUBwAh-AQgAJQHACH5BCAAlAcAIfoEIACUBwAh-wQgAJQHACH8BCAAlAcAIf0EIACUBwAhDFAAALMHACChBAAAvgcAMKIEAAC9BAAQowQAAL4HADCkBAEA9AYAIaYEAAC_B4AFIq4EQAD2BgAhwgQBAPQGACHaBAEA9AYAIf4EAQD5BgAhgAUBAPkGACGBBUAAmQcAIQcPAAD-BgAgXQAAwQcAIF4AAMEHACCvBAAAAIAFArAEAAAAgAUIsQQAAACABQi6BAAAwAeABSIHDwAA_gYAIF0AAMEHACBeAADBBwAgrwQAAACABQKwBAAAAIAFCLEEAAAAgAUIugQAAMAHgAUiBK8EAAAAgAUCsAQAAACABQixBAAAAIAFCLoEAADBB4AFIgehBAAAwgcAMKIEAACpBAAQowQAAMIHADCkBAEA9AYAIa4EQAD2BgAhggUBAPQGACGDBQEA9AYAIQqhBAAAwwcAMKIEAACVBAAQowQAAMMHADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACHOBAEA9AYAIYQFAgD3BgAhhQUCAPcGACGGBUAA9gYAIQehBAAAxAcAMKIEAACBBAAQowQAAMQHADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACHOBAEA9AYAIQehBAAAxQcAMKIEAADtAwAQowQAAMUHADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACHOBAEA9AYAIQ2hBAAAxgcAMKIEAADZAwAQowQAAMYHADCkBAEA9AYAIa4EQAD2BgAhwQRAAPYGACHIBAEA9AYAIc4EAQD0BgAh2wQBAPQGACGHBQEA-QYAIYgFQACZBwAhiQUgAJAHACGKBUAAmQcAIQihBAAAxwcAMKIEAADFAwAQowQAAMcHADCkBAEA9AYAIa4EQAD2BgAhwQRAAPYGACHZBAEA9AYAIeAEAQD0BgAhC6EEAADIBwAwogQAALEDABCjBAAAyAcAMKQEAQD0BgAhrgRAAPYGACHBBEAA9gYAIdkEAQD0BgAh4AQBAPQGACHhBAEA-QYAIYsFAQD0BgAhjAUBAPkGACEKoQQAAMkHADCiBAAAnQMAEKMEAADJBwAwpAQBAPQGACGuBEAA9gYAIcEEQAD2BgAh2QQBAPQGACHgBAEA9AYAIeEEAQD5BgAhjAUBAPkGACEmoQQAAMoHADCiBAAAiQMAEKMEAADKBwAwpAQBAPQGACGsBAAAyweUBSKuBEAA9gYAIcEEQAD2BgAhyAQBAPQGACHWBAEA-QYAIdgEQACZBwAh2QQBAPQGACHaBAEA9AYAIdsEAQD0BgAh3QQBAPkGACHkBAIA9wYAIeYEQACZBwAhiQUgAJAHACGKBUAAmQcAIYsFAQD5BgAhjQUBAPQGACGOBQEA-QYAIY8FAQD5BgAhkAUBAPkGACGRBQEA-QYAIZIFAQD5BgAhlQUAAMwHlQUilgVAAJkHACGXBQIA9wYAIZgFAgD3BgAhmQUCAPcGACGaBQIA9wYAIZsFAgD3BgAhnAUgAJAHACGdBUAAmQcAIZ4FQACZBwAhnwUBAPkGACGgBQEA-QYAIaEFAQD5BgAhBw8AAP4GACBdAADQBwAgXgAA0AcAIK8EAAAAlAUCsAQAAACUBQixBAAAAJQFCLoEAADPB5QFIgcPAAD-BgAgXQAAzgcAIF4AAM4HACCvBAAAAJUFArAEAAAAlQUIsQQAAACVBQi6BAAAzQeVBSIHDwAA_gYAIF0AAM4HACBeAADOBwAgrwQAAACVBQKwBAAAAJUFCLEEAAAAlQUIugQAAM0HlQUiBK8EAAAAlQUCsAQAAACVBQixBAAAAJUFCLoEAADOB5UFIgcPAAD-BgAgXQAA0AcAIF4AANAHACCvBAAAAJQFArAEAAAAlAUIsQQAAACUBQi6BAAAzweUBSIErwQAAACUBQKwBAAAAJQFCLEEAAAAlAUIugQAANAHlAUiEKEEAADRBwAwogQAAPUCABCjBAAA0QcAMKQEAQD0BgAhpgQAANIHpgUirgRAAPYGACHBBEAA9gYAIeoEAQD5BgAhigVAAJkHACGiBQEA9AYAIaMFAQD5BgAhpAUBAPQGACGmBQEA-QYAIacFAgDTBwAhqAUCANMHACGpBQIA0wcAIQcPAAD-BgAgXQAA1wcAIF4AANcHACCvBAAAAKYFArAEAAAApgUIsQQAAACmBQi6BAAA1gemBSINDwAA-wYAIFsAANUHACBcAAD7BgAgXQAA-wYAIF4AAPsGACCvBAIAAAABsAQCAAAABbEEAgAAAAWyBAIAAAABswQCAAAAAbQEAgAAAAG1BAIAAAABugQCANQHACENDwAA-wYAIFsAANUHACBcAAD7BgAgXQAA-wYAIF4AAPsGACCvBAIAAAABsAQCAAAABbEEAgAAAAWyBAIAAAABswQCAAAAAbQEAgAAAAG1BAIAAAABugQCANQHACEIrwQIAAAAAbAECAAAAAWxBAgAAAAFsgQIAAAAAbMECAAAAAG0BAgAAAABtQQIAAAAAboECADVBwAhBw8AAP4GACBdAADXBwAgXgAA1wcAIK8EAAAApgUCsAQAAACmBQixBAAAAKYFCLoEAADWB6YFIgSvBAAAAKYFArAEAAAApgUIsQQAAACmBQi6BAAA1wemBSIJoQQAANgHADCiBAAA4QIAEKMEAADYBwAwpAQBAPQGACGuBEAA9gYAIbsEAQD0BgAhqgUBAPQGACGrBUAA9gYAIawFQACZBwAhCaEEAADZBwAwogQAAM0CABCjBAAA2QcAMKQEAQD0BgAhrgRAAPYGACG7BAEA9AYAIaoFAQD0BgAhqwVAAPYGACGsBUAAmQcAIQ2hBAAA2gcAMKIEAAC5AgAQowQAANoHADCkBAEA9AYAIa4EQAD2BgAhuwQBAPQGACHBBEAA9gYAIe0EAQD5BgAhqwVAAPYGACGtBQEA9AYAIa4FAQD5BgAhrwVAAPYGACGwBUAAmQcAIQahBAAA2wcAMKIEAAClAgAQowQAANsHADCkBAEA9AYAIbsEAQD0BgAhsQUBAPQGACEIoQQAANwHADCiBAAAkQIAEKMEAADcBwAwpAQBAPQGACGuBEAA9gYAIcEEQAD2BgAh4AQBAPQGACHhBAEA-QYAIQkoAADeBwAgoQQAAN0HADCiBAAAgAIAEKMEAADdBwAwpAQBAIkHACGuBEAAiwcAIcEEQACLBwAh4AQBAIkHACHhBAEAjgcAIQOyBQAAZAAgswUAAGQAILQFAABkACAOoQQAAN8HADCiBAAA-gEAEKMEAADfBwAwpAQBAPQGACGuBEAA9gYAIbsEAQD0BgAhwQRAAPYGACGKBUAAmQcAIbUFAQD5BgAhtgUBAPQGACG3BQEA-QYAIbgFAQD5BgAhuQUBAPkGACG6BQEA-QYAIQ6hBAAA4AcAMKIEAADmAQAQowQAAOAHADCkBAEA9AYAIa4EQAD2BgAhwQRAAPYGACHDBAEA9AYAIc0EIACQBwAhigVAAJkHACG7BQEA9AYAIbwFIACQBwAhvQVAAJkHACG-BQIA9wYAIb8FQACZBwAhDTsAAOUHACChBAAA4QcAMKIEAACvAQAQowQAAOEHADCkBAEAiQcAIaYEAADiB8YEIqwEAADjB8cEIq0EAQCOBwAhrgRAAIsHACHCBAEAjgcAIcMEAQCJBwAhxAQBAIkHACHHBEAA5AcAIQSvBAAAAMYEArAEAAAAxgQIsQQAAADGBAi6BAAAnwfGBCIErwQAAADHBAKwBAAAAMcECLEEAAAAxwQIugQAAJ0HxwQiCK8EQAAAAAGwBEAAAAAFsQRAAAAABbIEQAAAAAGzBEAAAAABtARAAAAAAbUEQAAAAAG6BEAAmwcAITIbAACUCAAgHAAApQgAIB0AAKYIACAkAACvCAAgJwAAnwgAICgAAN4HACAqAACgCAAgKwAAoQgAICwAAKIIACAtAACjCAAgLgAApAgAIC8AAPcHACAwAAD3BwAgMQAA9wcAIDIAAPcHACAzAAD3BwAgNAAApwgAIDYAAKgIACA3AACoCAAgOAAAlQgAIDkAAKkIACA6AACqCAAgPQAAqwgAID4AAKsIACA_AACWCAAgQAAAlggAIEEAAKwIACBCAACtCAAgRAAArggAIEUAAK4IACBHAACwCAAgSAAAsAgAIEkAALEIACBKAACyCAAgoQQAAJ4IADCiBAAADgAQowQAAJ4IADCkBAEAiQcAIa4EQACLBwAhwQRAAIsHACHDBAEAiQcAIc0EIACUBwAhigVAAOQHACG7BQEAiQcAIbwFIACUBwAhvQVAAOQHACG-BQIAjAcAIb8FQADkBwAhyAUAAA4AIMkFAAAOACAOBgAAlQcAIEYAAJUHACChBAAA5gcAMKIEAACqAQAQowQAAOYHADCkBAEAiQcAIa4EQACLBwAhwQRAAIsHACHIBAEAiQcAIckEAQCJBwAhygQBAI4HACHLBEAAiwcAIcwEQADkBwAhzQQgAJQHACEPCgAA5QcAIEMAAJUHACChBAAA5wcAMKIEAACjAQAQowQAAOcHADCkBAEAiQcAIawEAADoB9YEIq4EQACLBwAhuwQBAIkHACHBBEAAiwcAIdMEAQCOBwAh1AQBAI4HACHWBAEAjgcAIdcEAQCOBwAh2ARAAOQHACEErwQAAADWBAKwBAAAANYECLEEAAAA1gQIugQAAKgH1gQiCgEAAJUHACChBAAA6QcAMKIEAACfAQAQowQAAOkHADCkBAEAiQcAIa4EQACLBwAhwQRAAIsHACHdBAEAiQcAIegEAQCJBwAh6QQBAIkHACEMAQAAlQcAIKEEAADqBwAwogQAAJsBABCjBAAA6gcAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIdEEAQCJBwAh6gQBAI4HACHrBAEAjgcAIewEAADrBwAg7QQBAI4HACEMrwSAAAAAAbIEgAAAAAGzBIAAAAABtASAAAAAAbUEgAAAAAG6BIAAAAAB7gQBAAAAAe8EAQAAAAHwBAEAAAAB8QSAAAAAAfIEgAAAAAHzBIAAAAABDjsAAJUHACA8AADlBwAgUAAA6wcAIKEEAADsBwAwogQAAJMBABCjBAAA7AcAMKQEAQCJBwAhpgQAAO0HgAUirgRAAIsHACHCBAEAiQcAIdoEAQCJBwAh_gQBAI4HACGABQEAjgcAIYEFQADkBwAhBK8EAAAAgAUCsAQAAACABQixBAAAAIAFCLoEAADBB4AFIgwIAADlBwAgoQQAAO4HADCiBAAAjgEAEKMEAADuBwAwpAQBAIkHACGuBEAAiwcAIcEEQACLBwAh2QQBAIkHACHaBAEAiQcAIdsEAQCJBwAh3AQgAJQHACHdBAEAjgcAIQwBAACVBwAgHwAA8AcAIKEEAADvBwAwogQAAIoBABCjBAAA7wcAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIcEEQACLBwAh4AQBAIkHACHhBAEAjgcAIeIEIACUBwAhA7IFAABJACCzBQAASQAgtAUAAEkAIAKCBQEAAAABgwUBAAAAAQk1AACVBwAgNgAAlQcAIKEEAADyBwAwogQAAIQBABCjBAAA8gcAMKQEAQCJBwAhrgRAAIsHACGCBQEAiQcAIYMFAQCJBwAhEwIAAJUHACAFAAD2BwAgJQAA9wcAIKEEAADzBwAwogQAAAUAEKMEAADzBwAwpAQBAIkHACGmBAAA9AemBSKuBEAAiwcAIcEEQACLBwAh6gQBAI4HACGKBUAA5AcAIaIFAQCJBwAhowUBAI4HACGkBQEAiQcAIaYFAQCOBwAhpwUCAPUHACGoBQIA9QcAIakFAgD1BwAhBK8EAAAApgUCsAQAAACmBQixBAAAAKYFCLoEAADXB6YFIgivBAIAAAABsAQCAAAABbEEAgAAAAWyBAIAAAABswQCAAAAAbQEAgAAAAG1BAIAAAABugQCAPsGACEDsgUAAAMAILMFAAADACC0BQAAAwAgA7IFAAAKACCzBQAACgAgtAUAAAoAIAoBAACVBwAgoQQAAPgHADCiBAAAcgAQowQAAPgHADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACGqBQEAiQcAIasFQACLBwAhrAVAAOQHACEKAQAAlQcAIKEEAAD5BwAwogQAAG4AEKMEAAD5BwAwpAQBAIkHACGuBEAAiwcAIbsEAQCJBwAhqgUBAIkHACGrBUAAiwcAIawFQADkBwAhDgEAAJUHACChBAAA-gcAMKIEAABqABCjBAAA-gcAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIcEEQACLBwAh7QQBAI4HACGrBUAAiwcAIa0FAQCJBwAhrgUBAI4HACGvBUAAiwcAIbAFQADkBwAhArsEAQAAAAGxBQEAAAABCAEAAJUHACApAAD9BwAgoQQAAPwHADCiBAAAZAAQowQAAPwHADCkBAEAiQcAIbsEAQCJBwAhsQUBAIkHACELKAAA3gcAIKEEAADdBwAwogQAAIACABCjBAAA3QcAMKQEAQCJBwAhrgRAAIsHACHBBEAAiwcAIeAEAQCJBwAh4QQBAI4HACHIBQAAgAIAIMkFAACAAgAgCxQAAIAIACAjAACVBwAgoQQAAP4HADCiBAAAVAAQowQAAP4HADCkBAEAiQcAIa4EQACLBwAhzgQBAIkHACHPBAEAiQcAIdEEAAD_B9EEItIEAQCOBwAhBK8EAAAA0QQCsAQAAADRBAixBAAAANEECLoEAACkB9EEIjoGAACVBwAgBwAAlQcAIAgAAOUHACAJAADlBwAgCgAA5QcAIAsAALYIACAOAAC5CAAgEQAAtwgAIBIAALgIACATAAC6CAAgGgAAlggAIBsAAJQIACAcAAClCAAgHQAApggAIB4AAKcIACAhAADwBwAgIgAAuwgAICQAAK8IACChBAAAswgAMKIEAAAKABCjBAAAswgAMKQEAQCJBwAhrAQAALQIlAUirgRAAIsHACHBBEAAiwcAIcgEAQCJBwAh1gQBAI4HACHYBEAA5AcAIdkEAQCJBwAh2gQBAIkHACHbBAEAiQcAId0EAQCOBwAh5AQCAIwHACHmBEAA5AcAIYkFIACUBwAhigVAAOQHACGLBQEAjgcAIY0FAQCJBwAhjgUBAI4HACGPBQEAjgcAIZAFAQCOBwAhkQUBAI4HACGSBQEAjgcAIZUFAAC1CJUFIpYFQADkBwAhlwUCAIwHACGYBQIAjAcAIZkFAgCMBwAhmgUCAIwHACGbBQIAjAcAIZwFIACUBwAhnQVAAOQHACGeBUAA5AcAIZ8FAQCOBwAhoAUBAI4HACGhBQEAjgcAIcgFAAAKACDJBQAACgAgDhQAAIAIACChBAAAgQgAMKIEAABPABCjBAAAgQgAMKQEAQCJBwAhrAQAAIII5gQirgRAAIsHACHBBEAAiwcAIc4EAQCJBwAh2gQBAIkHACHbBAEAiQcAIeQEAgCMBwAh5gRAAOQHACHnBAIAjAcAIQSvBAAAAOYEArAEAAAA5gQIsQQAAADmBAi6BAAAsAfmBCICzgQBAAAAAd4EAQAAAAEJFAAAgAgAICAAAIUIACChBAAAhAgAMKIEAABJABCjBAAAhAgAMKQEAQCJBwAhzgQBAIkHACHeBAEAiQcAId8EQACLBwAhDgEAAJUHACAfAADwBwAgoQQAAO8HADCiBAAAigEAEKMEAADvBwAwpAQBAIkHACGuBEAAiwcAIbsEAQCJBwAhwQRAAIsHACHgBAEAiQcAIeEEAQCOBwAh4gQgAJQHACHIBQAAigEAIMkFAACKAQAgArsEAQAAAAHOBAEAAAABDAEAAJUHACAUAACACAAgoQQAAIcIADCiBAAARQAQowQAAIcIADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHOBAEAiQcAIYQFAgCMBwAhhQUCAIwHACGGBUAAiwcAIQK7BAEAAAABzgQBAAAAAQkBAACVBwAgFAAAgAgAIKEEAACJCAAwogQAAEEAEKMEAACJCAAwpAQBAIkHACGuBEAAiwcAIbsEAQCJBwAhzgQBAIkHACECuwQBAAAAAc4EAQAAAAEJAQAAlQcAIBQAAIAIACChBAAAiwgAMKIEAAA9ABCjBAAAiwgAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIc4EAQCJBwAhEQoAAOUHACAUAACACAAgFwAAjwgAIBkAAJUHACChBAAAjAgAMKIEAAA0ABCjBAAAjAgAMKQEAQCJBwAhrAQAAI4I9wQirgRAAIsHACHKBAAAjQj2BCLOBAEAiQcAIdYEAQCOBwAh2ARAAOQHACHhBAEAjgcAIeMEAQCOBwAh9AQBAIkHACEErwQAAAD2BAKwBAAAAPYECLEEAAAA9gQIugQAALsH9gQiBK8EAAAA9wQCsAQAAAD3BAixBAAAAPcECLoEAAC5B_cEIhUGAACVBwAgFAAAgAgAIBUAAI8IACAWAACUCAAgGAAAlQgAIBoAAJYIACChBAAAkwgAMKIEAAAqABCjBAAAkwgAMKQEAQCJBwAhrgRAAIsHACHBBEAAiwcAIcgEAQCJBwAhzgQBAIkHACHbBAEAiQcAIYcFAQCOBwAhiAVAAOQHACGJBSAAlAcAIYoFQADkBwAhyAUAACoAIMkFAAAqACACuwQBAAAAAeMEAQAAAAEJAQAAlQcAIBcAAJIIACChBAAAkQgAMKIEAAAwABCjBAAAkQgAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIeMEAQCJBwAhFQYAAJUHACAUAACACAAgFQAAjwgAIBYAAJQIACAYAACVCAAgGgAAlggAIKEEAACTCAAwogQAACoAEKMEAACTCAAwpAQBAIkHACGuBEAAiwcAIcEEQACLBwAhyAQBAIkHACHOBAEAiQcAIdsEAQCJBwAhhwUBAI4HACGIBUAA5AcAIYkFIACUBwAhigVAAOQHACHIBQAAKgAgyQUAACoAIBMGAACVBwAgFAAAgAgAIBUAAI8IACAWAACUCAAgGAAAlQgAIBoAAJYIACChBAAAkwgAMKIEAAAqABCjBAAAkwgAMKQEAQCJBwAhrgRAAIsHACHBBEAAiwcAIcgEAQCJBwAhzgQBAIkHACHbBAEAiQcAIYcFAQCOBwAhiAVAAOQHACGJBSAAlAcAIYoFQADkBwAhA7IFAAAqACCzBQAAKgAgtAUAACoAIAOyBQAAMAAgswUAADAAILQFAAAwACADsgUAADQAILMFAAA0ACC0BQAANAAgCQwAAPcHACChBAAAlwgAMKIEAAAiABCjBAAAlwgAMKQEAQCJBwAhrgRAAIsHACHBBEAAiwcAIdkEAQCJBwAh4AQBAIkHACEC4AQBAAAAAYsFAQAAAAEC2QQBAAAAAYsFAQAAAAENDAAA9wcAIA4AAJsIACChBAAAmggAMKIEAAAZABCjBAAAmggAMKQEAQCJBwAhrgRAAIsHACHBBEAAiwcAIdkEAQCJBwAh4AQBAIkHACHhBAEAjgcAIYsFAQCJBwAhjAUBAI4HACEPDAAA9wcAIA0AAPcHACAQAACdCAAgoQQAAJwIADCiBAAAEwAQowQAAJwIADCkBAEAiQcAIa4EQACLBwAhwQRAAIsHACHZBAEAiQcAIeAEAQCJBwAh4QQBAI4HACGMBQEAjgcAIcgFAAATACDJBQAAEwAgDQwAAPcHACANAAD3BwAgEAAAnQgAIKEEAACcCAAwogQAABMAEKMEAACcCAAwpAQBAIkHACGuBEAAiwcAIcEEQACLBwAh2QQBAIkHACHgBAEAiQcAIeEEAQCOBwAhjAUBAI4HACEDsgUAABkAILMFAAAZACC0BQAAGQAgMBsAAJQIACAcAAClCAAgHQAApggAICQAAK8IACAnAACfCAAgKAAA3gcAICoAAKAIACArAAChCAAgLAAAoggAIC0AAKMIACAuAACkCAAgLwAA9wcAIDAAAPcHACAxAAD3BwAgMgAA9wcAIDMAAPcHACA0AACnCAAgNgAAqAgAIDcAAKgIACA4AACVCAAgOQAAqQgAIDoAAKoIACA9AACrCAAgPgAAqwgAID8AAJYIACBAAACWCAAgQQAArAgAIEIAAK0IACBEAACuCAAgRQAArggAIEcAALAIACBIAACwCAAgSQAAsQgAIEoAALIIACChBAAAnggAMKIEAAAOABCjBAAAnggAMKQEAQCJBwAhrgRAAIsHACHBBEAAiwcAIcMEAQCJBwAhzQQgAJQHACGKBUAA5AcAIbsFAQCJBwAhvAUgAJQHACG9BUAA5AcAIb4FAgCMBwAhvwVAAOQHACESAQAAlQcAICYAALYIACChBAAAvAgAMKIEAAADABCjBAAAvAgAMKQEAQCJBwAhrgRAAIsHACG7BAEAiQcAIcEEQACLBwAhigVAAOQHACG1BQEAjgcAIbYFAQCJBwAhtwUBAI4HACG4BQEAjgcAIbkFAQCOBwAhugUBAI4HACHIBQAAAwAgyQUAAAMAIAOyBQAAagAgswUAAGoAILQFAABqACADsgUAAG4AILMFAABuACC0BQAAbgAgA7IFAAByACCzBQAAcgAgtAUAAHIAIAOyBQAABQAgswUAAAUAILQFAAAFACARAQAAlQcAIKEEAAC9BwAwogQAAHkAEKMEAAC9BwAwpAQBAIkHACGuBEAAiwcAIbsEAQCJBwAhwQRAAIsHACH3BCAAlAcAIfgEIACUBwAh-QQgAJQHACH6BCAAlAcAIfsEIACUBwAh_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_AADrDwAgQAAA6w8AIEEAAOwPACBCAADtDwAgRAAA7g8AIEUAAO4PACBHAADwDwAgSAAA8A8AIEkAAPEPACBKAADyDwAgigUAAL0IACC9BQAAvQgAIL8FAAC9CAAgygUAAPMPACABuQQBAAAAAQAAAAHOBQAAAMYEAgHOBQAAAMcEAgHOBUAAAAABB1UAAMgSACBWAADLEgAgywUAAMkSACDMBQAAyhIAIM8FAAAOACDQBQAADgAg0QUAAAEAIANVAADIEgAgywUAAMkSACDRBQAAAQAgAAAABVUAAMASACBWAADGEgAgywUAAMESACDMBQAAxRIAINEFAAABACAFVQAAvhIAIFYAAMMSACDLBQAAvxIAIMwFAADCEgAg0QUAAAEAIANVAADAEgAgywUAAMESACDRBQAAAQAgA1UAAL4SACDLBQAAvxIAINEFAAABACAAAAABzgUAAADRBAIFVQAAthIAIFYAALwSACDLBQAAtxIAIMwFAAC7EgAg0QUAAAwAIAVVAAC0EgAgVgAAuRIAIMsFAAC1EgAgzAUAALgSACDRBQAAAQAgA1UAALYSACDLBQAAtxIAINEFAAAMACADVQAAtBIAIMsFAAC1EgAg0QUAAAEAIAAAAAHOBQAAANYEAgVVAACsEgAgVgAAshIAIMsFAACtEgAgzAUAALESACDRBQAAAQAgB1UAAKoSACBWAACvEgAgywUAAKsSACDMBQAArhIAIM8FAAAOACDQBQAADgAg0QUAAAEAIANVAACsEgAgywUAAK0SACDRBQAAAQAgA1UAAKoSACDLBQAAqxIAINEFAAABACAAAAAHVQAApRIAIFYAAKgSACDLBQAAphIAIMwFAACnEgAgzwUAAA4AINAFAAAOACDRBQAAAQAgA1UAAKUSACDLBQAAphIAINEFAAABACAAAAAFVQAAnRIAIFYAAKMSACDLBQAAnhIAIMwFAACiEgAg0QUAAIwBACAFVQAAmxIAIFYAAKASACDLBQAAnBIAIMwFAACfEgAg0QUAAAwAIANVAACdEgAgywUAAJ4SACDRBQAAjAEAIANVAACbEgAgywUAAJwSACDRBQAADAAgAAAABVUAAJUSACBWAACZEgAgywUAAJYSACDMBQAAmBIAINEFAAABACALVQAAggkAMFYAAIcJADDLBQAAgwkAMMwFAACECQAwzQUAAIUJACDOBQAAhgkAMM8FAACGCQAw0AUAAIYJADDRBQAAhgkAMNIFAACICQAw0wUAAIkJADAEFAAA_AgAIKQEAQAAAAHOBAEAAAAB3wRAAAAAAQIAAABLACBVAACNCQAgAwAAAEsAIFUAAI0JACBWAACMCQAgAVAAAJcSADAKFAAAgAgAICAAAIUIACChBAAAhAgAMKIEAABJABCjBAAAhAgAMKQEAQAAAAHOBAEAiQcAId4EAQCJBwAh3wRAAIsHACHCBQAAgwgAIAIAAABLACBQAACMCQAgAgAAAIoJACBQAACLCQAgB6EEAACJCQAwogQAAIoJABCjBAAAiQkAMKQEAQCJBwAhzgQBAIkHACHeBAEAiQcAId8EQACLBwAhB6EEAACJCQAwogQAAIoJABCjBAAAiQkAMKQEAQCJBwAhzgQBAIkHACHeBAEAiQcAId8EQACLBwAhA6QEAQDDCAAhzgQBAMMIACHfBEAAxQgAIQQUAAD6CAAgpAQBAMMIACHOBAEAwwgAId8EQADFCAAhBBQAAPwIACCkBAEAAAABzgQBAAAAAd8EQAAAAAEDVQAAlRIAIMsFAACWEgAg0QUAAAEAIARVAACCCQAwywUAAIMJADDNBQAAhQkAINEFAACGCQAwAAAABVUAAI0SACBWAACTEgAgywUAAI4SACDMBQAAkhIAINEFAAAsACAFVQAAixIAIFYAAJASACDLBQAAjBIAIMwFAACPEgAg0QUAAAEAIANVAACNEgAgywUAAI4SACDRBQAALAAgA1UAAIsSACDLBQAAjBIAINEFAAABACAAAAAAAAHOBQAAAOYEAgVVAACGEgAgVgAAiRIAIMsFAACHEgAgzAUAAIgSACDRBQAADAAgA1UAAIYSACDLBQAAhxIAINEFAAAMACAAAAAFVQAAgRIAIFYAAIQSACDLBQAAghIAIMwFAACDEgAg0QUAAAEAIANVAACBEgAgywUAAIISACDRBQAAAQAgAAAABVUAAPwRACBWAAD_EQAgywUAAP0RACDMBQAA_hEAINEFAAABACADVQAA_BEAIMsFAAD9EQAg0QUAAAEAIAAAAAHOBQAAAPYEAgHOBQAAAPcEAgVVAADuEQAgVgAA-hEAIMsFAADvEQAgzAUAAPkRACDRBQAAAQAgB1UAAOwRACBWAAD3EQAgywUAAO0RACDMBQAA9hEAIM8FAAAOACDQBQAADgAg0QUAAAEAIAVVAADqEQAgVgAA9BEAIMsFAADrEQAgzAUAAPMRACDRBQAADAAgB1UAAOgRACBWAADxEQAgywUAAOkRACDMBQAA8BEAIM8FAAAqACDQBQAAKgAg0QUAACwAIANVAADuEQAgywUAAO8RACDRBQAAAQAgA1UAAOwRACDLBQAA7REAINEFAAABACADVQAA6hEAIMsFAADrEQAg0QUAAAwAIANVAADoEQAgywUAAOkRACDRBQAALAAgAAAABVUAAOMRACBWAADmEQAgywUAAOQRACDMBQAA5REAINEFAAABACADVQAA4xEAIMsFAADkEQAg0QUAAAEAIAG5BAEAAAABAAAAAc4FAAAAgAUCBVUAANsRACBWAADhEQAgywUAANwRACDMBQAA4BEAINEFAAABACAHVQAA2REAIFYAAN4RACDLBQAA2hEAIMwFAADdEQAgzwUAAA4AINAFAAAOACDRBQAAAQAgA1UAANsRACDLBQAA3BEAINEFAAABACADVQAA2REAIMsFAADaEQAg0QUAAAEAIAAAAAVVAADREQAgVgAA1xEAIMsFAADSEQAgzAUAANYRACDRBQAAAQAgBVUAAM8RACBWAADUEQAgywUAANARACDMBQAA0xEAINEFAAABACADVQAA0REAIMsFAADSEQAg0QUAAAEAIANVAADPEQAgywUAANARACDRBQAAAQAgAAAAAAAFVQAAxxEAIFYAAM0RACDLBQAAyBEAIMwFAADMEQAg0QUAAAEAIAVVAADFEQAgVgAAyhEAIMsFAADGEQAgzAUAAMkRACDRBQAADAAgA1UAAMcRACDLBQAAyBEAINEFAAABACADVQAAxREAIMsFAADGEQAg0QUAAAwAIAAAAAVVAAC9EQAgVgAAwxEAIMsFAAC-EQAgzAUAAMIRACDRBQAADAAgBVUAALsRACBWAADAEQAgywUAALwRACDMBQAAvxEAINEFAAABACADVQAAvREAIMsFAAC-EQAg0QUAAAwAIANVAAC7EQAgywUAALwRACDRBQAAAQAgAAAABVUAALMRACBWAAC5EQAgywUAALQRACDMBQAAuBEAINEFAAAMACAFVQAAsREAIFYAALYRACDLBQAAshEAIMwFAAC1EQAg0QUAAAEAIANVAACzEQAgywUAALQRACDRBQAADAAgA1UAALERACDLBQAAshEAINEFAAABACAAAAAFVQAAoxEAIFYAAK8RACDLBQAApBEAIMwFAACuEQAg0QUAAAwAIAVVAAChEQAgVgAArBEAIMsFAACiEQAgzAUAAKsRACDRBQAAAQAgB1UAAJ8RACBWAACpEQAgywUAAKARACDMBQAAqBEAIM8FAAAqACDQBQAAKgAg0QUAACwAIAtVAACDCgAwVgAAiAoAMMsFAACECgAwzAUAAIUKADDNBQAAhgoAIM4FAACHCgAwzwUAAIcKADDQBQAAhwoAMNEFAACHCgAw0gUAAIkKADDTBQAAigoAMAtVAAD3CQAwVgAA_AkAMMsFAAD4CQAwzAUAAPkJADDNBQAA-gkAIM4FAAD7CQAwzwUAAPsJADDQBQAA-wkAMNEFAAD7CQAw0gUAAP0JADDTBQAA_gkAMAtVAADrCQAwVgAA8AkAMMsFAADsCQAwzAUAAO0JADDNBQAA7gkAIM4FAADvCQAwzwUAAO8JADDQBQAA7wkAMNEFAADvCQAw0gUAAPEJADDTBQAA8gkAMAwKAACzCQAgFAAAtAkAIBkAALIJACCkBAEAAAABrAQAAAD3BAKuBEAAAAABygQAAAD2BALOBAEAAAAB1gQBAAAAAdgEQAAAAAHhBAEAAAAB9AQBAAAAAQIAAAA2ACBVAAD2CQAgAwAAADYAIFUAAPYJACBWAAD1CQAgAVAAAKcRADARCgAA5QcAIBQAAIAIACAXAACPCAAgGQAAlQcAIKEEAACMCAAwogQAADQAEKMEAACMCAAwpAQBAAAAAawEAACOCPcEIq4EQACLBwAhygQAAI0I9gQizgQBAIkHACHWBAEAjgcAIdgEQADkBwAh4QQBAI4HACHjBAEAjgcAIfQEAQCJBwAhAgAAADYAIFAAAPUJACACAAAA8wkAIFAAAPQJACANoQQAAPIJADCiBAAA8wkAEKMEAADyCQAwpAQBAIkHACGsBAAAjgj3BCKuBEAAiwcAIcoEAACNCPYEIs4EAQCJBwAh1gQBAI4HACHYBEAA5AcAIeEEAQCOBwAh4wQBAI4HACH0BAEAiQcAIQ2hBAAA8gkAMKIEAADzCQAQowQAAPIJADCkBAEAiQcAIawEAACOCPcEIq4EQACLBwAhygQAAI0I9gQizgQBAIkHACHWBAEAjgcAIdgEQADkBwAh4QQBAI4HACHjBAEAjgcAIfQEAQCJBwAhCaQEAQDDCAAhrAQAAK0J9wQirgRAAMUIACHKBAAArAn2BCLOBAEAwwgAIdYEAQDICAAh2ARAANcIACHhBAEAyAgAIfQEAQDDCAAhDAoAAK8JACAUAACwCQAgGQAArgkAIKQEAQDDCAAhrAQAAK0J9wQirgRAAMUIACHKBAAArAn2BCLOBAEAwwgAIdYEAQDICAAh2ARAANcIACHhBAEAyAgAIfQEAQDDCAAhDAoAALMJACAUAAC0CQAgGQAAsgkAIKQEAQAAAAGsBAAAAPcEAq4EQAAAAAHKBAAAAPYEAs4EAQAAAAHWBAEAAAAB2ARAAAAAAeEEAQAAAAH0BAEAAAABBAEAAJYJACCkBAEAAAABrgRAAAAAAbsEAQAAAAECAAAAMgAgVQAAggoAIAMAAAAyACBVAACCCgAgVgAAgQoAIAFQAACmEQAwCgEAAJUHACAXAACSCAAgoQQAAJEIADCiBAAAMAAQowQAAJEIADCkBAEAAAABrgRAAIsHACG7BAEAiQcAIeMEAQCJBwAhxQUAAJAIACACAAAAMgAgUAAAgQoAIAIAAAD_CQAgUAAAgAoAIAehBAAA_gkAMKIEAAD_CQAQowQAAP4JADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHjBAEAiQcAIQehBAAA_gkAMKIEAAD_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-RAAIFYAAJoRACDLBQAA-hAAIMwFAACZEQAg0QUAAAEAIAdVAAD3EAAgVgAAlxEAIMsFAAD4EAAgzAUAAJYRACDPBQAADgAg0AUAAA4AINEFAAABACAHVQAA9RAAIFYAAJQRACDLBQAA9hAAIMwFAACTEQAgzwUAAA4AINAFAAAOACDRBQAAAQAgB1UAAPMQACBWAACREQAgywUAAPQQACDMBQAAkBEAIM8FAAAOACDQBQAADgAg0QUAAAEAIAdVAADxEAAgVgAAjhEAIMsFAADyEAAgzAUAAI0RACDPBQAABQAg0AUAAAUAINEFAAB3ACAKVQAAjQsAMFYAAJELADDLBQAAjgsAMMwFAACPCwAwzgUAAJALADDPBQAAkAsAMNAFAACQCwAw0QUAAJALADDSBQAAkgsAMNMFAACTCwAwB1UAAO8QACBWAACLEQAgywUAAPAQACDMBQAAihEAIM8FAAATACDQBQAAEwAg0QUAABUAIAdVAADsEAAgVgAAiBEAIMsFAADtEAAgzAUAAIcRACDPBQAAGQAg0AUAABkAINEFAAAbACALVQAAhAsAMFYAAIgLADDLBQAAhQsAMMwFAACGCwAwzQUAAIcLACDOBQAAhwoAMM8FAACHCgAw0AUAAIcKADDRBQAAhwoAMNIFAACJCwAw0wUAAIoKADALVQAA-AoAMFYAAP0KADDLBQAA-QoAMMwFAAD6CgAwzQUAAPsKACDOBQAA_AoAMM8FAAD8CgAw0AUAAPwKADDRBQAA_AoAMNIFAAD-CgAw0wUAAP8KADALVQAA7AoAMFYAAPEKADDLBQAA7QoAMMwFAADuCgAwzQUAAO8KACDOBQAA8AoAMM8FAADwCgAw0AUAAPAKADDRBQAA8AoAMNIFAADyCgAw0wUAAPMKADALVQAA4AoAMFYAAOUKADDLBQAA4QoAMMwFAADiCgAwzQUAAOMKACDOBQAA5AoAMM8FAADkCgAw0AUAAOQKADDRBQAA5AoAMNIFAADmCgAw0wUAAOcKADALVQAA1woAMFYAANsKADDLBQAA2AoAMMwFAADZCgAwzQUAANoKACDOBQAAhgkAMM8FAACGCQAw0AUAAIYJADDRBQAAhgkAMNIFAADcCgAw0wUAAIkJADALVQAAywoAMFYAANAKADDLBQAAzAoAMMwFAADNCgAwzQUAAM4KACDOBQAAzwoAMM8FAADPCgAw0AUAAM8KADDRBQAAzwoAMNIFAADRCgAw0wUAANIKADALVQAAwgoAMFYAAMYKADDLBQAAwwoAMMwFAADECgAwzQUAAMUKACDOBQAA7wkAMM8FAADvCQAw0AUAAO8JADDRBQAA7wkAMNIFAADHCgAw0wUAAPIJADALVQAAtgoAMFYAALsKADDLBQAAtwoAMMwFAAC4CgAwzQUAALkKACDOBQAAugoAMM8FAAC6CgAw0AUAALoKADDRBQAAugoAMNIFAAC8CgAw0wUAAL0KADAGIwAA6AgAIKQEAQAAAAGuBEAAAAABzwQBAAAAAdEEAAAA0QQC0gQBAAAAAQIAAABWACBVAADBCgAgAwAAAFYAIFUAAMEKACBWAADACgAgAVAAAIYRADALFAAAgAgAICMAAJUHACChBAAA_gcAMKIEAABUABCjBAAA_gcAMKQEAQAAAAGuBEAAiwcAIc4EAQCJBwAhzwQBAIkHACHRBAAA_wfRBCLSBAEAjgcAIQIAAABWACBQAADACgAgAgAAAL4KACBQAAC_CgAgCaEEAAC9CgAwogQAAL4KABCjBAAAvQoAMKQEAQCJBwAhrgRAAIsHACHOBAEAiQcAIc8EAQCJBwAh0QQAAP8H0QQi0gQBAI4HACEJoQQAAL0KADCiBAAAvgoAEKMEAAC9CgAwpAQBAIkHACGuBEAAiwcAIc4EAQCJBwAhzwQBAIkHACHRBAAA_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_ACBVAACDCwAgVgAAggsAIAFQAACAEQAwCgEAAJUHACAUAACACAAgoQQAAIsIADCiBAAAPQAQowQAAIsIADCkBAEAAAABrgRAAIsHACG7BAEAiQcAIc4EAQCJBwAhxAUAAIoIACACAAAAPwAgUAAAggsAIAIAAACACwAgUAAAgQsAIAehBAAA_woAMKIEAACACwAQowQAAP8KADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHOBAEAiQcAIQehBAAA_woAMKIEAACACwAQowQAAP8KADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHOBAEAiQcAIQOkBAEAwwgAIa4EQADFCAAhuwQBAMMIACEEAQAA3wkAIKQEAQDDCAAhrgRAAMUIACG7BAEAwwgAIQQBAADhCQAgpAQBAAAAAa4EQAAAAAG7BAEAAAABDgYAAJAKACAVAACUCgAgFgAAkQoAIBgAAJIKACAaAACTCgAgpAQBAAAAAa4EQAAAAAHBBEAAAAAByAQBAAAAAdsEAQAAAAGHBQEAAAABiAVAAAAAAYkFIAAAAAGKBUAAAAABAgAAACwAIFUAAIwLACADAAAALAAgVQAAjAsAIFYAAIsLACABUAAA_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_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_BAAINEFAAABACADVQAA-RAAIMsFAAD6EAAg0QUAAAEAIANVAAD3EAAgywUAAPgQACDRBQAAAQAgA1UAAPUQACDLBQAA9hAAINEFAAABACADVQAA8xAAIMsFAAD0EAAg0QUAAAEAIANVAADxEAAgywUAAPIQACDRBQAAdwAgA1UAAI0LADDLBQAAjgsAMNEFAACQCwAwA1UAAK4LADDLBQAArwsAMNEFAACxCwAwA1UAAO8QACDLBQAA8BAAINEFAAAVACAEVQAAhAsAMMsFAACFCwAwzQUAAIcLACDRBQAAhwoAMARVAAD4CgAwywUAAPkKADDNBQAA-woAINEFAAD8CgAwBFUAAOwKADDLBQAA7QoAMM0FAADvCgAg0QUAAPAKADAEVQAA4AoAMMsFAADhCgAwzQUAAOMKACDRBQAA5AoAMARVAADXCgAwywUAANgKADDNBQAA2goAINEFAACGCQAwBFUAAMsKADDLBQAAzAoAMM0FAADOCgAg0QUAAM8KADAEVQAAwgoAMMsFAADDCgAwzQUAAMUKACDRBQAA7wkAMARVAAC2CgAwywUAALcKADDNBQAAuQoAINEFAAC6CgAwCAwAAMwLACCkBAEAAAABrgRAAAAAAcEEQAAAAAHZBAEAAAAB4AQBAAAAAeEEAQAAAAGMBQEAAAABBFUAAKULADDLBQAApgsAMM0FAACoCwAg0QUAAJwKADAzBgAAugsAIAcAALsLACAIAAC8CwAgCQAAvQsAIAoAAL4LACALAAC_CwAgEQAAwAsAIBIAAMELACATAADWCwAgGgAAyQsAIBsAAMMLACAcAADECwAgHQAAxQsAIB4AAMYLACAhAADHCwAgIgAAyAsAICQAAMoLACCkBAEAAAABrAQAAACUBQKuBEAAAAABwQRAAAAAAcgEAQAAAAHWBAEAAAAB2ARAAAAAAdkEAQAAAAHaBAEAAAAB2wQBAAAAAd0EAQAAAAHkBAIAAAAB5gRAAAAAAYkFIAAAAAGKBUAAAAABjQUBAAAAAY4FAQAAAAGPBQEAAAABkAUBAAAAAZEFAQAAAAGSBQEAAAABlQUAAACVBQKWBUAAAAABlwUCAAAAAZgFAgAAAAGZBQIAAAABmgUCAAAAAZsFAgAAAAGcBSAAAAABnQVAAAAAAZ4FQAAAAAGfBQEAAAABoAUBAAAAAaEFAQAAAAECAAAADAAgVQAA1QsAIAMAAAAMACBVAADVCwAgVgAA1AsAIAFQAADuEAAwAgAAAAwAIFAAANQLACACAAAAoAoAIFAAANMLACAipAQBAMMIACGsBAAAogqUBSKuBEAAxQgAIcEEQADFCAAhyAQBAMMIACHWBAEAyAgAIdgEQADXCAAh2QQBAMMIACHaBAEAwwgAIdsEAQDDCAAh3QQBAMgIACHkBAIAxggAIeYEQADXCAAhiQUgAM0IACGKBUAA1wgAIY0FAQDDCAAhjgUBAMgIACGPBQEAyAgAIZAFAQDICAAhkQUBAMgIACGSBQEAyAgAIZUFAACjCpUFIpYFQADXCAAhlwUCAMYIACGYBQIAxggAIZkFAgDGCAAhmgUCAMYIACGbBQIAxggAIZwFIADNCAAhnQVAANcIACGeBUAA1wgAIZ8FAQDICAAhoAUBAMgIACGhBQEAyAgAITMGAAClCgAgBwAApgoAIAgAAKcKACAJAACoCgAgCgAAqQoAIAsAAKoKACARAACrCgAgEgAArQsAIBMAAK0KACAaAAC0CgAgGwAArgoAIBwAAK8KACAdAACwCgAgHgAAsQoAICEAALIKACAiAACzCgAgJAAAtQoAIKQEAQDDCAAhrAQAAKIKlAUirgRAAMUIACHBBEAAxQgAIcgEAQDDCAAh1gQBAMgIACHYBEAA1wgAIdkEAQDDCAAh2gQBAMMIACHbBAEAwwgAId0EAQDICAAh5AQCAMYIACHmBEAA1wgAIYkFIADNCAAhigVAANcIACGNBQEAwwgAIY4FAQDICAAhjwUBAMgIACGQBQEAyAgAIZEFAQDICAAhkgUBAMgIACGVBQAAowqVBSKWBUAA1wgAIZcFAgDGCAAhmAUCAMYIACGZBQIAxggAIZoFAgDGCAAhmwUCAMYIACGcBSAAzQgAIZ0FQADXCAAhngVAANcIACGfBQEAyAgAIaAFAQDICAAhoQUBAMgIACEzBgAAugsAIAcAALsLACAIAAC8CwAgCQAAvQsAIAoAAL4LACALAAC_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_QsAMMsFAAD-CwAwzQUAAIAMACDRBQAAnAoAMAAAAAVVAADWEAAgVgAA2RAAIMsFAADXEAAgzAUAANgQACDRBQAAAQAgA1UAANYQACDLBQAA1xAAINEFAAABACAAAAAFVQAA0RAAIFYAANQQACDLBQAA0hAAIMwFAADTEAAg0QUAAAEAIANVAADREAAgywUAANIQACDRBQAAAQAgAAAABVUAAMwQACBWAADPEAAgywUAAM0QACDMBQAAzhAAINEFAAABACADVQAAzBAAIMsFAADNEAAg0QUAAAEAIAAAAAVVAADEEAAgVgAAyhAAIMsFAADFEAAgzAUAAMkQACDRBQAAAQAgBVUAAMIQACBWAADHEAAgywUAAMMQACDMBQAAxhAAINEFAAD9AQAgA1UAAMQQACDLBQAAxRAAINEFAAABACADVQAAwhAAIMsFAADDEAAg0QUAAP0BACAAAAALVQAAsQwAMFYAALYMADDLBQAAsgwAMMwFAACzDAAwzQUAALQMACDOBQAAtQwAMM8FAAC1DAAw0AUAALUMADDRBQAAtQwAMNIFAAC3DAAw0wUAALgMADADAQAAqwwAIKQEAQAAAAG7BAEAAAABAgAAAGYAIFUAALwMACADAAAAZgAgVQAAvAwAIFYAALsMACABUAAAwRAAMAkBAACVBwAgKQAA_QcAIKEEAAD8BwAwogQAAGQAEKMEAAD8BwAwpAQBAAAAAbsEAQCJBwAhsQUBAIkHACHBBQAA-wcAIAIAAABmACBQAAC7DAAgAgAAALkMACBQAAC6DAAgBqEEAAC4DAAwogQAALkMABCjBAAAuAwAMKQEAQCJBwAhuwQBAIkHACGxBQEAiQcAIQahBAAAuAwAMKIEAAC5DAAQowQAALgMADCkBAEAiQcAIbsEAQCJBwAhsQUBAIkHACECpAQBAMMIACG7BAEAwwgAIQMBAACpDAAgpAQBAMMIACG7BAEAwwgAIQMBAACrDAAgpAQBAAAAAbsEAQAAAAEEVQAAsQwAMMsFAACyDAAwzQUAALQMACDRBQAAtQwAMAABuQQBAAAAAQAAAAdVAAC8EAAgVgAAvxAAIMsFAAC9EAAgzAUAAL4QACDPBQAABQAg0AUAAAUAINEFAAB3ACADVQAAvBAAIMsFAAC9EAAg0QUAAHcAIAAAAAAAB1UAALQPACBWAAC3DwAgywUAALUPACDMBQAAtg8AIM8FAAADACDQBQAAAwAg0QUAAAgAIAtVAACrDwAwVgAArw8AMMsFAACsDwAwzAUAAK0PADDNBQAArg8AIM4FAAC1DAAwzwUAALUMADDQBQAAtQwAMNEFAAC1DAAw0gUAALAPADDTBQAAuAwAMAtVAACfDwAwVgAApA8AMMsFAACgDwAwzAUAAKEPADDNBQAAog8AIM4FAACjDwAwzwUAAKMPADDQBQAAow8AMNEFAACjDwAw0gUAAKUPADDTBQAApg8AMAtVAACTDwAwVgAAmA8AMMsFAACUDwAwzAUAAJUPADDNBQAAlg8AIM4FAACXDwAwzwUAAJcPADDQBQAAlw8AMNEFAACXDwAw0gUAAJkPADDTBQAAmg8AMAtVAACHDwAwVgAAjA8AMMsFAACIDwAwzAUAAIkPADDNBQAAig8AIM4FAACLDwAwzwUAAIsPADDQBQAAiw8AMNEFAACLDwAw0gUAAI0PADDTBQAAjg8AMAtVAAD7DgAwVgAAgA8AMMsFAAD8DgAwzAUAAP0OADDNBQAA_g4AIM4FAAD_DgAwzwUAAP8OADDQBQAA_w4AMNEFAAD_DgAw0gUAAIEPADDTBQAAgg8AMAdVAAD2DgAgVgAA-Q4AIMsFAAD3DgAgzAUAAPgOACDPBQAAeQAg0AUAAHkAINEFAADABAAgC1UAAO0OADBWAADxDgAwywUAAO4OADDMBQAA7w4AMM0FAADwDgAgzgUAAJwKADDPBQAAnAoAMNAFAACcCgAw0QUAAJwKADDSBQAA8g4AMNMFAACfCgAwC1UAAOQOADBWAADoDgAwywUAAOUOADDMBQAA5g4AMM0FAADnDgAgzgUAAJwKADDPBQAAnAoAMNAFAACcCgAw0QUAAJwKADDSBQAA6Q4AMNMFAACfCgAwC1UAANsOADBWAADfDgAwywUAANwOADDMBQAA3Q4AMM0FAADeDgAgzgUAAJwKADDPBQAAnAoAMNAFAACcCgAw0QUAAJwKADDSBQAA4A4AMNMFAACfCgAwC1UAANIOADBWAADWDgAwywUAANMOADDMBQAA1A4AMM0FAADVDgAgzgUAAJwKADDPBQAAnAoAMNAFAACcCgAw0QUAAJwKADDSBQAA1w4AMNMFAACfCgAwC1UAAMkOADBWAADNDgAwywUAAMoOADDMBQAAyw4AMM0FAADMDgAgzgUAAJwKADDPBQAAnAoAMNAFAACcCgAw0QUAAJwKADDSBQAAzg4AMNMFAACfCgAwC1UAAMAOADBWAADEDgAwywUAAMEOADDMBQAAwg4AMM0FAADDDgAgzgUAAIcKADDPBQAAhwoAMNAFAACHCgAw0QUAAIcKADDSBQAAxQ4AMNMFAACKCgAwC1UAALcOADBWAAC7DgAwywUAALgOADDMBQAAuQ4AMM0FAAC6DgAgzgUAAPwKADDPBQAA_AoAMNAFAAD8CgAw0QUAAPwKADDSBQAAvA4AMNMFAAD_CgAwC1UAAK4OADBWAACyDgAwywUAAK8OADDMBQAAsA4AMM0FAACxDgAgzgUAAPAKADDPBQAA8AoAMNAFAADwCgAw0QUAAPAKADDSBQAAsw4AMNMFAADzCgAwC1UAAKUOADBWAACpDgAwywUAAKYOADDMBQAApw4AMM0FAACoDgAgzgUAAOQKADDPBQAA5AoAMNAFAADkCgAw0QUAAOQKADDSBQAAqg4AMNMFAADnCgAwC1UAAJwOADBWAACgDgAwywUAAJ0OADDMBQAAng4AMM0FAACfDgAgzgUAAJQOADDPBQAAlA4AMNAFAACUDgAw0QUAAJQOADDSBQAAoQ4AMNMFAACXDgAwC1UAAJAOADBWAACVDgAwywUAAJEOADDMBQAAkg4AMM0FAACTDgAgzgUAAJQOADDPBQAAlA4AMNAFAACUDgAw0QUAAJQOADDSBQAAlg4AMNMFAACXDgAwC1UAAIcOADBWAACLDgAwywUAAIgOADDMBQAAiQ4AMM0FAACKDgAgzgUAAPsJADDPBQAA-wkAMNAFAAD7CQAw0QUAAPsJADDSBQAAjA4AMNMFAAD-CQAwC1UAAPsNADBWAACADgAwywUAAPwNADDMBQAA_Q0AMM0FAAD-DQAgzgUAAP8NADDPBQAA_w0AMNAFAAD_DQAw0QUAAP8NADDSBQAAgQ4AMNMFAACCDgAwC1UAAO8NADBWAAD0DQAwywUAAPANADDMBQAA8Q0AMM0FAADyDQAgzgUAAPMNADDPBQAA8w0AMNAFAADzDQAw0QUAAPMNADDSBQAA9Q0AMNMFAAD2DQAwC1UAAOYNADBWAADqDQAwywUAAOcNADDMBQAA6A0AMM0FAADpDQAgzgUAAN4NADDPBQAA3g0AMNAFAADeDQAw0QUAAN4NADDSBQAA6w0AMNMFAADhDQAwC1UAANoNADBWAADfDQAwywUAANsNADDMBQAA3A0AMM0FAADdDQAgzgUAAN4NADDPBQAA3g0AMNAFAADeDQAw0QUAAN4NADDSBQAA4A0AMNMFAADhDQAwC1UAANENADBWAADVDQAwywUAANINADDMBQAA0w0AMM0FAADUDQAgzgUAAO8JADDPBQAA7wkAMNAFAADvCQAw0QUAAO8JADDSBQAA1g0AMNMFAADyCQAwC1UAAMgNADBWAADMDQAwywUAAMkNADDMBQAAyg0AMM0FAADLDQAgzgUAAO8JADDPBQAA7wkAMNAFAADvCQAw0QUAAO8JADDSBQAAzQ0AMNMFAADyCQAwC1UAALwNADBWAADBDQAwywUAAL0NADDMBQAAvg0AMM0FAAC_DQAgzgUAAMANADDPBQAAwA0AMNAFAADADQAw0QUAAMANADDSBQAAwg0AMNMFAADDDQAwC1UAALANADBWAAC1DQAwywUAALENADDMBQAAsg0AMM0FAACzDQAgzgUAALQNADDPBQAAtA0AMNAFAAC0DQAw0QUAALQNADDSBQAAtg0AMNMFAAC3DQAwC1UAAKcNADBWAACrDQAwywUAAKgNADDMBQAAqQ0AMM0FAACqDQAgzgUAAJ8NADDPBQAAnw0AMNAFAACfDQAw0QUAAJ8NADDSBQAArA0AMNMFAACiDQAwC1UAAJsNADBWAACgDQAwywUAAJwNADDMBQAAnQ0AMM0FAACeDQAgzgUAAJ8NADDPBQAAnw0AMNAFAACfDQAw0QUAAJ8NADDSBQAAoQ0AMNMFAACiDQAwC1UAAJINADBWAACWDQAwywUAAJMNADDMBQAAlA0AMM0FAACVDQAgzgUAALoKADDPBQAAugoAMNAFAAC6CgAw0QUAALoKADDSBQAAlw0AMNMFAAC9CgAwC1UAAIkNADBWAACNDQAwywUAAIoNADDMBQAAiw0AMM0FAACMDQAgzgUAAIENADDPBQAAgQ0AMNAFAACBDQAw0QUAAIENADDSBQAAjg0AMNMFAACEDQAwC1UAAP0MADBWAACCDQAwywUAAP4MADDMBQAA_wwAMM0FAACADQAgzgUAAIENADDPBQAAgQ0AMNAFAACBDQAw0QUAAIENADDSBQAAgw0AMNMFAACEDQAwC1UAAPEMADBWAAD2DAAwywUAAPIMADDMBQAA8wwAMM0FAAD0DAAgzgUAAPUMADDPBQAA9QwAMNAFAAD1DAAw0QUAAPUMADDSBQAA9wwAMNMFAAD4DAAwB1UAAOwMACBWAADvDAAgywUAAO0MACDMBQAA7gwAIM8FAAC0AQAg0AUAALQBACDRBQAAxgYAIAikBAEAAAABrgRAAAAAAbwEIAAAAAG9BCAAAAABvgQgAAAAAb8EIAAAAAHABCAAAAABwQRAAAAAAQIAAADGBgAgVQAA7AwAIAMAAAC0AQAgVQAA7AwAIFYAAPAMACAKAAAAtAEAIFAAAPAMACCkBAEAwwgAIa4EQADFCAAhvAQgAM0IACG9BCAAzQgAIb4EIADNCAAhvwQgAM0IACHABCAAzQgAIcEEQADFCAAhCKQEAQDDCAAhrgRAAMUIACG8BCAAzQgAIb0EIADNCAAhvgQgAM0IACG_BCAAzQgAIcAEIADNCAAhwQRAAMUIACEIpAQBAAAAAaYEAAAAxgQCrAQAAADHBAKtBAEAAAABrgRAAAAAAcMEAQAAAAHEBAEAAAABxwRAAAAAAQIAAACxAQAgVQAA_AwAIAMAAACxAQAgVQAA_AwAIFYAAPsMACABUAAAuxAAMA07AADlBwAgoQQAAOEHADCiBAAArwEAEKMEAADhBwAwpAQBAAAAAaYEAADiB8YEIqwEAADjB8cEIq0EAQCOBwAhrgRAAIsHACHCBAEAjgcAIcMEAQCJBwAhxAQBAIkHACHHBEAA5AcAIQIAAACxAQAgUAAA-wwAIAIAAAD5DAAgUAAA-gwAIAyhBAAA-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_gQBAI4HACGABQEAjgcAIYEFQADkBwAhDFAAAOsHACChBAAA4Q0AMKIEAADiDQAQowQAAOENADCkBAEAiQcAIaYEAADtB4AFIq4EQACLBwAhwgQBAIkHACHaBAEAiQcAIf4EAQCOBwAhgAUBAI4HACGBBUAA5AcAIQhQgAAAAAGkBAEAwwgAIaYEAAC_CYAFIq4EQADFCAAhwgQBAMMIACHaBAEAwwgAIYAFAQDICAAhgQVAANcIACEJOwAAwAkAIFCAAAAAAaQEAQDDCAAhpgQAAL8JgAUirgRAAMUIACHCBAEAwwgAIdoEAQDDCAAhgAUBAMgIACGBBUAA1wgAIQk7AADCCQAgUIAAAAABpAQBAAAAAaYEAAAAgAUCrgRAAAAAAcIEAQAAAAHaBAEAAAABgAUBAAAAAYEFQAAAAAEJPAAAwwkAIFCAAAAAAaQEAQAAAAGmBAAAAIAFAq4EQAAAAAHaBAEAAAAB_gQBAAAAAYAFAQAAAAGBBUAAAAABAgAAAJUBACBVAADuDQAgAwAAAJUBACBVAADuDQAgVgAA7Q0AIAFQAACwEAAwAgAAAJUBACBQAADtDQAgAgAAAOINACBQAADsDQAgCFCAAAAAAaQEAQDDCAAhpgQAAL8JgAUirgRAAMUIACHaBAEAwwgAIf4EAQDICAAhgAUBAMgIACGBBUAA1wgAIQk8AADBCQAgUIAAAAABpAQBAMMIACGmBAAAvwmABSKuBEAAxQgAIdoEAQDDCAAh_gQBAMgIACGABQEAyAgAIYEFQADXCAAhCTwAAMMJACBQgAAAAAGkBAEAAAABpgQAAACABQKuBEAAAAAB2gQBAAAAAf4EAQAAAAGABQEAAAABgQVAAAAAAQekBAEAAAABrgRAAAAAAcEEQAAAAAHZBAEAAAAB2gQBAAAAAdsEAQAAAAHcBCAAAAABAgAAAJABACBVAAD6DQAgAwAAAJABACBVAAD6DQAgVgAA-Q0AIAFQAACvEAAwDAgAAOUHACChBAAA7gcAMKIEAACOAQAQowQAAO4HADCkBAEAAAABrgRAAIsHACHBBEAAiwcAIdkEAQAAAAHaBAEAiQcAIdsEAQCJBwAh3AQgAJQHACHdBAEAjgcAIQIAAACQAQAgUAAA-Q0AIAIAAAD3DQAgUAAA-A0AIAuhBAAA9g0AMKIEAAD3DQAQowQAAPYNADCkBAEAiQcAIa4EQACLBwAhwQRAAIsHACHZBAEAiQcAIdoEAQCJBwAh2wQBAIkHACHcBCAAlAcAId0EAQCOBwAhC6EEAAD2DQAwogQAAPcNABCjBAAA9g0AMKQEAQCJBwAhrgRAAIsHACHBBEAAiwcAIdkEAQCJBwAh2gQBAIkHACHbBAEAiQcAIdwEIACUBwAh3QQBAI4HACEHpAQBAMMIACGuBEAAxQgAIcEEQADFCAAh2QQBAMMIACHaBAEAwwgAIdsEAQDDCAAh3AQgAM0IACEHpAQBAMMIACGuBEAAxQgAIcEEQADFCAAh2QQBAMMIACHaBAEAwwgAIdsEAQDDCAAh3AQgAM0IACEHpAQBAAAAAa4EQAAAAAHBBEAAAAAB2QQBAAAAAdoEAQAAAAHbBAEAAAAB3AQgAAAAAQcfAACPCQAgpAQBAAAAAa4EQAAAAAHBBEAAAAAB4AQBAAAAAeEEAQAAAAHiBCAAAAABAgAAAIwBACBVAACGDgAgAwAAAIwBACBVAACGDgAgVgAAhQ4AIAFQAACuEAAwDAEAAJUHACAfAADwBwAgoQQAAO8HADCiBAAAigEAEKMEAADvBwAwpAQBAAAAAa4EQACLBwAhuwQBAIkHACHBBEAAiwcAIeAEAQCJBwAh4QQBAI4HACHiBCAAlAcAIQIAAACMAQAgUAAAhQ4AIAIAAACDDgAgUAAAhA4AIAqhBAAAgg4AMKIEAACDDgAQowQAAIIOADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHBBEAAiwcAIeAEAQCJBwAh4QQBAI4HACHiBCAAlAcAIQqhBAAAgg4AMKIEAACDDgAQowQAAIIOADCkBAEAiQcAIa4EQACLBwAhuwQBAIkHACHBBEAAiwcAIeAEAQCJBwAh4QQBAI4HACHiBCAAlAcAIQakBAEAwwgAIa4EQADFCAAhwQRAAMUIACHgBAEAwwgAIeEEAQDICAAh4gQgAM0IACEHHwAAgQkAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIeAEAQDDCAAh4QQBAMgIACHiBCAAzQgAIQcfAACPCQAgpAQBAAAAAa4EQAAAAAHBBEAAAAAB4AQBAAAAAeEEAQAAAAHiBCAAAAABBBcAAJUJACCkBAEAAAABrgRAAAAAAeMEAQAAAAECAAAAMgAgVQAAjw4AIAMAAAAyACBVAACPDgAgVgAAjg4AIAFQAACtEAAwAgAAADIAIFAAAI4OACACAAAA_wkAIFAAAI0OACADpAQBAMMIACGuBEAAxQgAIeMEAQDDCAAhBBcAAJMJACCkBAEAwwgAIa4EQADFCAAh4wQBAMMIACEEFwAAlQkAIKQEAQAAAAGuBEAAAAAB4wQBAAAAAQQ1AADJCQAgpAQBAAAAAa4EQAAAAAGCBQEAAAABAgAAAIYBACBVAACbDgAgAwAAAIYBACBVAACbDgAgVgAAmg4AIAFQAACsEAAwCjUAAJUHACA2AACVBwAgoQQAAPIHADCiBAAAhAEAEKMEAADyBwAwpAQBAAAAAa4EQACLBwAhggUBAIkHACGDBQEAiQcAIcAFAADxBwAgAgAAAIYBACBQAACaDgAgAgAAAJgOACBQAACZDgAgB6EEAACXDgAwogQAAJgOABCjBAAAlw4AMKQEAQCJBwAhrgRAAIsHACGCBQEAiQcAIYMFAQCJBwAhB6EEAACXDgAwogQAAJgOABCjBAAAlw4AMKQEAQCJBwAhrgRAAIsHACGCBQEAiQcAIYMFAQCJBwAhA6QEAQDDCAAhrgRAAMUIACGCBQEAwwgAIQQ1AADHCQAgpAQBAMMIACGuBEAAxQgAIYIFAQDDCAAhBDUAAMkJACCkBAEAAAABrgRAAAAAAYIFAQAAAAEENgAAygkAIKQEAQAAAAGuBEAAAAABgwUBAAAAAQIAAACGAQAgVQAApA4AIAMAAACGAQAgVQAApA4AIFYAAKMOACABUAAAqxAAMAIAAACGAQAgUAAAow4AIAIAAACYDgAgUAAAog4AIAOkBAEAwwgAIa4EQADFCAAhgwUBAMMIACEENgAAyAkAIKQEAQDDCAAhrgRAAMUIACGDBQEAwwgAIQQ2AADKCQAgpAQBAAAAAa4EQAAAAAGDBQEAAAABBxQAANMJACCkBAEAAAABrgRAAAAAAc4EAQAAAAGEBQIAAAABhQUCAAAAAYYFQAAAAAECAAAARwAgVQAArQ4AIAMAAABHACBVAACtDgAgVgAArA4AIAFQAACqEAAwAgAAAEcAIFAAAKwOACACAAAA6AoAIFAAAKsOACAGpAQBAMMIACGuBEAAxQgAIc4EAQDDCAAhhAUCAMYIACGFBQIAxggAIYYFQADFCAAhBxQAANEJACCkBAEAwwgAIa4EQADFCAAhzgQBAMMIACGEBQIAxggAIYUFAgDGCAAhhgVAAMUIACEHFAAA0wkAIKQEAQAAAAGuBEAAAAABzgQBAAAAAYQFAgAAAAGFBQIAAAABhgVAAAAAAQQUAADZCQAgpAQBAAAAAa4EQAAAAAHOBAEAAAABAgAAAEMAIFUAALYOACADAAAAQwAgVQAAtg4AIFYAALUOACABUAAAqRAAMAIAAABDACBQAAC1DgAgAgAAAPQKACBQAAC0DgAgA6QEAQDDCAAhrgRAAMUIACHOBAEAwwgAIQQUAADXCQAgpAQBAMMIACGuBEAAxQgAIc4EAQDDCAAhBBQAANkJACCkBAEAAAABrgRAAAAAAc4EAQAAAAEEFAAA4AkAIKQEAQAAAAGuBEAAAAABzgQBAAAAAQIAAAA_ACBVAAC_DgAgAwAAAD8AIFUAAL8OACBWAAC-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-AQgAAAAAfkEIAAAAAH6BCAAAAAB-wQgAAAAAfwEIAAAAAH9BCAAAAABAgAAAMAEACBVAAD2DgAgAwAAAHkAIFUAAPYOACBWAAD6DgAgDAAAAHkAIFAAAPoOACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACH3BCAAzQgAIfgEIADNCAAh-QQgAM0IACH6BCAAzQgAIfsEIADNCAAh_AQgAM0IACH9BCAAzQgAIQqkBAEAwwgAIa4EQADFCAAhwQRAAMUIACH3BCAAzQgAIfgEIADNCAAh-QQgAM0IACH6BCAAzQgAIfsEIADNCAAh_AQgAM0IACH9BCAAzQgAIQ4FAACVDAAgJQAAlgwAIKQEAQAAAAGmBAAAAKYFAq4EQAAAAAHBBEAAAAAB6gQBAAAAAYoFQAAAAAGjBQEAAAABpAUBAAAAAaYFAQAAAAGnBQIAAAABqAUCAAAAAakFAgAAAAECAAAAdwAgVQAAhg8AIAMAAAB3ACBVAACGDwAgVgAAhQ8AIAFQAAChEAAwEwIAAJUHACAFAAD2BwAgJQAA9wcAIKEEAADzBwAwogQAAAUAEKMEAADzBwAwpAQBAAAAAaYEAAD0B6YFIq4EQACLBwAhwQRAAIsHACHqBAEAjgcAIYoFQADkBwAhogUBAIkHACGjBQEAjgcAIaQFAQCJBwAhpgUBAI4HACGnBQIA9QcAIagFAgD1BwAhqQUCAPUHACECAAAAdwAgUAAAhQ8AIAIAAACDDwAgUAAAhA8AIBChBAAAgg8AMKIEAACDDwAQowQAAIIPADCkBAEAiQcAIaYEAAD0B6YFIq4EQACLBwAhwQRAAIsHACHqBAEAjgcAIYoFQADkBwAhogUBAIkHACGjBQEAjgcAIaQFAQCJBwAhpgUBAI4HACGnBQIA9QcAIagFAgD1BwAhqQUCAPUHACEQoQQAAIIPADCiBAAAgw8AEKMEAACCDwAwpAQBAIkHACGmBAAA9AemBSKuBEAAiwcAIcEEQACLBwAh6gQBAI4HACGKBUAA5AcAIaIFAQCJBwAhowUBAI4HACGkBQEAiQcAIaYFAQCOBwAhpwUCAPUHACGoBQIA9QcAIakFAgD1BwAhDKQEAQDDCAAhpgQAAPgLpgUirgRAAMUIACHBBEAAxQgAIeoEAQDICAAhigVAANcIACGjBQEAyAgAIaQFAQDDCAAhpgUBAMgIACGnBQIA-QsAIagFAgD5CwAhqQUCAPkLACEOBQAA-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_A4AMM0FAAD-DgAg0QUAAP8OADADVQAA9g4AIMsFAAD3DgAg0QUAAMAEACAEVQAA7Q4AMMsFAADuDgAwzQUAAPAOACDRBQAAnAoAMARVAADkDgAwywUAAOUOADDNBQAA5w4AINEFAACcCgAwBFUAANsOADDLBQAA3A4AMM0FAADeDgAg0QUAAJwKADAEVQAA0g4AMMsFAADTDgAwzQUAANUOACDRBQAAnAoAMARVAADJDgAwywUAAMoOADDNBQAAzA4AINEFAACcCgAwBFUAAMAOADDLBQAAwQ4AMM0FAADDDgAg0QUAAIcKADAEVQAAtw4AMMsFAAC4DgAwzQUAALoOACDRBQAA_AoAMARVAACuDgAwywUAAK8OADDNBQAAsQ4AINEFAADwCgAwBFUAAKUOADDLBQAApg4AMM0FAACoDgAg0QUAAOQKADAEVQAAnA4AMMsFAACdDgAwzQUAAJ8OACDRBQAAlA4AMARVAACQDgAwywUAAJEOADDNBQAAkw4AINEFAACUDgAwBFUAAIcOADDLBQAAiA4AMM0FAACKDgAg0QUAAPsJADAEVQAA-w0AMMsFAAD8DQAwzQUAAP4NACDRBQAA_w0AMARVAADvDQAwywUAAPANADDNBQAA8g0AINEFAADzDQAwBFUAAOYNADDLBQAA5w0AMM0FAADpDQAg0QUAAN4NADAEVQAA2g0AMMsFAADbDQAwzQUAAN0NACDRBQAA3g0AMARVAADRDQAwywUAANINADDNBQAA1A0AINEFAADvCQAwBFUAAMgNADDLBQAAyQ0AMM0FAADLDQAg0QUAAO8JADAEVQAAvA0AMMsFAAC9DQAwzQUAAL8NACDRBQAAwA0AMARVAACwDQAwywUAALENADDNBQAAsw0AINEFAAC0DQAwBFUAAKcNADDLBQAAqA0AMM0FAACqDQAg0QUAAJ8NADAEVQAAmw0AMMsFAACcDQAwzQUAAJ4NACDRBQAAnw0AMARVAACSDQAwywUAAJMNADDNBQAAlQ0AINEFAAC6CgAwBFUAAIkNADDLBQAAig0AMM0FAACMDQAg0QUAAIENADAEVQAA_QwAMMsFAAD-DAAwzQUAAIANACDRBQAAgQ0AMARVAADxDAAwywUAAPIMADDNBQAA9AwAINEFAAD1DAAwA1UAAOwMACDLBQAA7QwAINEFAADGBgAgCQEAANAIACAmAACWEAAgigUAAL0IACC1BQAAvQgAILcFAAC9CAAguAUAAL0IACC5BQAAvQgAILoFAAC9CAAgygUAAJwQACAAAAAAAgEAANAIACDKBQAAuwkAIAAAAAAAAAAAAAAAAAAAAAAAAgEAANAIACDKBQAA0QgAIAG5BAEAAAABAbkEAQAAAAEBuQQBAAAAAQG5BAEAAAABAbkEAQAAAAEBuQQBAAAAAQG5BAEAAAABAbkEAQAAAAEAAbkEAQAAAAEBuQQBAAAAAQABuQQBAAAAAQG5BAEAAAABAbkEAQAAAAEBuQQBAAAAAQMoAAC-DAAg4QQAAL0IACDKBQAAvwwAIAG5BAEAAAABJAYAANAIACAHAADQCAAgCAAA0AgAIAkAANAIACAKAADQCAAgCwAAlhAAIA4AAJIQACARAACXEAAgEgAAmBAAIBMAAJkQACAaAADrDwAgGwAA4g8AIBwAAOMPACAdAADkDwAgHgAA5Q8AICEAAPsPACAiAACaEAAgJAAA7w8AINYEAAC9CAAg2AQAAL0IACDdBAAAvQgAIOYEAAC9CAAgigUAAL0IACCLBQAAvQgAII4FAAC9CAAgjwUAAL0IACCQBQAAvQgAIJEFAAC9CAAgkgUAAL0IACCWBQAAvQgAIJ0FAAC9CAAgngUAAL0IACCfBQAAvQgAIKAFAAC9CAAgoQUAAL0IACDKBQAAmxAAIAG5BAEAAAABAbkEAQAAAAEEAQAA0AgAIB8AAPsPACDhBAAAvQgAIMoFAAD8DwAgAbkEAQAAAAEBuQQBAAAAAQG5BAEAAAABAbkEAQAAAAEKBgAA0AgAIBQAAIUQACAVAACNEAAgFgAA4g8AIBgAAOcPACAaAADrDwAghwUAAL0IACCIBQAAvQgAIIoFAAC9CAAgygUAAJAQACABuQQBAAAAAQG5BAEAAAABAbkEAQAAAAEBuQQBAAAAAQYMAADhDwAgDQAA4Q8AIBAAAJQQACDhBAAAvQgAIIwFAAC9CAAgygUAAJUQACABuQQBAAAAAQABuQQBAAAAAQsCAADQCAAgBQAA_g8AICUAAOEPACDqBAAAvQgAIIoFAAC9CAAgowUAAL0IACCmBQAAvQgAIKcFAAC9CAAgqAUAAL0IACCpBQAAvQgAIMoFAAD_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-gsAICUAAPwLACBQAADAEAAgpAQBAMMIACGmBAAA-AumBSKuBEAAxQgAIcEEQADFCAAh6gQBAMgIACGKBUAA1wgAIaIFAQDDCAAhowUBAMgIACGkBQEAwwgAIaYFAQDICAAhpwUCAPkLACGoBQIA-QsAIakFAgD5CwAhDwIAAPoLACAlAAD8CwAgpAQBAMMIACGmBAAA-AumBSKuBEAAxQgAIcEEQADFCAAh6gQBAMgIACGKBUAA1wgAIaIFAQDDCAAhowUBAMgIACGkBQEAwwgAIaYFAQDICAAhpwUCAPkLACGoBQIA-QsAIakFAgD5CwAhAqQEAQAAAAG7BAEAAAABBaQEAQAAAAGuBEAAAAABwQRAAAAAAeAEAQAAAAHhBAEAAAABAgAAAP0BACBVAADCEAAgLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID0AAM4PACA-AADPDwAgPwAA0A8AIEAAANEPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAAMQQACADAAAAgAIAIFUAAMIQACBWAADIEAAgBwAAAIACACBQAADIEAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAh4AQBAMMIACHhBAEAyAgAIQWkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHgBAEAwwgAIeEEAQDICAAhAwAAAA4AIFUAAMQQACBWAADLEAAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAAMsQACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKwAAvA8AICwAAL0PACAtAAC-DwAgLgAAvw8AIC8AAMAPACAwAADBDwAgMQAAwg8AIDIAAMMPACAzAADEDwAgNAAAyA8AIDYAAMoPACA3AADJDwAgOAAAyw8AIDkAAMwPACA6AADNDwAgPQAAzg8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAAzBAAIAMAAAAOACBVAADMEAAgVgAA0BAAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAADQEAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID0AAM4PACA-AADPDwAgPwAA0A8AIEAAANEPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAANEQACADAAAADgAgVQAA0RAAIFYAANUQACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAA1RAAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADFDwAgHAAAxg8AIB0AAMcPACAkAADWDwAgJwAAuQ8AICgAALoPACAqAAC7DwAgKwAAvA8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIEoAANoPACCkBAEAAAABrgRAAAAAAcEEQAAAAAHDBAEAAAABzQQgAAAAAYoFQAAAAAG7BQEAAAABvAUgAAAAAb0FQAAAAAG-BQIAAAABvwVAAAAAAQIAAAABACBVAADWEAAgAwAAAA4AIFUAANYQACBWAADaEAAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAANoQACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLgAAvw8AIC8AAMAPACAwAADBDwAgMQAAwg8AIDIAAMMPACAzAADEDwAgNAAAyA8AIDYAAMoPACA3AADJDwAgOAAAyw8AIDkAAMwPACA6AADNDwAgPQAAzg8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAA2xAAICwbAADFDwAgHAAAxg8AIB0AAMcPACAkAADWDwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIEoAANoPACCkBAEAAAABrgRAAAAAAcEEQAAAAAHDBAEAAAABzQQgAAAAAYoFQAAAAAG7BQEAAAABvAUgAAAAAb0FQAAAAAG-BQIAAAABvwVAAAAAAQIAAAABACBVAADdEAAgAwAAAA4AIFUAAN0QACBWAADhEAAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAAOEQACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEKpAQBAAAAAa4EQAAAAAG7BAEAAAABwQRAAAAAAYoFQAAAAAG1BQEAAAABtgUBAAAAAbcFAQAAAAG5BQEAAAABugUBAAAAASKkBAEAAAABrAQAAACUBQKuBEAAAAABwQRAAAAAAcgEAQAAAAHWBAEAAAAB2ARAAAAAAdkEAQAAAAHaBAEAAAAB2wQBAAAAAd0EAQAAAAHkBAIAAAAB5gRAAAAAAYkFIAAAAAGKBUAAAAABiwUBAAAAAY0FAQAAAAGOBQEAAAABjwUBAAAAAZAFAQAAAAGSBQEAAAABlQUAAACVBQKWBUAAAAABlwUCAAAAAZgFAgAAAAGZBQIAAAABmgUCAAAAAZsFAgAAAAGcBSAAAAABnQVAAAAAAZ4FQAAAAAGfBQEAAAABoAUBAAAAAaEFAQAAAAEDAAAADgAgVQAA2xAAIFYAAOYQACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAA5hAAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAIQkMAADtCwAgDQAA2AsAIKQEAQAAAAGuBEAAAAABwQRAAAAAAdkEAQAAAAHgBAEAAAAB4QQBAAAAAYwFAQAAAAECAAAAFQAgVQAA5xAAIAMAAAATACBVAADnEAAgVgAA6xAAIAsAAAATACAMAADkCwAgDQAAlwsAIFAAAOsQACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHZBAEAwwgAIeAEAQDDCAAh4QQBAMgIACGMBQEAyAgAIQkMAADkCwAgDQAAlwsAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIdkEAQDDCAAh4AQBAMMIACHhBAEAyAgAIYwFAQDICAAhCQ4AAOALACCkBAEAAAABrgRAAAAAAcEEQAAAAAHZBAEAAAAB4AQBAAAAAeEEAQAAAAGLBQEAAAABjAUBAAAAAQIAAAAbACBVAADsEAAgIqQEAQAAAAGsBAAAAJQFAq4EQAAAAAHBBEAAAAAByAQBAAAAAdYEAQAAAAHYBEAAAAAB2QQBAAAAAdoEAQAAAAHbBAEAAAAB3QQBAAAAAeQEAgAAAAHmBEAAAAABiQUgAAAAAYoFQAAAAAGNBQEAAAABjgUBAAAAAY8FAQAAAAGQBQEAAAABkQUBAAAAAZIFAQAAAAGVBQAAAJUFApYFQAAAAAGXBQIAAAABmAUCAAAAAZkFAgAAAAGaBQIAAAABmwUCAAAAAZwFIAAAAAGdBUAAAAABngVAAAAAAZ8FAQAAAAGgBQEAAAABoQUBAAAAAQkMAADtCwAgEAAA2QsAIKQEAQAAAAGuBEAAAAABwQRAAAAAAdkEAQAAAAHgBAEAAAAB4QQBAAAAAYwFAQAAAAECAAAAFQAgVQAA7xAAIA8CAACUDAAgBQAAlQwAIKQEAQAAAAGmBAAAAKYFAq4EQAAAAAHBBEAAAAAB6gQBAAAAAYoFQAAAAAGiBQEAAAABowUBAAAAAaQFAQAAAAGmBQEAAAABpwUCAAAAAagFAgAAAAGpBQIAAAABAgAAAHcAIFUAAPEQACAsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgNAAAyA8AIDYAAMoPACA3AADJDwAgOAAAyw8AIDkAAMwPACA6AADNDwAgPQAAzg8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAA8xAAICwbAADFDwAgHAAAxg8AIB0AAMcPACAkAADWDwAgJwAAuQ8AICgAALoPACAqAAC7DwAgKwAAvA8AICwAAL0PACAtAAC-DwAgLgAAvw8AIC8AAMAPACAwAADBDwAgMQAAwg8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIEoAANoPACCkBAEAAAABrgRAAAAAAcEEQAAAAAHDBAEAAAABzQQgAAAAAYoFQAAAAAG7BQEAAAABvAUgAAAAAb0FQAAAAAG-BQIAAAABvwVAAAAAAQIAAAABACBVAAD1EAAgLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID0AAM4PACA-AADPDwAgPwAA0A8AIEAAANEPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAAPcQACAsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMQAAwg8AIDIAAMMPACAzAADEDwAgNAAAyA8AIDYAAMoPACA3AADJDwAgOAAAyw8AIDkAAMwPACA6AADNDwAgPQAAzg8AID4AAM8PACA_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-gsAIAUAAPsLACBQAACPEQAgpAQBAMMIACGmBAAA-AumBSKuBEAAxQgAIcEEQADFCAAh6gQBAMgIACGKBUAA1wgAIaIFAQDDCAAhowUBAMgIACGkBQEAwwgAIaYFAQDICAAhpwUCAPkLACGoBQIA-QsAIakFAgD5CwAhDwIAAPoLACAFAAD7CwAgpAQBAMMIACGmBAAA-AumBSKuBEAAxQgAIcEEQADFCAAh6gQBAMgIACGKBUAA1wgAIaIFAQDDCAAhowUBAMgIACGkBQEAwwgAIaYFAQDICAAhpwUCAPkLACGoBQIA-QsAIakFAgD5CwAhAwAAAA4AIFUAAPMQACBWAACSEQAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAAJIRACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEDAAAADgAgVQAA9RAAIFYAAJURACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAAlREAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAIQMAAAAOACBVAAD3EAAgVgAAmBEAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAACYEQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhAwAAAA4AIFUAAPkQACBWAACbEQAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAAJsRACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEDAAAADgAgVQAA-xAAIFYAAJ4RACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAAnhEAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAIQ8GAACQCgAgFAAAjwoAIBUAAJQKACAYAACSCgAgGgAAkwoAIKQEAQAAAAGuBEAAAAABwQRAAAAAAcgEAQAAAAHOBAEAAAAB2wQBAAAAAYcFAQAAAAGIBUAAAAABiQUgAAAAAYoFQAAAAAECAAAALAAgVQAAnxEAICwcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIEoAANoPACCkBAEAAAABrgRAAAAAAcEEQAAAAAHDBAEAAAABzQQgAAAAAYoFQAAAAAG7BQEAAAABvAUgAAAAAb0FQAAAAAG-BQIAAAABvwVAAAAAAQIAAAABACBVAAChEQAgNAYAALoLACAHAAC7CwAgCAAAvAsAIAkAAL0LACAKAAC-CwAgCwAAvwsAIA4AAMILACARAADACwAgEgAAwQsAIBMAANYLACAaAADJCwAgHAAAxAsAIB0AAMULACAeAADGCwAgIQAAxwsAICIAAMgLACAkAADKCwAgpAQBAAAAAawEAAAAlAUCrgRAAAAAAcEEQAAAAAHIBAEAAAAB1gQBAAAAAdgEQAAAAAHZBAEAAAAB2gQBAAAAAdsEAQAAAAHdBAEAAAAB5AQCAAAAAeYEQAAAAAGJBSAAAAABigVAAAAAAYsFAQAAAAGNBQEAAAABjgUBAAAAAY8FAQAAAAGQBQEAAAABkQUBAAAAAZIFAQAAAAGVBQAAAJUFApYFQAAAAAGXBQIAAAABmAUCAAAAAZkFAgAAAAGaBQIAAAABmwUCAAAAAZwFIAAAAAGdBUAAAAABngVAAAAAAZ8FAQAAAAGgBQEAAAABoQUBAAAAAQIAAAAMACBVAACjEQAgCaQEAQAAAAGuBEAAAAABwQRAAAAAAcgEAQAAAAHOBAEAAAAB2wQBAAAAAYgFQAAAAAGJBSAAAAABigVAAAAAAQOkBAEAAAABrgRAAAAAAbsEAQAAAAEJpAQBAAAAAawEAAAA9wQCrgRAAAAAAcoEAAAA9gQCzgQBAAAAAdYEAQAAAAHYBEAAAAAB4QQBAAAAAfQEAQAAAAEDAAAAKgAgVQAAnxEAIFYAAKoRACARAAAAKgAgBgAA5gkAIBQAAOUJACAVAADnCQAgGAAA6QkAIBoAAOoJACBQAACqEQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhyAQBAMMIACHOBAEAwwgAIdsEAQDDCAAhhwUBAMgIACGIBUAA1wgAIYkFIADNCAAhigVAANcIACEPBgAA5gkAIBQAAOUJACAVAADnCQAgGAAA6QkAIBoAAOoJACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHIBAEAwwgAIc4EAQDDCAAh2wQBAMMIACGHBQEAyAgAIYgFQADXCAAhiQUgAM0IACGKBUAA1wgAIQMAAAAOACBVAAChEQAgVgAArREAIC4AAAAOACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAACtEQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhAwAAAAoAIFUAAKMRACBWAACwEQAgNgAAAAoAIAYAAKUKACAHAACmCgAgCAAApwoAIAkAAKgKACAKAACpCgAgCwAAqgoAIA4AAKwKACARAACrCgAgEgAArQsAIBMAAK0KACAaAAC0CgAgHAAArwoAIB0AALAKACAeAACxCgAgIQAAsgoAICIAALMKACAkAAC1CgAgUAAAsBEAIKQEAQDDCAAhrAQAAKIKlAUirgRAAMUIACHBBEAAxQgAIcgEAQDDCAAh1gQBAMgIACHYBEAA1wgAIdkEAQDDCAAh2gQBAMMIACHbBAEAwwgAId0EAQDICAAh5AQCAMYIACHmBEAA1wgAIYkFIADNCAAhigVAANcIACGLBQEAyAgAIY0FAQDDCAAhjgUBAMgIACGPBQEAyAgAIZAFAQDICAAhkQUBAMgIACGSBQEAyAgAIZUFAACjCpUFIpYFQADXCAAhlwUCAMYIACGYBQIAxggAIZkFAgDGCAAhmgUCAMYIACGbBQIAxggAIZwFIADNCAAhnQVAANcIACGeBUAA1wgAIZ8FAQDICAAhoAUBAMgIACGhBQEAyAgAITQGAAClCgAgBwAApgoAIAgAAKcKACAJAACoCgAgCgAAqQoAIAsAAKoKACAOAACsCgAgEQAAqwoAIBIAAK0LACATAACtCgAgGgAAtAoAIBwAAK8KACAdAACwCgAgHgAAsQoAICEAALIKACAiAACzCgAgJAAAtQoAIKQEAQDDCAAhrAQAAKIKlAUirgRAAMUIACHBBEAAxQgAIcgEAQDDCAAh1gQBAMgIACHYBEAA1wgAIdkEAQDDCAAh2gQBAMMIACHbBAEAwwgAId0EAQDICAAh5AQCAMYIACHmBEAA1wgAIYkFIADNCAAhigVAANcIACGLBQEAyAgAIY0FAQDDCAAhjgUBAMgIACGPBQEAyAgAIZAFAQDICAAhkQUBAMgIACGSBQEAyAgAIZUFAACjCpUFIpYFQADXCAAhlwUCAMYIACGYBQIAxggAIZkFAgDGCAAhmgUCAMYIACGbBQIAxggAIZwFIADNCAAhnQVAANcIACGeBUAA1wgAIZ8FAQDICAAhoAUBAMgIACGhBQEAyAgAISwbAADFDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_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_BUAAAAABAgAAAAEAIFUAALsRACA0BgAAugsAIAcAALsLACAIAAC8CwAgCQAAvQsAIAoAAL4LACALAAC_CwAgDgAAwgsAIBEAAMALACASAADBCwAgEwAA1gsAIBoAAMkLACAbAADDCwAgHAAAxAsAIB4AAMYLACAhAADHCwAgIgAAyAsAICQAAMoLACCkBAEAAAABrAQAAACUBQKuBEAAAAABwQRAAAAAAcgEAQAAAAHWBAEAAAAB2ARAAAAAAdkEAQAAAAHaBAEAAAAB2wQBAAAAAd0EAQAAAAHkBAIAAAAB5gRAAAAAAYkFIAAAAAGKBUAAAAABiwUBAAAAAY0FAQAAAAGOBQEAAAABjwUBAAAAAZAFAQAAAAGRBQEAAAABkgUBAAAAAZUFAAAAlQUClgVAAAAAAZcFAgAAAAGYBQIAAAABmQUCAAAAAZoFAgAAAAGbBQIAAAABnAUgAAAAAZ0FQAAAAAGeBUAAAAABnwUBAAAAAaAFAQAAAAGhBQEAAAABAgAAAAwAIFUAAL0RACADAAAADgAgVQAAuxEAIFYAAMERACAuAAAADgAgGwAA1gwAIBwAANcMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAAwREAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAIQMAAAAKACBVAAC9EQAgVgAAxBEAIDYAAAAKACAGAAClCgAgBwAApgoAIAgAAKcKACAJAACoCgAgCgAAqQoAIAsAAKoKACAOAACsCgAgEQAAqwoAIBIAAK0LACATAACtCgAgGgAAtAoAIBsAAK4KACAcAACvCgAgHgAAsQoAICEAALIKACAiAACzCgAgJAAAtQoAIFAAAMQRACCkBAEAwwgAIawEAACiCpQFIq4EQADFCAAhwQRAAMUIACHIBAEAwwgAIdYEAQDICAAh2ARAANcIACHZBAEAwwgAIdoEAQDDCAAh2wQBAMMIACHdBAEAyAgAIeQEAgDGCAAh5gRAANcIACGJBSAAzQgAIYoFQADXCAAhiwUBAMgIACGNBQEAwwgAIY4FAQDICAAhjwUBAMgIACGQBQEAyAgAIZEFAQDICAAhkgUBAMgIACGVBQAAowqVBSKWBUAA1wgAIZcFAgDGCAAhmAUCAMYIACGZBQIAxggAIZoFAgDGCAAhmwUCAMYIACGcBSAAzQgAIZ0FQADXCAAhngVAANcIACGfBQEAyAgAIaAFAQDICAAhoQUBAMgIACE0BgAApQoAIAcAAKYKACAIAACnCgAgCQAAqAoAIAoAAKkKACALAACqCgAgDgAArAoAIBEAAKsKACASAACtCwAgEwAArQoAIBoAALQKACAbAACuCgAgHAAArwoAIB4AALEKACAhAACyCgAgIgAAswoAICQAALUKACCkBAEAwwgAIawEAACiCpQFIq4EQADFCAAhwQRAAMUIACHIBAEAwwgAIdYEAQDICAAh2ARAANcIACHZBAEAwwgAIdoEAQDDCAAh2wQBAMMIACHdBAEAyAgAIeQEAgDGCAAh5gRAANcIACGJBSAAzQgAIYoFQADXCAAhiwUBAMgIACGNBQEAwwgAIY4FAQDICAAhjwUBAMgIACGQBQEAyAgAIZEFAQDICAAhkgUBAMgIACGVBQAAowqVBSKWBUAA1wgAIZcFAgDGCAAhmAUCAMYIACGZBQIAxggAIZoFAgDGCAAhmwUCAMYIACGcBSAAzQgAIZ0FQADXCAAhngVAANcIACGfBQEAyAgAIaAFAQDICAAhoQUBAMgIACE0BgAAugsAIAcAALsLACAIAAC8CwAgCQAAvQsAIAoAAL4LACALAAC_CwAgDgAAwgsAIBEAAMALACASAADBCwAgEwAA1gsAIBoAAMkLACAbAADDCwAgHAAAxAsAIB0AAMULACAhAADHCwAgIgAAyAsAICQAAMoLACCkBAEAAAABrAQAAACUBQKuBEAAAAABwQRAAAAAAcgEAQAAAAHWBAEAAAAB2ARAAAAAAdkEAQAAAAHaBAEAAAAB2wQBAAAAAd0EAQAAAAHkBAIAAAAB5gRAAAAAAYkFIAAAAAGKBUAAAAABiwUBAAAAAY0FAQAAAAGOBQEAAAABjwUBAAAAAZAFAQAAAAGRBQEAAAABkgUBAAAAAZUFAAAAlQUClgVAAAAAAZcFAgAAAAGYBQIAAAABmQUCAAAAAZoFAgAAAAGbBQIAAAABnAUgAAAAAZ0FQAAAAAGeBUAAAAABnwUBAAAAAaAFAQAAAAGhBQEAAAABAgAAAAwAIFUAAMURACAsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDYAAMoPACA3AADJDwAgOAAAyw8AIDkAAMwPACA6AADNDwAgPQAAzg8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAAxxEAIAMAAAAKACBVAADFEQAgVgAAyxEAIDYAAAAKACAGAAClCgAgBwAApgoAIAgAAKcKACAJAACoCgAgCgAAqQoAIAsAAKoKACAOAACsCgAgEQAAqwoAIBIAAK0LACATAACtCgAgGgAAtAoAIBsAAK4KACAcAACvCgAgHQAAsAoAICEAALIKACAiAACzCgAgJAAAtQoAIFAAAMsRACCkBAEAwwgAIawEAACiCpQFIq4EQADFCAAhwQRAAMUIACHIBAEAwwgAIdYEAQDICAAh2ARAANcIACHZBAEAwwgAIdoEAQDDCAAh2wQBAMMIACHdBAEAyAgAIeQEAgDGCAAh5gRAANcIACGJBSAAzQgAIYoFQADXCAAhiwUBAMgIACGNBQEAwwgAIY4FAQDICAAhjwUBAMgIACGQBQEAyAgAIZEFAQDICAAhkgUBAMgIACGVBQAAowqVBSKWBUAA1wgAIZcFAgDGCAAhmAUCAMYIACGZBQIAxggAIZoFAgDGCAAhmwUCAMYIACGcBSAAzQgAIZ0FQADXCAAhngVAANcIACGfBQEAyAgAIaAFAQDICAAhoQUBAMgIACE0BgAApQoAIAcAAKYKACAIAACnCgAgCQAAqAoAIAoAAKkKACALAACqCgAgDgAArAoAIBEAAKsKACASAACtCwAgEwAArQoAIBoAALQKACAbAACuCgAgHAAArwoAIB0AALAKACAhAACyCgAgIgAAswoAICQAALUKACCkBAEAwwgAIawEAACiCpQFIq4EQADFCAAhwQRAAMUIACHIBAEAwwgAIdYEAQDICAAh2ARAANcIACHZBAEAwwgAIdoEAQDDCAAh2wQBAMMIACHdBAEAyAgAIeQEAgDGCAAh5gRAANcIACGJBSAAzQgAIYoFQADXCAAhiwUBAMgIACGNBQEAwwgAIY4FAQDICAAhjwUBAMgIACGQBQEAyAgAIZEFAQDICAAhkgUBAMgIACGVBQAAowqVBSKWBUAA1wgAIZcFAgDGCAAhmAUCAMYIACGZBQIAxggAIZoFAgDGCAAhmwUCAMYIACGcBSAAzQgAIZ0FQADXCAAhngVAANcIACGfBQEAyAgAIaAFAQDICAAhoQUBAMgIACEDAAAADgAgVQAAxxEAIFYAAM4RACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAAzhEAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADFDwAgHAAAxg8AIB0AAMcPACAkAADWDwAgJwAAuQ8AICgAALoPACAqAAC7DwAgKwAAvA8AICwAAL0PACAtAAC-DwAgLgAAvw8AIC8AAMAPACAwAADBDwAgMQAAwg8AIDIAAMMPACAzAADEDwAgNAAAyA8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIEoAANoPACCkBAEAAAABrgRAAAAAAcEEQAAAAAHDBAEAAAABzQQgAAAAAYoFQAAAAAG7BQEAAAABvAUgAAAAAb0FQAAAAAG-BQIAAAABvwVAAAAAAQIAAAABACBVAADPEQAgLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID0AAM4PACA-AADPDwAgPwAA0A8AIEAAANEPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAANERACADAAAADgAgVQAAzxEAIFYAANURACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAA1REAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAIQMAAAAOACBVAADREQAgVgAA2BEAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAADYEQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPwAA0A8AIEAAANEPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAANkRACAsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAA2xEAIAMAAAAOACBVAADZEQAgVgAA3xEAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAADfEQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhAwAAAA4AIFUAANsRACBWAADiEQAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAAOIRACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC8AAMAPACAwAADBDwAgMQAAwg8AIDIAAMMPACAzAADEDwAgNAAAyA8AIDYAAMoPACA3AADJDwAgOAAAyw8AIDkAAMwPACA6AADNDwAgPQAAzg8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAA4xEAIAMAAAAOACBVAADjEQAgVgAA5xEAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAADnEQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhDwYAAJAKACAUAACPCgAgFQAAlAoAIBYAAJEKACAYAACSCgAgpAQBAAAAAa4EQAAAAAHBBEAAAAAByAQBAAAAAc4EAQAAAAHbBAEAAAABhwUBAAAAAYgFQAAAAAGJBSAAAAABigVAAAAAAQIAAAAsACBVAADoEQAgNAYAALoLACAHAAC7CwAgCAAAvAsAIAkAAL0LACAKAAC-CwAgCwAAvwsAIA4AAMILACARAADACwAgEgAAwQsAIBMAANYLACAbAADDCwAgHAAAxAsAIB0AAMULACAeAADGCwAgIQAAxwsAICIAAMgLACAkAADKCwAgpAQBAAAAAawEAAAAlAUCrgRAAAAAAcEEQAAAAAHIBAEAAAAB1gQBAAAAAdgEQAAAAAHZBAEAAAAB2gQBAAAAAdsEAQAAAAHdBAEAAAAB5AQCAAAAAeYEQAAAAAGJBSAAAAABigVAAAAAAYsFAQAAAAGNBQEAAAABjgUBAAAAAY8FAQAAAAGQBQEAAAABkQUBAAAAAZIFAQAAAAGVBQAAAJUFApYFQAAAAAGXBQIAAAABmAUCAAAAAZkFAgAAAAGaBQIAAAABmwUCAAAAAZwFIAAAAAGdBUAAAAABngVAAAAAAZ8FAQAAAAGgBQEAAAABoQUBAAAAAQIAAAAMACBVAADqEQAgLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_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_AADhDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAAD4EQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhAwAAAA4AIFUAAO4RACBWAAD7EQAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAAPsRACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID0AAM4PACA-AADPDwAgPwAA0A8AIEAAANEPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAA_BEAIAMAAAAOACBVAAD8EQAgVgAAgBIAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAACAEgAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAAIESACADAAAADgAgVQAAgRIAIFYAAIUSACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAAhRIAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAITQGAAC6CwAgBwAAuwsAIAgAALwLACAJAAC9CwAgCgAAvgsAIAsAAL8LACAOAADCCwAgEQAAwAsAIBIAAMELACATAADWCwAgGgAAyQsAIBsAAMMLACAcAADECwAgHQAAxQsAIB4AAMYLACAhAADHCwAgJAAAygsAIKQEAQAAAAGsBAAAAJQFAq4EQAAAAAHBBEAAAAAByAQBAAAAAdYEAQAAAAHYBEAAAAAB2QQBAAAAAdoEAQAAAAHbBAEAAAAB3QQBAAAAAeQEAgAAAAHmBEAAAAABiQUgAAAAAYoFQAAAAAGLBQEAAAABjQUBAAAAAY4FAQAAAAGPBQEAAAABkAUBAAAAAZEFAQAAAAGSBQEAAAABlQUAAACVBQKWBUAAAAABlwUCAAAAAZgFAgAAAAGZBQIAAAABmgUCAAAAAZsFAgAAAAGcBSAAAAABnQVAAAAAAZ4FQAAAAAGfBQEAAAABoAUBAAAAAaEFAQAAAAECAAAADAAgVQAAhhIAIAMAAAAKACBVAACGEgAgVgAAihIAIDYAAAAKACAGAAClCgAgBwAApgoAIAgAAKcKACAJAACoCgAgCgAAqQoAIAsAAKoKACAOAACsCgAgEQAAqwoAIBIAAK0LACATAACtCgAgGgAAtAoAIBsAAK4KACAcAACvCgAgHQAAsAoAIB4AALEKACAhAACyCgAgJAAAtQoAIFAAAIoSACCkBAEAwwgAIawEAACiCpQFIq4EQADFCAAhwQRAAMUIACHIBAEAwwgAIdYEAQDICAAh2ARAANcIACHZBAEAwwgAIdoEAQDDCAAh2wQBAMMIACHdBAEAyAgAIeQEAgDGCAAh5gRAANcIACGJBSAAzQgAIYoFQADXCAAhiwUBAMgIACGNBQEAwwgAIY4FAQDICAAhjwUBAMgIACGQBQEAyAgAIZEFAQDICAAhkgUBAMgIACGVBQAAowqVBSKWBUAA1wgAIZcFAgDGCAAhmAUCAMYIACGZBQIAxggAIZoFAgDGCAAhmwUCAMYIACGcBSAAzQgAIZ0FQADXCAAhngVAANcIACGfBQEAyAgAIaAFAQDICAAhoQUBAMgIACE0BgAApQoAIAcAAKYKACAIAACnCgAgCQAAqAoAIAoAAKkKACALAACqCgAgDgAArAoAIBEAAKsKACASAACtCwAgEwAArQoAIBoAALQKACAbAACuCgAgHAAArwoAIB0AALAKACAeAACxCgAgIQAAsgoAICQAALUKACCkBAEAwwgAIawEAACiCpQFIq4EQADFCAAhwQRAAMUIACHIBAEAwwgAIdYEAQDICAAh2ARAANcIACHZBAEAwwgAIdoEAQDDCAAh2wQBAMMIACHdBAEAyAgAIeQEAgDGCAAh5gRAANcIACGJBSAAzQgAIYoFQADXCAAhiwUBAMgIACGNBQEAwwgAIY4FAQDICAAhjwUBAMgIACGQBQEAyAgAIZEFAQDICAAhkgUBAMgIACGVBQAAowqVBSKWBUAA1wgAIZcFAgDGCAAhmAUCAMYIACGZBQIAxggAIZoFAgDGCAAhmwUCAMYIACGcBSAAzQgAIZ0FQADXCAAhngVAANcIACGfBQEAyAgAIaAFAQDICAAhoQUBAMgIACEsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDkAAMwPACA6AADNDwAgPQAAzg8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAAixIAIA8GAACQCgAgFAAAjwoAIBUAAJQKACAWAACRCgAgGgAAkwoAIKQEAQAAAAGuBEAAAAABwQRAAAAAAcgEAQAAAAHOBAEAAAAB2wQBAAAAAYcFAQAAAAGIBUAAAAABiQUgAAAAAYoFQAAAAAECAAAALAAgVQAAjRIAIAMAAAAOACBVAACLEgAgVgAAkRIAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACBQAACREgAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEcAAOgMACBIAADpDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhAwAAACoAIFUAAI0SACBWAACUEgAgEQAAACoAIAYAAOYJACAUAADlCQAgFQAA5wkAIBYAAOgJACAaAADqCQAgUAAAlBIAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcgEAQDDCAAhzgQBAMMIACHbBAEAwwgAIYcFAQDICAAhiAVAANcIACGJBSAAzQgAIYoFQADXCAAhDwYAAOYJACAUAADlCQAgFQAA5wkAIBYAAOgJACAaAADqCQAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhyAQBAMMIACHOBAEAwwgAIdsEAQDDCAAhhwUBAMgIACGIBUAA1wgAIYkFIADNCAAhigVAANcIACEsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA6AADNDwAgPQAAzg8AID4AAM8PACA_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRAAA1A8AIEUAANUPACBHAADXDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAAlRIAIAOkBAEAAAABzgQBAAAAAd8EQAAAAAEDAAAADgAgVQAAlRIAIFYAAJoSACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAAmhIAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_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_AADQDwAgQAAA0Q8AIEEAANIPACBCAADTDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIEoAANoPACCkBAEAAAABrgRAAAAAAcEEQAAAAAHDBAEAAAABzQQgAAAAAYoFQAAAAAG7BQEAAAABvAUgAAAAAb0FQAAAAAG-BQIAAAABvwVAAAAAAQIAAAABACBVAACsEgAgAwAAAA4AIFUAAKoSACBWAACwEgAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAALASACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEDAAAADgAgVQAArBIAIFYAALMSACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgUAAAsxIAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEkAAOoMACBKAADrDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADFDwAgHAAAxg8AIB0AAMcPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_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_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBJAADZDwAgSgAA2g8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAAL4SACAsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID0AAM4PACA-AADPDwAgPwAA0A8AIEAAANEPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgSAAA2A8AIEkAANkPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAAwBIAIAMAAAAOACBVAAC-EgAgVgAAxBIAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSQAA6gwAIEoAAOsMACBQAADEEgAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSQAA6gwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhAwAAAA4AIFUAAMASACBWAADHEgAgLgAAAA4AIBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEgAAOkMACBJAADqDAAgSgAA6wwAIFAAAMcSACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAANYMACAcAADXDAAgHQAA2AwAICQAAOcMACAnAADKDAAgKAAAywwAICoAAMwMACArAADNDAAgLAAAzgwAIC0AAM8MACAuAADQDAAgLwAA0QwAIDAAANIMACAxAADTDAAgMgAA1AwAIDMAANUMACA0AADZDAAgNgAA2wwAIDcAANoMACA4AADcDAAgOQAA3QwAIDoAAN4MACA9AADfDAAgPgAA4AwAID8AAOEMACBAAADiDAAgQQAA4wwAIEIAAOQMACBEAADlDAAgRQAA5gwAIEgAAOkMACBJAADqDAAgSgAA6wwAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAAxQ8AIBwAAMYPACAdAADHDwAgJAAA1g8AICcAALkPACAoAAC6DwAgKgAAuw8AICsAALwPACAsAAC9DwAgLQAAvg8AIC4AAL8PACAvAADADwAgMAAAwQ8AIDEAAMIPACAyAADDDwAgMwAAxA8AIDQAAMgPACA2AADKDwAgNwAAyQ8AIDgAAMsPACA5AADMDwAgOgAAzQ8AID0AAM4PACA-AADPDwAgPwAA0A8AIEAAANEPACBBAADSDwAgQgAA0w8AIEQAANQPACBFAADVDwAgRwAA1w8AIEgAANgPACBKAADaDwAgpAQBAAAAAa4EQAAAAAHBBEAAAAABwwQBAAAAAc0EIAAAAAGKBUAAAAABuwUBAAAAAbwFIAAAAAG9BUAAAAABvgUCAAAAAb8FQAAAAAECAAAAAQAgVQAAyBIAIAMAAAAOACBVAADIEgAgVgAAzBIAIC4AAAAOACAbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEoAAOsMACBQAADMEgAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISwbAADWDAAgHAAA1wwAIB0AANgMACAkAADnDAAgJwAAygwAICgAAMsMACAqAADMDAAgKwAAzQwAICwAAM4MACAtAADPDAAgLgAA0AwAIC8AANEMACAwAADSDAAgMQAA0wwAIDIAANQMACAzAADVDAAgNAAA2QwAIDYAANsMACA3AADaDAAgOAAA3AwAIDkAAN0MACA6AADeDAAgPQAA3wwAID4AAOAMACA_AADhDAAgQAAA4gwAIEEAAOMMACBCAADkDAAgRAAA5QwAIEUAAOYMACBHAADoDAAgSAAA6QwAIEoAAOsMACCkBAEAwwgAIa4EQADFCAAhwQRAAMUIACHDBAEAwwgAIc0EIADNCAAhigVAANcIACG7BQEAwwgAIbwFIADNCAAhvQVAANcIACG-BQIAxggAIb8FQADXCAAhLBsAAMUPACAcAADGDwAgHQAAxw8AICQAANYPACAnAAC5DwAgKAAAug8AICoAALsPACArAAC8DwAgLAAAvQ8AIC0AAL4PACAuAAC_DwAgLwAAwA8AIDAAAMEPACAxAADCDwAgMgAAww8AIDMAAMQPACA0AADIDwAgNgAAyg8AIDcAAMkPACA4AADLDwAgOQAAzA8AIDoAAM0PACA9AADODwAgPgAAzw8AID8AANAPACBAAADRDwAgQQAA0g8AIEIAANMPACBEAADUDwAgRQAA1Q8AIEcAANcPACBIAADYDwAgSQAA2Q8AIKQEAQAAAAGuBEAAAAABwQRAAAAAAcMEAQAAAAHNBCAAAAABigVAAAAAAbsFAQAAAAG8BSAAAAABvQVAAAAAAb4FAgAAAAG_BUAAAAABAgAAAAEAIFUAAM0SACADAAAADgAgVQAAzRIAIFYAANESACAuAAAADgAgGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgUAAA0RIAIKQEAQDDCAAhrgRAAMUIACHBBEAAxQgAIcMEAQDDCAAhzQQgAM0IACGKBUAA1wgAIbsFAQDDCAAhvAUgAM0IACG9BUAA1wgAIb4FAgDGCAAhvwVAANcIACEsGwAA1gwAIBwAANcMACAdAADYDAAgJAAA5wwAICcAAMoMACAoAADLDAAgKgAAzAwAICsAAM0MACAsAADODAAgLQAAzwwAIC4AANAMACAvAADRDAAgMAAA0gwAIDEAANMMACAyAADUDAAgMwAA1QwAIDQAANkMACA2AADbDAAgNwAA2gwAIDgAANwMACA5AADdDAAgOgAA3gwAID0AAN8MACA-AADgDAAgPwAA4QwAIEAAAOIMACBBAADjDAAgQgAA5AwAIEQAAOUMACBFAADmDAAgRwAA6AwAIEgAAOkMACBJAADqDAAgpAQBAMMIACGuBEAAxQgAIcEEQADFCAAhwwQBAMMIACHNBCAAzQgAIYoFQADXCAAhuwUBAMMIACG8BSAAzQgAIb0FQADXCAAhvgUCAMYIACG_BUAA1wgAISMPACkbgAELHIEBDx2CARAkqQEWJwQCKGcZKm0cK3EdLHUeLXgDLnofL3sEMHwEMX0EMn4EM38ENIMBETaIASA3hwEgOIkBDDmNARM6kQEhPZYBIj6YASI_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_nAStg6AExYekBAmLqAQJj6wECZOwBAmXtAQJm7wECZ_EBKmjzAQJp9QEqavYBAmv3AQJs-AEqbfsBMm78ATZv_gEacP8BGnGCAhpygwIac4QCGnSGAhp1iAIqdooCGneMAip4jQIaeY4CGnqPAip7kgI3fJMCO32UAhl-lQIZf5YCGYABlwIZgQGYAhmCAZoCGYMBnAIqhAGeAhmFAaACKoYBoQIZhwGiAhmIAaMCKokBpgI8igGnAkCLAagCHIwBqQIcjQGqAhyOAasCHI8BrAIckAGuAhyRAbACKpIBsgIckwG0AiqUAbUCHJUBtgIclgG3AiqXAboCQZgBuwJFmQG8Ah2aAb0CHZsBvgIdnAG_Ah2dAcACHZ4BwgIdnwHEAiqgAcYCHaEByAIqogHJAh2jAcoCHaQBywIqpQHOAkamAc8CSqcB0AIeqAHRAh6pAdICHqoB0wIeqwHUAh6sAdYCHq0B2AIqrgHaAh6vAdwCKrAB3QIesQHeAh6yAd8CKrMB4gJLtAHjAk-1AeQCA7YB5QIDtwHmAgO4AecCA7kB6AIDugHqAgO7AewCKrwB7gIDvQHwAiq-AfECA78B8gIDwAHzAirBAfYCUMIB9wJWwwH4AgTEAfkCBMUB-gIExgH7AgTHAfwCBMgB_gIEyQGAAyrKAYIDBMsBhAMqzAGFAwTNAYYDBM4BhwMqzwGKA1fQAYsDXdEBjAMF0gGNAwXTAY4DBdQBjwMF1QGQAwXWAZIDBdcBlAMq2AGWAwXZAZgDKtoBmQMF2wGaAwXcAZsDKt0BngNe3gGfA2LfAaADBuABoQMG4QGiAwbiAaMDBuMBpAMG5AGmAwblAagDKuYBqgMG5wGsAyroAa0DBukBrgMG6gGvAyrrAbIDY-wBswNn7QG0AwnuAbUDCe8BtgMJ8AG3AwnxAbgDCfIBugMJ8wG8Ayr0Ab4DCfUBwAMq9gHBAwn3AcIDCfgBwwMq-QHGA2j6AccDbPsByAML_AHJAwv9AcoDC_4BywML_wHMAwuAAs4DC4EC0AMqggLSAwuDAtQDKoQC1QMLhQLWAwuGAtcDKocC2gNtiALbA3GJAtwDD4oC3QMPiwLeAw-MAt8DD40C4AMPjgLiAw-PAuQDKpAC5gMPkQLoAyqSAukDD5MC6gMPlALrAyqVAu4DcpYC7wN2lwLwAxCYAvEDEJkC8gMQmgLzAxCbAvQDEJwC9gMQnQL4AyqeAvoDEJ8C_AMqoAL9AxChAv4DEKIC_wMqowKCBHekAoMEe6UChAQRpgKFBBGnAoYEEagChwQRqQKIBBGqAooEEasCjAQqrAKOBBGtApAEKq4CkQQRrwKSBBGwApMEKrEClgR8sgKXBIIBswKYBCC0ApkEILUCmgQgtgKbBCC3ApwEILgCngQguQKgBCq6AqIEILsCpAQqvAKlBCC9AqYEIL4CpwQqvwKqBIMBwAKrBIcBwQKsBCLCAq0EIsMCrgQixAKvBCLFArAEIsYCsgQixwK0BCrIArYEIskCuAQqygK5BCLLAroEIswCuwQqzQK-BIgBzgK_BIwBzwLBBB_QAsIEH9ECxAQf0gLFBB_TAsYEH9QCyAQf1QLKBCrWAswEH9cCzgQq2ALPBB_ZAtAEH9oC0QQq2wLUBI0B3ALVBJEB3QLWBA3eAtcEDd8C2AQN4ALZBA3hAtoEDeIC3AQN4wLeBCrkAuAEDeUC4gQq5gLjBA3nAuQEDegC5QQq6QLoBJIB6gLpBJYB6wLqBCPsAusEI-0C7AQj7gLtBCPvAu4EI_AC8AQj8QLyBCryAvQEI_MC9gQq9AL3BCP1AvgEI_YC-QQq9wL8BJcB-AL9BJsB-QL-BCT6Av8EJPsCgAUk_AKBBST9AoIFJP4ChAUk_wKGBSqAA4gFJIEDigUqggOLBSSDA4wFJIQDjQUqhQOQBZwBhgORBaABhwOSBRWIA5MFFYkDlAUVigOVBRWLA5YFFYwDmAUVjQOaBSqOA5wFFY8DngUqkAOfBRWRA6AFFZIDoQUqkwOkBaEBlAOlBacBlQOmBQyWA6cFDJcDqAUMmAOpBQyZA6oFDJoDrAUMmwOuBSqcA7AFDJ0DsgUqngOzBQyfA7QFDKADtQUqoQO4BagBogO5BawBowO6BROkA7sFE6UDvAUTpgO9BROnA74FE6gDwAUTqQPCBSqqA8QFE6sDxgUqrAPHBROtA8gFE64DyQUqrwPMBa0BsAPNBbEBsQPOBRKyA88FErMD0AUStAPRBRK1A9IFErYD1AUStwPWBSq4A9gFErkD2gUqugPbBRK7A9wFErwD3QUqvQPgBbIBvgPhBbYBvwPiBSHAA-MFIcED5AUhwgPlBSHDA-YFIcQD6AUhxQPqBSrGA-wFIccD7gUqyAPvBSHJA_AFIcoD8QUqywP0BbcBzAP1BbsBzQP2BSXOA_cFJc8D-AUl0AP5BSXRA_oFJdID_AUl0wP-BSrUA4AGJdUDggYq1gODBiXXA4QGJdgDhQYq2QOIBrwB2gOJBsAB2wOKBhbcA4sGFt0DjAYW3gONBhbfA44GFuADkAYW4QOSBiriA5QGFuMDlgYq5AOXBhblA5gGFuYDmQYq5wOcBsEB6AOdBsUB6QOeBibqA58GJusDoAYm7AOhBibtA6IGJu4DpAYm7wOmBirwA6gGJvEDqgYq8gOrBibzA6wGJvQDrQYq9QOwBsYB9gOxBsoB9wOyBif4A7MGJ_kDtAYn-gO1Bif7A7YGJ_wDuAYn_QO6Bir-A7wGJ_8DvgYqgAS_BieBBMAGJ4IEwQYqgwTEBssBhATFBs8BhQTHBiiGBMgGKIcEygYoiATLBiiJBMwGKIoEzgYoiwTQBiqMBNIGKI0E1AYqjgTVBiiPBNYGKJAE1wYqkQTaBtABkgTbBtQBkwTdBtUBlATeBtUBlQThBtUBlgTiBtUBlwTjBtUBmATlBtUBmQTnBiqaBOkG1QGbBOsGKpwE7AbVAZ0E7QbVAZ4E7gYqnwTxBtYBoATyBtwB"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer: Buffer2 } = await import("buffer");
  const wasmArray = Buffer2.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.mysql.js"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.mysql.wasm-base64.js");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config);
}

// generated/prisma/internal/prismaNamespace.ts
var prismaNamespace_exports = {};
__export(prismaNamespace_exports, {
  AnyNull: () => AnyNull2,
  AuditLogOrderByRelevanceFieldEnum: () => AuditLogOrderByRelevanceFieldEnum,
  AuditLogScalarFieldEnum: () => AuditLogScalarFieldEnum,
  BookmarkOrderByRelevanceFieldEnum: () => BookmarkOrderByRelevanceFieldEnum,
  BookmarkScalarFieldEnum: () => BookmarkScalarFieldEnum,
  CategoryOrderByRelevanceFieldEnum: () => CategoryOrderByRelevanceFieldEnum,
  CategoryScalarFieldEnum: () => CategoryScalarFieldEnum,
  ChapterOrderByRelevanceFieldEnum: () => ChapterOrderByRelevanceFieldEnum,
  ChapterScalarFieldEnum: () => ChapterScalarFieldEnum,
  CmsPageOrderByRelevanceFieldEnum: () => CmsPageOrderByRelevanceFieldEnum,
  CmsPageScalarFieldEnum: () => CmsPageScalarFieldEnum,
  CommentLikeOrderByRelevanceFieldEnum: () => CommentLikeOrderByRelevanceFieldEnum,
  CommentLikeScalarFieldEnum: () => CommentLikeScalarFieldEnum,
  CommentOrderByRelevanceFieldEnum: () => CommentOrderByRelevanceFieldEnum,
  CommentScalarFieldEnum: () => CommentScalarFieldEnum,
  DbNull: () => DbNull2,
  Decimal: () => Decimal2,
  DigestLogOrderByRelevanceFieldEnum: () => DigestLogOrderByRelevanceFieldEnum,
  DigestLogScalarFieldEnum: () => DigestLogScalarFieldEnum,
  EmailLogOrderByRelevanceFieldEnum: () => EmailLogOrderByRelevanceFieldEnum,
  EmailLogScalarFieldEnum: () => EmailLogScalarFieldEnum,
  EmailPreferenceOrderByRelevanceFieldEnum: () => EmailPreferenceOrderByRelevanceFieldEnum,
  EmailPreferenceScalarFieldEnum: () => EmailPreferenceScalarFieldEnum,
  EmailVerificationTokenOrderByRelevanceFieldEnum: () => EmailVerificationTokenOrderByRelevanceFieldEnum,
  EmailVerificationTokenScalarFieldEnum: () => EmailVerificationTokenScalarFieldEnum,
  FeaturedAuthorOrderByRelevanceFieldEnum: () => FeaturedAuthorOrderByRelevanceFieldEnum,
  FeaturedAuthorScalarFieldEnum: () => FeaturedAuthorScalarFieldEnum,
  FollowOrderByRelevanceFieldEnum: () => FollowOrderByRelevanceFieldEnum,
  FollowScalarFieldEnum: () => FollowScalarFieldEnum,
  JsonNull: () => JsonNull2,
  JsonNullValueFilter: () => JsonNullValueFilter,
  MediaOrderByRelevanceFieldEnum: () => MediaOrderByRelevanceFieldEnum,
  MediaScalarFieldEnum: () => MediaScalarFieldEnum,
  ModelName: () => ModelName,
  ModerationActionOrderByRelevanceFieldEnum: () => ModerationActionOrderByRelevanceFieldEnum,
  ModerationActionScalarFieldEnum: () => ModerationActionScalarFieldEnum,
  NotificationOrderByRelevanceFieldEnum: () => NotificationOrderByRelevanceFieldEnum,
  NotificationPreferenceOrderByRelevanceFieldEnum: () => NotificationPreferenceOrderByRelevanceFieldEnum,
  NotificationPreferenceScalarFieldEnum: () => NotificationPreferenceScalarFieldEnum,
  NotificationScalarFieldEnum: () => NotificationScalarFieldEnum,
  NullTypes: () => NullTypes2,
  NullableJsonNullValueInput: () => NullableJsonNullValueInput,
  NullsOrder: () => NullsOrder,
  PasswordResetTokenOrderByRelevanceFieldEnum: () => PasswordResetTokenOrderByRelevanceFieldEnum,
  PasswordResetTokenScalarFieldEnum: () => PasswordResetTokenScalarFieldEnum,
  PrismaClientInitializationError: () => PrismaClientInitializationError2,
  PrismaClientKnownRequestError: () => PrismaClientKnownRequestError2,
  PrismaClientRustPanicError: () => PrismaClientRustPanicError2,
  PrismaClientUnknownRequestError: () => PrismaClientUnknownRequestError2,
  PrismaClientValidationError: () => PrismaClientValidationError2,
  ProfileOrderByRelevanceFieldEnum: () => ProfileOrderByRelevanceFieldEnum,
  ProfileScalarFieldEnum: () => ProfileScalarFieldEnum,
  QueryMode: () => QueryMode,
  ReadingHistoryOrderByRelevanceFieldEnum: () => ReadingHistoryOrderByRelevanceFieldEnum,
  ReadingHistoryScalarFieldEnum: () => ReadingHistoryScalarFieldEnum,
  ReadingListItemOrderByRelevanceFieldEnum: () => ReadingListItemOrderByRelevanceFieldEnum,
  ReadingListItemScalarFieldEnum: () => ReadingListItemScalarFieldEnum,
  ReadingListOrderByRelevanceFieldEnum: () => ReadingListOrderByRelevanceFieldEnum,
  ReadingListScalarFieldEnum: () => ReadingListScalarFieldEnum,
  RoleOrderByRelevanceFieldEnum: () => RoleOrderByRelevanceFieldEnum,
  RoleScalarFieldEnum: () => RoleScalarFieldEnum,
  SessionOrderByRelevanceFieldEnum: () => SessionOrderByRelevanceFieldEnum,
  SessionScalarFieldEnum: () => SessionScalarFieldEnum,
  SortOrder: () => SortOrder,
  Sql: () => Sql2,
  StoryLikeOrderByRelevanceFieldEnum: () => StoryLikeOrderByRelevanceFieldEnum,
  StoryLikeScalarFieldEnum: () => StoryLikeScalarFieldEnum,
  StoryOrderByRelevanceFieldEnum: () => StoryOrderByRelevanceFieldEnum,
  StoryReportOrderByRelevanceFieldEnum: () => StoryReportOrderByRelevanceFieldEnum,
  StoryReportScalarFieldEnum: () => StoryReportScalarFieldEnum,
  StoryScalarFieldEnum: () => StoryScalarFieldEnum,
  SubcategoryOrderByRelevanceFieldEnum: () => SubcategoryOrderByRelevanceFieldEnum,
  SubcategoryScalarFieldEnum: () => SubcategoryScalarFieldEnum,
  SystemSettingOrderByRelevanceFieldEnum: () => SystemSettingOrderByRelevanceFieldEnum,
  SystemSettingScalarFieldEnum: () => SystemSettingScalarFieldEnum,
  TagOrderByRelevanceFieldEnum: () => TagOrderByRelevanceFieldEnum,
  TagScalarFieldEnum: () => TagScalarFieldEnum,
  TransactionIsolationLevel: () => TransactionIsolationLevel,
  UserOrderByRelevanceFieldEnum: () => UserOrderByRelevanceFieldEnum,
  UserRoleOrderByRelevanceFieldEnum: () => UserRoleOrderByRelevanceFieldEnum,
  UserRoleScalarFieldEnum: () => UserRoleScalarFieldEnum,
  UserScalarFieldEnum: () => UserScalarFieldEnum,
  WriterApplicationOrderByRelevanceFieldEnum: () => WriterApplicationOrderByRelevanceFieldEnum,
  WriterApplicationScalarFieldEnum: () => WriterApplicationScalarFieldEnum,
  defineExtension: () => defineExtension,
  empty: () => empty2,
  getExtensionContext: () => getExtensionContext,
  join: () => join2,
  prismaVersion: () => prismaVersion,
  raw: () => raw2,
  sql: () => sql
});
var runtime2 = __toESM(require("@prisma/client/runtime/client"));
var PrismaClientKnownRequestError2 = runtime2.PrismaClientKnownRequestError;
var PrismaClientUnknownRequestError2 = runtime2.PrismaClientUnknownRequestError;
var PrismaClientRustPanicError2 = runtime2.PrismaClientRustPanicError;
var PrismaClientInitializationError2 = runtime2.PrismaClientInitializationError;
var PrismaClientValidationError2 = runtime2.PrismaClientValidationError;
var sql = runtime2.sqltag;
var empty2 = runtime2.empty;
var join2 = runtime2.join;
var raw2 = runtime2.raw;
var Sql2 = runtime2.Sql;
var Decimal2 = runtime2.Decimal;
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var prismaVersion = {
  client: "7.9.1",
  engine: "e922089b7d7502aff4249d5da3420f6fa55fc6ad"
};
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var DbNull2 = runtime2.DbNull;
var JsonNull2 = runtime2.JsonNull;
var AnyNull2 = runtime2.AnyNull;
var ModelName = {
  User: "User",
  Profile: "Profile",
  Role: "Role",
  UserRole: "UserRole",
  Session: "Session",
  EmailVerificationToken: "EmailVerificationToken",
  PasswordResetToken: "PasswordResetToken",
  Media: "Media",
  Story: "Story",
  Category: "Category",
  Subcategory: "Subcategory",
  Tag: "Tag",
  Comment: "Comment",
  StoryLike: "StoryLike",
  Bookmark: "Bookmark",
  ReadingHistory: "ReadingHistory",
  Follow: "Follow",
  Notification: "Notification",
  NotificationPreference: "NotificationPreference",
  StoryReport: "StoryReport",
  AuditLog: "AuditLog",
  SystemSetting: "SystemSetting",
  Chapter: "Chapter",
  CommentLike: "CommentLike",
  ReadingList: "ReadingList",
  ReadingListItem: "ReadingListItem",
  CmsPage: "CmsPage",
  WriterApplication: "WriterApplication",
  ModerationAction: "ModerationAction",
  FeaturedAuthor: "FeaturedAuthor",
  EmailLog: "EmailLog",
  EmailPreference: "EmailPreference",
  DigestLog: "DigestLog"
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var UserScalarFieldEnum = {
  id: "id",
  email: "email",
  passwordHash: "passwordHash",
  isEmailVerified: "isEmailVerified",
  isActive: "isActive",
  lastLoginAt: "lastLoginAt",
  failedLoginAttempts: "failedLoginAttempts",
  lockedUntil: "lockedUntil",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var ProfileScalarFieldEnum = {
  id: "id",
  userId: "userId",
  displayName: "displayName",
  username: "username",
  bio: "bio",
  avatarMediaId: "avatarMediaId",
  websiteUrl: "websiteUrl",
  location: "location",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var RoleScalarFieldEnum = {
  id: "id",
  name: "name",
  description: "description",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var UserRoleScalarFieldEnum = {
  id: "id",
  userId: "userId",
  roleId: "roleId"
};
var SessionScalarFieldEnum = {
  id: "id",
  userId: "userId",
  refreshTokenHash: "refreshTokenHash",
  ipAddress: "ipAddress",
  userAgent: "userAgent",
  expiresAt: "expiresAt",
  lastUsedAt: "lastUsedAt",
  revokedAt: "revokedAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var EmailVerificationTokenScalarFieldEnum = {
  id: "id",
  userId: "userId",
  tokenHash: "tokenHash",
  expiresAt: "expiresAt",
  consumedAt: "consumedAt",
  createdAt: "createdAt"
};
var PasswordResetTokenScalarFieldEnum = {
  id: "id",
  userId: "userId",
  tokenHash: "tokenHash",
  expiresAt: "expiresAt",
  consumedAt: "consumedAt",
  createdAt: "createdAt"
};
var MediaScalarFieldEnum = {
  id: "id",
  uploadedBy: "uploadedBy",
  publicId: "publicId",
  url: "url",
  resourceType: "resourceType",
  type: "type",
  format: "format",
  width: "width",
  height: "height",
  bytes: "bytes",
  createdAt: "createdAt",
  updatedAt: "updatedAt",
  deletedAt: "deletedAt"
};
var StoryScalarFieldEnum = {
  id: "id",
  authorId: "authorId",
  createdBy: "createdBy",
  updatedBy: "updatedBy",
  title: "title",
  slug: "slug",
  subtitle: "subtitle",
  content: "content",
  plainTextContent: "plainTextContent",
  excerpt: "excerpt",
  coverMediaId: "coverMediaId",
  categoryId: "categoryId",
  subcategoryId: "subcategoryId",
  status: "status",
  visibility: "visibility",
  scheduledFor: "scheduledFor",
  publishedAt: "publishedAt",
  readingTimeMinutes: "readingTimeMinutes",
  wordCount: "wordCount",
  viewCount: "viewCount",
  likeCount: "likeCount",
  bookmarkCount: "bookmarkCount",
  commentCount: "commentCount",
  isHidden: "isHidden",
  featured: "featured",
  submittedAt: "submittedAt",
  approvedAt: "approvedAt",
  rejectionReason: "rejectionReason",
  reviewedAt: "reviewedAt",
  reviewedBy: "reviewedBy",
  deletedAt: "deletedAt",
  deletedBy: "deletedBy",
  deletionReason: "deletionReason",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CategoryScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  description: "description",
  icon: "icon",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var SubcategoryScalarFieldEnum = {
  id: "id",
  categoryId: "categoryId",
  name: "name",
  slug: "slug",
  description: "description",
  icon: "icon",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var TagScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CommentScalarFieldEnum = {
  id: "id",
  storyId: "storyId",
  authorId: "authorId",
  parentId: "parentId",
  content: "content",
  editedAt: "editedAt",
  isHidden: "isHidden",
  deletedAt: "deletedAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var StoryLikeScalarFieldEnum = {
  id: "id",
  storyId: "storyId",
  userId: "userId",
  createdAt: "createdAt"
};
var BookmarkScalarFieldEnum = {
  id: "id",
  storyId: "storyId",
  userId: "userId",
  createdAt: "createdAt"
};
var ReadingHistoryScalarFieldEnum = {
  id: "id",
  userId: "userId",
  storyId: "storyId",
  progressPercent: "progressPercent",
  readCount: "readCount",
  lastReadAt: "lastReadAt",
  createdAt: "createdAt"
};
var FollowScalarFieldEnum = {
  id: "id",
  followerId: "followerId",
  followingId: "followingId",
  createdAt: "createdAt"
};
var NotificationScalarFieldEnum = {
  id: "id",
  recipientId: "recipientId",
  senderId: "senderId",
  type: "type",
  title: "title",
  body: "body",
  data: "data",
  readAt: "readAt",
  createdAt: "createdAt"
};
var NotificationPreferenceScalarFieldEnum = {
  id: "id",
  userId: "userId",
  inAppEnabled: "inAppEnabled",
  emailEnabled: "emailEnabled",
  pushEnabled: "pushEnabled",
  commentNotifs: "commentNotifs",
  likeNotifs: "likeNotifs",
  followNotifs: "followNotifs",
  systemNotifs: "systemNotifs",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var StoryReportScalarFieldEnum = {
  id: "id",
  reporterId: "reporterId",
  storyId: "storyId",
  commentId: "commentId",
  reason: "reason",
  description: "description",
  status: "status",
  reviewedBy: "reviewedBy",
  reviewedAt: "reviewedAt",
  createdAt: "createdAt"
};
var AuditLogScalarFieldEnum = {
  id: "id",
  userId: "userId",
  action: "action",
  resourceType: "resourceType",
  resourceId: "resourceId",
  metadata: "metadata",
  ipAddress: "ipAddress",
  createdAt: "createdAt"
};
var SystemSettingScalarFieldEnum = {
  id: "id",
  key: "key",
  value: "value",
  updatedBy: "updatedBy",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var ChapterScalarFieldEnum = {
  id: "id",
  storyId: "storyId",
  title: "title",
  content: "content",
  wordCount: "wordCount",
  status: "status",
  publishedAt: "publishedAt",
  order: "order",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CommentLikeScalarFieldEnum = {
  id: "id",
  commentId: "commentId",
  userId: "userId",
  createdAt: "createdAt"
};
var ReadingListScalarFieldEnum = {
  id: "id",
  userId: "userId",
  name: "name",
  description: "description",
  isPrivate: "isPrivate",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var ReadingListItemScalarFieldEnum = {
  id: "id",
  listId: "listId",
  storyId: "storyId",
  addedAt: "addedAt"
};
var CmsPageScalarFieldEnum = {
  id: "id",
  slug: "slug",
  title: "title",
  content: "content",
  published: "published",
  updatedBy: "updatedBy",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var WriterApplicationScalarFieldEnum = {
  id: "id",
  userId: "userId",
  message: "message",
  portfolioUrl: "portfolioUrl",
  status: "status",
  reviewedBy: "reviewedBy",
  reviewNote: "reviewNote",
  reviewedAt: "reviewedAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var ModerationActionScalarFieldEnum = {
  id: "id",
  storyId: "storyId",
  moderatorId: "moderatorId",
  action: "action",
  note: "note",
  createdAt: "createdAt"
};
var FeaturedAuthorScalarFieldEnum = {
  id: "id",
  authorId: "authorId",
  featuredBy: "featuredBy",
  reason: "reason",
  startsAt: "startsAt",
  endsAt: "endsAt",
  isActive: "isActive",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var EmailLogScalarFieldEnum = {
  id: "id",
  recipientId: "recipientId",
  email: "email",
  subject: "subject",
  type: "type",
  status: "status",
  error: "error",
  sentAt: "sentAt",
  createdAt: "createdAt"
};
var EmailPreferenceScalarFieldEnum = {
  id: "id",
  userId: "userId",
  dailyTrending: "dailyTrending",
  weeklyDigest: "weeklyDigest",
  latestStories: "latestStories",
  authorUpdates: "authorUpdates",
  systemEmails: "systemEmails",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var DigestLogScalarFieldEnum = {
  id: "id",
  type: "type",
  periodStart: "periodStart",
  periodEnd: "periodEnd",
  recipientCount: "recipientCount",
  emailCount: "emailCount",
  status: "status",
  error: "error",
  createdAt: "createdAt"
};
var SortOrder = {
  asc: "asc",
  desc: "desc"
};
var NullableJsonNullValueInput = {
  DbNull: DbNull2,
  JsonNull: JsonNull2
};
var NullsOrder = {
  first: "first",
  last: "last"
};
var UserOrderByRelevanceFieldEnum = {
  id: "id",
  email: "email",
  passwordHash: "passwordHash"
};
var ProfileOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  displayName: "displayName",
  username: "username",
  bio: "bio",
  avatarMediaId: "avatarMediaId",
  websiteUrl: "websiteUrl",
  location: "location"
};
var RoleOrderByRelevanceFieldEnum = {
  id: "id",
  name: "name",
  description: "description"
};
var UserRoleOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  roleId: "roleId"
};
var SessionOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  refreshTokenHash: "refreshTokenHash",
  ipAddress: "ipAddress",
  userAgent: "userAgent"
};
var EmailVerificationTokenOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  tokenHash: "tokenHash"
};
var PasswordResetTokenOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  tokenHash: "tokenHash"
};
var MediaOrderByRelevanceFieldEnum = {
  id: "id",
  uploadedBy: "uploadedBy",
  publicId: "publicId",
  url: "url",
  resourceType: "resourceType",
  format: "format"
};
var StoryOrderByRelevanceFieldEnum = {
  id: "id",
  authorId: "authorId",
  createdBy: "createdBy",
  updatedBy: "updatedBy",
  title: "title",
  slug: "slug",
  subtitle: "subtitle",
  content: "content",
  plainTextContent: "plainTextContent",
  excerpt: "excerpt",
  coverMediaId: "coverMediaId",
  categoryId: "categoryId",
  subcategoryId: "subcategoryId",
  rejectionReason: "rejectionReason",
  reviewedBy: "reviewedBy",
  deletedBy: "deletedBy",
  deletionReason: "deletionReason"
};
var CategoryOrderByRelevanceFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  description: "description",
  icon: "icon"
};
var SubcategoryOrderByRelevanceFieldEnum = {
  id: "id",
  categoryId: "categoryId",
  name: "name",
  slug: "slug",
  description: "description",
  icon: "icon"
};
var TagOrderByRelevanceFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug"
};
var CommentOrderByRelevanceFieldEnum = {
  id: "id",
  storyId: "storyId",
  authorId: "authorId",
  parentId: "parentId",
  content: "content"
};
var StoryLikeOrderByRelevanceFieldEnum = {
  id: "id",
  storyId: "storyId",
  userId: "userId"
};
var BookmarkOrderByRelevanceFieldEnum = {
  id: "id",
  storyId: "storyId",
  userId: "userId"
};
var ReadingHistoryOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  storyId: "storyId"
};
var FollowOrderByRelevanceFieldEnum = {
  id: "id",
  followerId: "followerId",
  followingId: "followingId"
};
var JsonNullValueFilter = {
  DbNull: DbNull2,
  JsonNull: JsonNull2,
  AnyNull: AnyNull2
};
var QueryMode = {
  default: "default",
  insensitive: "insensitive"
};
var NotificationOrderByRelevanceFieldEnum = {
  id: "id",
  recipientId: "recipientId",
  senderId: "senderId",
  title: "title",
  body: "body"
};
var NotificationPreferenceOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId"
};
var StoryReportOrderByRelevanceFieldEnum = {
  id: "id",
  reporterId: "reporterId",
  storyId: "storyId",
  commentId: "commentId",
  description: "description",
  reviewedBy: "reviewedBy"
};
var AuditLogOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  action: "action",
  resourceType: "resourceType",
  resourceId: "resourceId",
  ipAddress: "ipAddress"
};
var SystemSettingOrderByRelevanceFieldEnum = {
  id: "id",
  key: "key",
  value: "value",
  updatedBy: "updatedBy"
};
var ChapterOrderByRelevanceFieldEnum = {
  id: "id",
  storyId: "storyId",
  title: "title",
  content: "content"
};
var CommentLikeOrderByRelevanceFieldEnum = {
  id: "id",
  commentId: "commentId",
  userId: "userId"
};
var ReadingListOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  name: "name",
  description: "description"
};
var ReadingListItemOrderByRelevanceFieldEnum = {
  id: "id",
  listId: "listId",
  storyId: "storyId"
};
var CmsPageOrderByRelevanceFieldEnum = {
  id: "id",
  slug: "slug",
  title: "title",
  content: "content",
  updatedBy: "updatedBy"
};
var WriterApplicationOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId",
  message: "message",
  portfolioUrl: "portfolioUrl",
  reviewedBy: "reviewedBy",
  reviewNote: "reviewNote"
};
var ModerationActionOrderByRelevanceFieldEnum = {
  id: "id",
  storyId: "storyId",
  moderatorId: "moderatorId",
  note: "note"
};
var FeaturedAuthorOrderByRelevanceFieldEnum = {
  id: "id",
  authorId: "authorId",
  featuredBy: "featuredBy",
  reason: "reason"
};
var EmailLogOrderByRelevanceFieldEnum = {
  id: "id",
  recipientId: "recipientId",
  email: "email",
  subject: "subject",
  error: "error"
};
var EmailPreferenceOrderByRelevanceFieldEnum = {
  id: "id",
  userId: "userId"
};
var DigestLogOrderByRelevanceFieldEnum = {
  id: "id",
  error: "error"
};
var defineExtension = runtime2.Extensions.defineExtension;

// generated/prisma/client.ts
var PrismaClient = getPrismaClientClass();

// src/constants/index.ts
var HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  PAYLOAD_TOO_LARGE: 413,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  SERVICE_UNAVAILABLE: 503,
  INTERNAL_SERVER_ERROR: 500
};
var USER_ROLES = {
  USER: "USER",
  AUTHOR: "AUTHOR",
  MODERATOR: "MODERATOR",
  ADMIN: "ADMIN"
};
var DEFAULT_ROLE = USER_ROLES.USER;
var MAX_FAILED_LOGIN_ATTEMPTS = 5;
var ACCOUNT_LOCK_DURATION_MS = 15 * 60 * 1e3;
var SESSION_ID_CLAIM = "sid";

// src/config/logger.ts
var import_node_fs = require("fs");
var import_winston = __toESM(require("winston"));
var { combine, timestamp, errors, json, colorize, printf } = import_winston.default.format;
(0, import_node_fs.mkdirSync)("logs", { recursive: true });
var consoleFormat = printf(({ level, message: message2, timestamp: ts, stack, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
  return `${ts} [${level}]: ${message2}${metaStr}${stack ? `
${stack}` : ""}`;
});
var logger = import_winston.default.createLogger({
  level: env.LOG_LEVEL,
  format: combine(errors({ stack: true }), timestamp(), json()),
  transports: [
    new import_winston.default.transports.File({
      filename: "logs/error.log",
      level: "error",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5
    }),
    new import_winston.default.transports.File({
      filename: "logs/combined.log",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5
    })
  ]
});
if (env.NODE_ENV === "production") {
  logger.add(new import_winston.default.transports.Console());
} else {
  logger.add(
    new import_winston.default.transports.Console({
      format: combine(colorize(), timestamp(), consoleFormat)
    })
  );
}

// src/utils/AppError.ts
var AppError = class extends Error {
  statusCode;
  isOperational;
  errors;
  constructor(message2, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, errors2, isOperational = true) {
    super(message2);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors2;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
};

// src/utils/ApiResponse.ts
function sendSuccess(res, message2, data, statusCode = HTTP_STATUS.OK) {
  const body = { success: true, message: message2, data };
  res.status(statusCode).json(body);
}
function sendCreated(res, message2, data) {
  sendSuccess(res, message2, data, HTTP_STATUS.CREATED);
}
function sendNoContent(res) {
  res.status(HTTP_STATUS.NO_CONTENT).send();
}
function sendError(res, message2, errors2 = [], statusCode = HTTP_STATUS.BAD_REQUEST) {
  const body = { success: false, message: message2, errors: errors2 };
  res.status(statusCode).json(body);
}

// src/middleware/upload.ts
var import_multer = __toESM(require("multer"));
var ALLOWED_MIME = /* @__PURE__ */ new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif"
]);
var UploadTypeError = class extends Error {
  constructor(message2 = "Only JPEG, PNG, WebP, GIF or AVIF image files are allowed") {
    super(message2);
    this.name = "UploadTypeError";
  }
};
var imageUpload = (0, import_multer.default)({
  storage: import_multer.default.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new UploadTypeError());
      return;
    }
    cb(null, true);
  }
});

// src/middleware/errorHandler.ts
function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    sendError(res, err.message, err.errors ?? [], err.statusCode);
    return;
  }
  if (isSyntaxError(err)) {
    sendError(res, "Invalid JSON payload", [], HTTP_STATUS.BAD_REQUEST);
    return;
  }
  if (err instanceof UploadTypeError) {
    sendError(res, err.message, [], HTTP_STATUS.BAD_REQUEST);
    return;
  }
  if (err instanceof import_multer2.MulterError) {
    const isTooLarge = err.code === "LIMIT_FILE_SIZE";
    sendError(
      res,
      isTooLarge ? "File exceeds the maximum upload size" : `Upload error: ${err.code}`,
      [],
      isTooLarge ? HTTP_STATUS.PAYLOAD_TOO_LARGE : HTTP_STATUS.BAD_REQUEST
    );
    return;
  }
  if (err instanceof prismaNamespace_exports.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(", ") : "field";
      sendError(
        res,
        `A record with the same ${target} already exists`,
        [{ field: target, message: "Value must be unique" }],
        HTTP_STATUS.CONFLICT
      );
      return;
    }
    if (err.code === "P2025") {
      sendError(res, "Record not found", [], HTTP_STATUS.NOT_FOUND);
      return;
    }
    if (err.code === "P2003") {
      sendError(res, "Related record does not exist", [], HTTP_STATUS.BAD_REQUEST);
      return;
    }
  }
  if (err instanceof prismaNamespace_exports.PrismaClientValidationError) {
    logger.error("Prisma validation error", { error: err.message });
    sendError(res, "Invalid query", [], HTTP_STATUS.BAD_REQUEST);
    return;
  }
  logger.error("Unhandled error", { error: err instanceof Error ? err.message : err, stack: err instanceof Error ? err.stack : void 0 });
  sendError(
    res,
    "Internal server error",
    [],
    HTTP_STATUS.INTERNAL_SERVER_ERROR
  );
}
function isSyntaxError(err) {
  return err instanceof SyntaxError && "status" in err && err.status === 400 && "body" in err;
}

// src/middleware/notFound.ts
function notFound(req, res) {
  sendError(
    res,
    `Route ${req.method} ${req.originalUrl} not found`,
    [],
    HTTP_STATUS.NOT_FOUND
  );
}

// src/middleware/rateLimiter.ts
var import_express_rate_limit = __toESM(require("express-rate-limit"));

// src/config/cache.ts
var import_redis = require("@upstash/redis");
var InMemoryCache = class _InMemoryCache {
  store = /* @__PURE__ */ new Map();
  static NEW_KEY_TTL_SECONDS = 24 * 60 * 60;
  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }
  set(key, value, ttlSeconds) {
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1e3 });
    if (this.store.size > 1e3) {
      const now = Date.now();
      for (const [k, v] of this.store) {
        if (v.expiresAt < now) this.store.delete(k);
      }
    }
  }
  del(key) {
    this.store.delete(key);
  }
  /** Atomically increments a counter, creating it if it does not exist. Preserves any existing TTL. */
  increment(key, delta = 1) {
    const entry = this.store.get(key);
    const live = entry && entry.expiresAt > Date.now();
    const next = (live ? Number(entry.value) : 0) + delta;
    this.store.set(key, {
      value: String(next),
      expiresAt: live ? entry.expiresAt : Date.now() + _InMemoryCache.NEW_KEY_TTL_SECONDS * 1e3
    });
    return next;
  }
  /** Sets/resets the TTL of an existing key. */
  expire(key, ttlSeconds) {
    const entry = this.store.get(key);
    if (!entry) return;
    entry.expiresAt = Date.now() + ttlSeconds * 1e3;
  }
};
function createUpstashClient() {
  const raw3 = env.REDIS_URL;
  if (!raw3) return null;
  try {
    const parsed2 = new URL(raw3);
    let token;
    if (parsed2.username) {
      token = decodeURIComponent(parsed2.username);
      parsed2.username = "";
      parsed2.password = "";
    }
    if (!token) {
      logger.warn("REDIS_URL has no token; falling back to in-memory cache");
      return null;
    }
    return new import_redis.Redis({ url: parsed2.toString(), token });
  } catch (err) {
    logger.warn("Invalid REDIS_URL; falling back to in-memory cache", {
      error: err instanceof Error ? err.message : err
    });
    return null;
  }
}
var upstash = createUpstashClient();
var memory = new InMemoryCache();
var cache = {
  /** True when a real shared store (Upstash Redis) is available. */
  get enabled() {
    return upstash !== null;
  },
  async get(key) {
    try {
      return upstash ? await upstash.get(key) : memory.get(key);
    } catch (err) {
      logger.debug("Cache get failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
      return null;
    }
  },
  async set(key, value, ttlSeconds = env.CACHE_TTL_SECONDS) {
    try {
      if (upstash) await upstash.set(key, value, { ex: ttlSeconds });
      else memory.set(key, value, ttlSeconds);
    } catch (err) {
      logger.debug("Cache set failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
    }
  },
  async del(key) {
    try {
      if (upstash) await upstash.del(key);
      else memory.del(key);
    } catch (err) {
      logger.debug("Cache del failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
    }
  },
  /** Atomically increments a counter key. Used by the rate-limiting store. */
  async increment(key, delta = 1) {
    try {
      if (upstash) return await upstash.incrby(key, delta);
      return memory.increment(key, delta);
    } catch (err) {
      logger.debug("Cache increment failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
      return 0;
    }
  },
  /** Sets the TTL of an existing key in seconds. Used by the rate-limiting store. */
  async expire(key, ttlSeconds) {
    try {
      if (upstash) await upstash.expire(key, ttlSeconds);
      else memory.expire(key, ttlSeconds);
    } catch (err) {
      logger.debug("Cache expire failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
    }
  },
  /** Builds a namespaced cache key. */
  key(...parts) {
    return ["voa", env.API_VERSION, ...parts].join(":");
  }
};

// src/config/rateLimitStore.ts
var RESET_SUFFIX = ":reset";
var SharedCacheStore = class {
  windowMs = 6e4;
  constructor(windowMs) {
    this.windowMs = windowMs;
  }
  init(options2) {
    this.windowMs = options2.windowMs;
  }
  async increment(key) {
    try {
      const resetFallback = new Date(Date.now() + this.windowMs);
      const totalHits = await cache.increment(key);
      if (totalHits <= 0) {
        return { totalHits: 0, resetTime: resetFallback };
      }
      if (totalHits === 1) {
        const ttlSeconds = Math.max(1, Math.ceil(this.windowMs / 1e3));
        await cache.set(`${key}${RESET_SUFFIX}`, resetFallback.toISOString(), ttlSeconds);
        await cache.expire(key, ttlSeconds);
      }
      const raw3 = await cache.get(`${key}${RESET_SUFFIX}`);
      return {
        totalHits,
        resetTime: raw3 ? new Date(raw3) : resetFallback
      };
    } catch (err) {
      logger.debug("Rate limit increment failed \u2014 allowing request", {
        key,
        error: err instanceof Error ? err.message : err
      });
      return { totalHits: 0, resetTime: new Date(Date.now() + this.windowMs) };
    }
  }
  async get(key) {
    try {
      const raw3 = await cache.get(key);
      const totalHits = raw3 ? Number(raw3) : 0;
      if (totalHits <= 0) return void 0;
      const reset = await cache.get(`${key}${RESET_SUFFIX}`);
      return {
        totalHits,
        resetTime: reset ? new Date(reset) : void 0
      };
    } catch (err) {
      logger.debug("Rate limit read failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
      return void 0;
    }
  }
  async decrement(key) {
    try {
      const raw3 = await cache.get(key);
      const current = raw3 ? Number(raw3) : 0;
      if (current > 0) {
        await cache.increment(key, -1);
      }
    } catch (err) {
      logger.debug("Rate limit decrement failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
    }
  }
  async resetKey(key) {
    try {
      await cache.del(key);
      await cache.del(`${key}${RESET_SUFFIX}`);
    } catch (err) {
      logger.debug("Rate limit reset failed", {
        key,
        error: err instanceof Error ? err.message : err
      });
    }
  }
};

// src/middleware/rateLimiter.ts
var minutes = (n) => n * 60 * 1e3;
var hours = (n) => n * 60 * 60 * 1e3;
var relax = (n) => isTest ? 1e6 : n;
function message(message2) {
  return { success: false, message: message2, errors: [] };
}
function ipKey(name) {
  return (req) => `${name}:${(0, import_express_rate_limit.ipKeyGenerator)(req.ip ?? "unknown")}`;
}
function userKey(name) {
  return (req) => {
    const id = req.user?.id;
    return id ? `${name}:user:${id}` : `${name}:ip:${(0, import_express_rate_limit.ipKeyGenerator)(req.ip ?? "unknown")}`;
  };
}
function emailKey(name) {
  return (req) => {
    const raw3 = req.body?.email;
    const email = typeof raw3 === "string" ? raw3.trim().toLowerCase() : "";
    return `${name}:${(0, import_express_rate_limit.ipKeyGenerator)(req.ip ?? "unknown")}:${email || "noemail"}`;
  };
}
function createRateLimiter(options2) {
  const key = options2.keyGenerator;
  return (0, import_express_rate_limit.default)({
    windowMs: options2.windowMs,
    limit: options2.limit,
    keyGenerator: key,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: options2.skipSuccessfulRequests ?? false,
    store: new SharedCacheStore(options2.windowMs),
    handler: (req, res, _next, opts) => {
      logger.warn("Rate limit exceeded", { path: req.originalUrl });
      res.status(opts.statusCode).json(message(options2.message));
    }
  });
}
var generalLimiter = createRateLimiter({
  name: "general",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_GENERAL_MAX),
  keyGenerator: ipKey("general"),
  message: "Too many requests. Please try again later."
});
var authLimiter = createRateLimiter({
  name: "auth",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_AUTH_MAX),
  keyGenerator: ipKey("auth"),
  message: "Too many authentication attempts. Please try again later."
});
var loginLimiter = createRateLimiter({
  name: "login",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_LOGIN_MAX),
  keyGenerator: ipKey("login"),
  skipSuccessfulRequests: true,
  message: "Too many login attempts. Please try again later."
});
var registrationLimiter = createRateLimiter({
  name: "register",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_REGISTER_MAX),
  keyGenerator: ipKey("register"),
  message: "Too many registration attempts. Please try again later."
});
var verifyEmailLimiter = createRateLimiter({
  name: "verify",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_VERIFY_MAX),
  keyGenerator: ipKey("verify"),
  skipSuccessfulRequests: true,
  message: "Too many verification attempts. Please try again later."
});
var resendVerificationLimiter = createRateLimiter({
  name: "resend",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_RESEND_MAX),
  keyGenerator: emailKey("resend"),
  message: "Too many verification emails requested. Please try again later."
});
var forgotPasswordLimiter = createRateLimiter({
  name: "forgot",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_PASSWORD_RESET_MAX),
  keyGenerator: emailKey("forgot"),
  message: "Too many reset requests. Please try again later."
});
var passwordResetLimiter = createRateLimiter({
  name: "reset",
  windowMs: minutes(15),
  limit: relax(env.RATE_LIMIT_RESET_MAX),
  keyGenerator: ipKey("reset"),
  skipSuccessfulRequests: true,
  message: "Too many reset attempts. Please try again later."
});
var storyPublishLimiter = createRateLimiter({
  name: "story",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_STORY_MAX),
  keyGenerator: userKey("story"),
  message: "You have reached the story publishing limit for this hour. Please try again later."
});
var commentLimiter = createRateLimiter({
  name: "comment",
  windowMs: minutes(1),
  limit: relax(env.RATE_LIMIT_COMMENT_MAX),
  keyGenerator: userKey("comment"),
  message: "You are commenting too quickly. Please wait a moment."
});
var followLimiter = createRateLimiter({
  name: "follow",
  windowMs: minutes(1),
  limit: relax(env.RATE_LIMIT_FOLLOW_MAX),
  keyGenerator: userKey("follow"),
  message: "Too many follow actions. Please wait a moment."
});
var uploadLimiter = createRateLimiter({
  name: "upload",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_UPLOAD_MAX),
  keyGenerator: userKey("upload"),
  message: "You have reached the upload limit for this hour. Please try again later."
});
var emailActionLimiter = createRateLimiter({
  name: "email-action",
  windowMs: hours(1),
  limit: relax(env.RATE_LIMIT_EMAIL_ACTION_MAX),
  keyGenerator: userKey("email-action"),
  message: "Too many requests. Please try again later."
});

// src/middleware/requestLogger.ts
function requestLogger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    logger.http(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
    );
  });
  next();
}

// src/routes/index.ts
var import_express22 = require("express");

// src/config/database.ts
var import_adapter_mariadb = require("@prisma/adapter-mariadb");
var globalForPrisma = globalThis;
function createPrismaClient() {
  const adapter = new import_adapter_mariadb.PrismaMariaDb({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    connectionLimit: 10,
    connectTimeout: 6e4,
    acquireTimeout: 6e4,
    ssl: dbConfig.ssl
  });
  return new PrismaClient({ adapter });
}
var prisma = globalForPrisma.prisma ?? createPrismaClient();
if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
async function connectDatabase() {
  await prisma.$queryRaw`SELECT 1`;
}
async function disconnectDatabase() {
  await prisma.$disconnect();
}

// src/routes/v1/admin.routes.ts
var import_express = require("express");

// src/repositories/moderation.repository.ts
var moderationRepository = {
  /** Appends one entry to the story's moderation history. */
  record(input) {
    return prisma.moderationAction.create({
      data: {
        storyId: input.storyId,
        moderatorId: input.moderatorId,
        action: input.action,
        note: input.note ?? null
      }
    });
  },
  /** Full moderation history of a story, newest first. */
  listForStory(storyId) {
    return prisma.moderationAction.findMany({
      where: { storyId },
      orderBy: { createdAt: "desc" },
      include: {
        moderator: {
          select: { id: true, profile: { select: { username: true, displayName: true } } }
        }
      }
    });
  },
  /** Recent moderation activity for the dashboard. */
  async listRecent(limit) {
    return prisma.moderationAction.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        story: {
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            author: { select: { profile: { select: { username: true, displayName: true } } } }
          }
        },
        moderator: {
          select: { id: true, profile: { select: { username: true, displayName: true } } }
        }
      }
    });
  },
  countSince(since) {
    return prisma.moderationAction.count({ where: { createdAt: { gte: since } } });
  }
};

// src/repositories/report.repository.ts
var reportRepository = {
  async create(data) {
    return prisma.storyReport.create({ data });
  },
  async hasOpenReport(target, reporterId) {
    return prisma.storyReport.findFirst({
      where: {
        reporterId,
        status: "OPEN",
        ...target.commentId ? { commentId: target.commentId } : {},
        ...target.storyId ? { storyId: target.storyId } : {}
      },
      select: { id: true }
    }).then(Boolean);
  },
  async countOpen() {
    return prisma.storyReport.count({ where: { status: "OPEN" } });
  },
  async list(query) {
    const where = {
      ...query.status ? { status: query.status } : {},
      ...query.storyId ? { storyId: query.storyId } : {}
    };
    const [total, items] = await Promise.all([
      prisma.storyReport.count({ where }),
      prisma.storyReport.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: {
          id: true,
          reason: true,
          description: true,
          status: true,
          createdAt: true,
          reviewedAt: true,
          reporter: {
            select: {
              id: true,
              profile: { select: { username: true, displayName: true } }
            }
          },
          reviewer: {
            select: {
              id: true,
              profile: { select: { username: true } }
            }
          },
          story: {
            select: {
              id: true,
              title: true,
              slug: true,
              status: true,
              isHidden: true
            }
          }
        }
      })
    ]);
    return { total, items };
  },
  review(id, reviewerId, status) {
    return prisma.storyReport.update({
      where: { id },
      data: { status, reviewedBy: reviewerId, reviewedAt: /* @__PURE__ */ new Date() }
    });
  }
};

// src/repositories/story.repository.ts
var storyListSelect = {
  id: true,
  title: true,
  slug: true,
  subtitle: true,
  excerpt: true,
  coverMediaId: true,
  status: true,
  visibility: true,
  featured: true,
  submittedAt: true,
  approvedAt: true,
  rejectionReason: true,
  publishedAt: true,
  scheduledFor: true,
  readingTimeMinutes: true,
  wordCount: true,
  viewCount: true,
  likeCount: true,
  bookmarkCount: true,
  commentCount: true,
  isHidden: true,
  createdAt: true,
  updatedAt: true,
  cover: { select: { url: true } },
  author: {
    select: {
      id: true,
      profile: { select: { username: true, displayName: true, avatarMediaId: true } }
    }
  },
  category: {
    select: { id: true, name: true, slug: true, description: true, icon: true }
  },
  subcategory: {
    select: { id: true, name: true, slug: true, description: true, icon: true }
  },
  categories: { select: { id: true, name: true, slug: true } },
  tags: { select: { id: true, name: true, slug: true } }
};
var storyRepository = {
  slugExists(slug) {
    return prisma.story.findUnique({ where: { slug }, select: { id: true } }).then(Boolean);
  },
  async create(data) {
    const { categoryIds, tagIds, categoryId, subcategoryId, ...rest } = data;
    const primaryCategoryIds = Array.from(
      new Set(categoryId ? [categoryId, ...categoryIds] : categoryIds)
    );
    return prisma.story.create({
      data: {
        ...rest,
        createdBy: data.authorId,
        categoryId: categoryId ?? null,
        subcategoryId: subcategoryId ?? null,
        categories: primaryCategoryIds.length ? { connect: primaryCategoryIds.map((id) => ({ id })) } : void 0,
        tags: tagIds.length ? { connect: tagIds.map((id) => ({ id })) } : void 0
      },
      select: storyListSelect
    });
  },
  async update(id, data) {
    const { categoryIds, tagIds, categoryId, subcategoryId, ...rest } = data;
    const hasCategoryChange = categoryIds !== void 0 || categoryId !== void 0;
    const categoriesAction = categoryIds !== void 0 ? { set: [], connect: categoryIds.map((cid) => ({ id: cid })) } : categoryId !== void 0 ? { set: [], connect: categoryId ? [{ id: categoryId }] : [] } : void 0;
    return prisma.story.update({
      where: { id },
      data: {
        ...rest,
        updatedBy: data.updatedBy,
        ...categoryId !== void 0 ? { categoryId: categoryId ?? null } : {},
        ...subcategoryId !== void 0 ? { subcategoryId: subcategoryId ?? null } : {},
        ...hasCategoryChange ? { categories: categoriesAction } : {},
        ...tagIds ? { tags: { set: [], connect: tagIds.map((tid) => ({ id: tid })) } } : {}
      },
      select: storyListSelect
    });
  },
  softDelete(id) {
    return prisma.story.update({
      where: { id },
      data: { deletedAt: /* @__PURE__ */ new Date() }
    });
  },
  /**
   * Finds a story by UUID or slug. Public visibility rules are applied by the
   * service layer; this returns the row regardless of status/hidden state.
   */
  findByIdentifier(identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.story.findFirst({
      where: {
        ...isUuid ? { id: identifier } : { slug: identifier },
        deletedAt: null
      },
      select: {
        ...storyListSelect,
        content: true,
        author: {
          select: {
            id: true,
            profile: {
              select: {
                username: true,
                displayName: true,
                avatarMediaId: true,
                bio: true
              }
            },
            _count: { select: { followers: true } }
          }
        }
      }
    });
  },
  /** Stories by ids (used to rehydrate Meilisearch hits in ranking order). */
  findByIds(ids) {
    return prisma.story.findMany({
      where: { id: { in: ids }, deletedAt: null },
      select: storyListSelect
    });
  },
  /** Public list of published stories with filters + sort. */
  async listPublished(query) {
    const sortOrder = query.sortOrder ?? "desc";
    const orderBy = query.sortBy === "title" ? { title: sortOrder } : query.sortBy === "oldest" ? { publishedAt: "asc" } : query.sortBy === "popular" ? { likeCount: sortOrder } : { publishedAt: sortOrder };
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      ...query.category ? { categories: { some: { slug: query.category } } } : {},
      ...query.subcategory ? { subcategory: { slug: query.subcategory } } : {},
      ...query.tag ? { tags: { some: { slug: query.tag } } } : {},
      ...query.author ? { author: { profile: { username: query.author } } } : {},
      ...query.search ? {
        OR: [
          { title: { contains: query.search } },
          { excerpt: { contains: query.search } },
          { plainTextContent: { contains: query.search } }
        ]
      } : {}
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Author's own stories (drafts + published). */
  async listMine(userId, query) {
    const statuses = query.status ? Array.isArray(query.status) ? query.status : [query.status] : void 0;
    const where = {
      authorId: userId,
      deletedAt: null,
      ...statuses ? { status: { in: statuses } } : {}
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Stories authored by a user, visible publicly. */
  async listByUser(username, page, limit) {
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      author: { profile: { username } }
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Stories authored by a user id or username, visible publicly. */
  async listByUserIdentifier(identifier, page, limit) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      author: isUuid ? { id: identifier } : { profile: { username: identifier } }
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Published stories in a category (public). */
  async listByCategory(categoryId, page, limit) {
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      categories: { some: { id: categoryId } }
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Published stories in a subcategory (public). */
  async listBySubcategory(subcategoryId, page, limit) {
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      subcategoryId
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Published stories with a tag (public). */
  async listByTag(tagId, page, limit) {
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      tags: { some: { id: tagId } }
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Trend-ranked published stories (views weighted above recency). */
  async listTrending(limit) {
    return prisma.story.findMany({
      where: { deletedAt: null, status: "PUBLISHED", isHidden: false, visibility: "PUBLIC" },
      orderBy: [{ viewCount: "desc" }, { likeCount: "desc" }, { publishedAt: "desc" }],
      take: limit,
      select: storyListSelect
    });
  },
  /** Curated "featured" published stories. */
  async listFeatured(limit) {
    return prisma.story.findMany({
      where: { deletedAt: null, status: "PUBLISHED", isHidden: false, visibility: "PUBLIC", featured: true },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: storyListSelect
    });
  },
  /**
   * Recommendations: stories sharing a category or tag with a seed story
   * (when `excludeId` is given) ranked by popularity; otherwise globally
   * popular published stories.
   */
  async listRecommended(limit, excludeId, seedCategoryIds, seedTagIds) {
    const hasSeed = seedCategoryIds !== void 0 && seedCategoryIds.length > 0 && seedTagIds !== void 0 && seedTagIds.length > 0;
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      ...excludeId ? { id: { not: excludeId } } : {},
      ...hasSeed ? {
        OR: [
          { categories: { some: { id: { in: seedCategoryIds } } } },
          { tags: { some: { id: { in: seedTagIds } } } }
        ]
      } : {}
    };
    return prisma.story.findMany({
      where,
      orderBy: [{ likeCount: "desc" }, { viewCount: "desc" }, { publishedAt: "desc" }],
      take: limit,
      select: storyListSelect
    });
  },
  /** Newest published stories. */
  async listLatest(page, limit) {
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC"
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Feed: published stories from the accounts the current user follows. */
  async listFeed(followingIds, page, limit) {
    const where = {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      authorId: { in: followingIds }
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Admin view: every non-deleted story with optional filters. */
  async listAllAdmin(query) {
    const where = {
      deletedAt: null,
      ...query.status ? { status: query.status } : {},
      ...query.featured !== void 0 ? { featured: query.featured } : {},
      ...query.search ? {
        OR: [
          { title: { contains: query.search } },
          { author: { profile: { username: { contains: query.search } } } }
        ]
      } : {}
    };
    const [total, items] = await Promise.all([
      prisma.story.count({ where }),
      prisma.story.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: storyListSelect
      })
    ]);
    return { total, items };
  },
  /** Direct status change used by publish/unpublish flows. */
  updateStatus(id, status, publishedAt) {
    return prisma.story.update({
      where: { id },
      data: { status, publishedAt },
      select: storyListSelect
    });
  },
  incrementViewCount(id) {
    return prisma.story.update({ where: { id }, data: { viewCount: { increment: 1 } } });
  },
  incrementCommentCount(id) {
    return prisma.story.update({ where: { id }, data: { commentCount: { increment: 1 } } });
  },
  decrementCommentCount(id) {
    return prisma.story.update({ where: { id }, data: { commentCount: { decrement: 1 } } });
  },
  // --- likes / bookmarks ----------------------------------------------
  isLikedBy(storyId, userId) {
    return prisma.storyLike.findUnique({ where: { storyId_userId: { storyId, userId } } }).then(Boolean);
  },
  isBookmarkedBy(storyId, userId) {
    return prisma.bookmark.findUnique({ where: { storyId_userId: { storyId, userId } } }).then(Boolean);
  },
  /** Toggles a like atomically with its denormalised counter. */
  async toggleLike(storyId, userId) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.storyLike.findUnique({
        where: { storyId_userId: { storyId, userId } }
      });
      if (existing) {
        await tx.storyLike.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { likeCount: { decrement: 1 } } });
        return { liked: false };
      }
      await tx.storyLike.create({ data: { storyId, userId } });
      await tx.story.update({ where: { id: storyId }, data: { likeCount: { increment: 1 } } });
      return { liked: true };
    });
  },
  /** Idempotent "like this story". Returns the post-state. */
  async addLike(storyId, userId) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.storyLike.findUnique({
        where: { storyId_userId: { storyId, userId } }
      });
      if (!existing) {
        await tx.storyLike.create({ data: { storyId, userId } });
        await tx.story.update({ where: { id: storyId }, data: { likeCount: { increment: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { likeCount: true } });
      return { liked: true, likeCount: story?.likeCount ?? 0 };
    });
  },
  /** Idempotent "remove my like". Returns the post-state. */
  async removeLike(storyId, userId) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.storyLike.findUnique({
        where: { storyId_userId: { storyId, userId } }
      });
      if (existing) {
        await tx.storyLike.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { likeCount: { decrement: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { likeCount: true } });
      return { liked: false, likeCount: story?.likeCount ?? 0 };
    });
  },
  /** Paginated list of users who liked a story. */
  async listLikes(storyId, page, limit) {
    const where = { storyId };
    const [total, items] = await Promise.all([
      prisma.storyLike.count({ where }),
      prisma.storyLike.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          createdAt: true,
          user: {
            select: {
              id: true,
              profile: { select: { username: true, displayName: true, avatarMediaId: true } }
            }
          }
        }
      })
    ]);
    return {
      total,
      items: items.map((l) => ({ ...l.user, likedAt: l.createdAt }))
    };
  },
  async toggleBookmark(storyId, userId) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.bookmark.findUnique({
        where: { storyId_userId: { storyId, userId } }
      });
      if (existing) {
        await tx.bookmark.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { decrement: 1 } } });
        return { bookmarked: false };
      }
      await tx.bookmark.create({ data: { storyId, userId } });
      await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { increment: 1 } } });
      return { bookmarked: true };
    });
  },
  /** Idempotent "bookmark this story". Returns the bookmark row + post-state. */
  async addBookmark(storyId, userId) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.bookmark.findUnique({
        where: { storyId_userId: { storyId, userId } }
      });
      let bookmark = existing;
      if (!existing) {
        bookmark = await tx.bookmark.create({ data: { storyId, userId } });
        await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { increment: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { bookmarkCount: true } });
      return { bookmarked: true, bookmark, bookmarkCount: story?.bookmarkCount ?? 0 };
    });
  },
  /** Idempotent "remove my bookmark". Returns the post-state. */
  async removeBookmark(storyId, userId) {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.bookmark.findUnique({
        where: { storyId_userId: { storyId, userId } }
      });
      if (existing) {
        await tx.bookmark.delete({ where: { id: existing.id } });
        await tx.story.update({ where: { id: storyId }, data: { bookmarkCount: { decrement: 1 } } });
      }
      const story = await tx.story.findUnique({ where: { id: storyId }, select: { bookmarkCount: true } });
      return { bookmarked: false, bookmarkCount: story?.bookmarkCount ?? 0 };
    });
  },
  async listBookmarked(userId, page, limit) {
    const where = {
      userId,
      story: { deletedAt: null }
    };
    const [total, items] = await Promise.all([
      prisma.bookmark.count({ where }),
      prisma.bookmark.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: { story: { select: storyListSelect } }
      })
    ]);
    return {
      total,
      items: items.map((b) => b.story)
    };
  },
  // --- reading history --------------------------------------------------
  async recordRead(userId, storyId, progressPercent = 0) {
    return prisma.readingHistory.upsert({
      where: { userId_storyId: { userId, storyId } },
      update: {
        progressPercent,
        lastReadAt: /* @__PURE__ */ new Date(),
        readCount: { increment: 1 }
      },
      create: { userId, storyId, progressPercent }
    });
  },
  /** Published stories within a time window, newest first (for digest emails). */
  listDigestStories(since, limit) {
    return prisma.story.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        isHidden: false,
        visibility: "PUBLIC",
        publishedAt: { gte: since }
      },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: {
        title: true,
        slug: true,
        excerpt: true,
        viewCount: true,
        likeCount: true,
        publishedAt: true,
        cover: { select: { url: true } },
        category: { select: { name: true } },
        author: {
          select: {
            profile: { select: { username: true, displayName: true } }
          }
        }
      }
    });
  },
  // --- search indexing helper -------------------------------------------
  /** Data needed to (re)index a story in Meilisearch. */
  async getIndexable(id) {
    return prisma.story.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        subtitle: true,
        excerpt: true,
        plainTextContent: true,
        status: true,
        isHidden: true,
        publishedAt: true,
        author: {
          select: {
            profile: { select: { username: true, displayName: true } }
          }
        },
        categories: { select: { slug: true } },
        tags: { select: { slug: true } },
        subcategory: { select: { slug: true } }
      }
    });
  }
};

// src/repositories/user.repository.ts
var publicSelect = {
  id: true,
  email: true,
  isEmailVerified: true,
  isActive: true,
  lastLoginAt: true,
  failedLoginAttempts: true,
  lockedUntil: true,
  createdAt: true,
  updatedAt: true
};
var credentialsSelect = {
  ...publicSelect,
  passwordHash: true,
  deletedAt: true
};
var userItemSelect = {
  id: true,
  email: true,
  isEmailVerified: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
  userRoles: { select: { role: { select: { name: true } } } }
};
var userRepository = {
  /** Finds a user by email including the password hash (auth only). */
  findByEmailWithCredentials(email) {
    return prisma.user.findUnique({
      where: { email },
      select: credentialsSelect
    });
  },
  findCredentialsById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: { ...credentialsSelect, id: true, email: true }
    });
  },
  findById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        ...publicSelect,
        profile: {
          select: {
            username: true,
            displayName: true,
            avatarMediaId: true,
            bio: true,
            avatarMedia: { select: { url: true, format: true } }
          }
        },
        userRoles: { select: { role: { select: { name: true } } } }
      }
    });
  },
  /** Resolves a user by UUID or username (public shape). */
  findByIdentifier(identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.user.findFirst({
      where: isUuid ? { id: identifier } : { profile: { username: identifier } },
      select: {
        id: true,
        isActive: true,
        profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
        userRoles: { select: { role: { select: { name: true } } } }
      }
    });
  },
  /** Authors (users holding the AUTHOR role) with public data + published-story counts. */
  async listAuthors(page, limit) {
    const roleFilter = { userRoles: { some: { role: { name: "AUTHOR" } } } };
    const where = { deletedAt: null, isActive: true, ...roleFilter };
    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
          _count: {
            select: {
              authoredStories: { where: { deletedAt: null, status: "PUBLISHED", isHidden: false } }
            }
          }
        }
      })
    ]);
    return { total, items };
  },
  /** Keyword search across author usernames and display names. */
  async searchAuthors(q, page, limit) {
    const where = {
      deletedAt: null,
      isActive: true,
      userRoles: { some: { role: { name: "AUTHOR" } } },
      OR: [
        { profile: { username: { contains: q } } },
        { profile: { displayName: { contains: q } } }
      ]
    };
    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
          _count: {
            select: {
              authoredStories: { where: { deletedAt: null, status: "PUBLISHED", isHidden: false } }
            }
          }
        }
      })
    ]);
    return { total, items };
  },
  findProfileByUsername(username) {
    return prisma.profile.findUnique({
      where: { username },
      select: { id: true, userId: true }
    });
  },
  /**
   * Creates a user with its profile and role assignments atomically.
   * Fails the whole transaction if any role name does not exist.
   *
   * Timeouts are generous because TiDB serverless can take several seconds
   * per statement while an idle cluster wakes up.
   */
  async createUserWithProfile(input) {
    return prisma.$transaction(
      async (tx) => {
        const roles = await tx.role.findMany({
          where: { name: { in: input.roleNames } },
          select: { id: true }
        });
        if (roles.length !== input.roleNames.length) {
          throw new Error("One or more roles do not exist");
        }
        const user = await tx.user.create({
          data: { email: input.email, passwordHash: input.passwordHash },
          select: { id: true }
        });
        await tx.profile.create({
          data: { userId: user.id, username: input.username, displayName: input.displayName }
        });
        await tx.userRole.createMany({
          data: roles.map((r) => ({ userId: user.id, roleId: r.id }))
        });
        return tx.user.findUniqueOrThrow({
          where: { id: user.id },
          select: {
            ...publicSelect,
            profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
            userRoles: { select: { role: { select: { name: true } } } }
          }
        });
      },
      { maxWait: 3e4, timeout: 9e4 }
    );
  },
  updateLastLogin(id) {
    return prisma.user.update({
      where: { id },
      data: { lastLoginAt: /* @__PURE__ */ new Date(), failedLoginAttempts: 0 }
    });
  },
  setFailedLoginAttempts(id, count) {
    return prisma.user.update({ where: { id }, data: { failedLoginAttempts: count } });
  },
  setLockedUntil(id, date) {
    return prisma.user.update({ where: { id }, data: { lockedUntil: date } });
  },
  updatePassword(id, passwordHash) {
    return prisma.user.update({ where: { id }, data: { passwordHash } });
  },
  setEmailVerified(id) {
    return prisma.user.update({ where: { id }, data: { isEmailVerified: true } });
  },
  softDelete(id) {
    return prisma.user.update({ where: { id }, data: { deletedAt: /* @__PURE__ */ new Date() } });
  },
  /** Self-service deletion — the user hides their own account (sessions revoked separately). */
  selfDelete(id) {
    return prisma.user.update({ where: { id }, data: { deletedAt: /* @__PURE__ */ new Date() } });
  },
  // --- Module 2: profile + public + admin ----------------------------------
  /** Updates the authenticated user's own profile (username, bio, etc.). */
  updateProfile(userId, input) {
    const { username, displayName, bio, websiteUrl, location, avatarMediaId } = input;
    return prisma.profile.update({
      where: { userId },
      data: {
        ...username !== void 0 ? { username } : {},
        ...displayName !== void 0 ? { displayName } : {},
        ...bio !== void 0 ? { bio } : {},
        ...websiteUrl !== void 0 ? { websiteUrl } : {},
        ...location !== void 0 ? { location } : {},
        ...avatarMediaId === void 0 ? {} : avatarMediaId === null ? { avatarMedia: { disconnect: true } } : { avatarMedia: { connect: { id: avatarMediaId } } }
      },
      select: { userId: true }
    });
  },
  /**
   * Looks up a public profile by user id (UUID) or username. Only returns
   * active, non-deleted accounts — deleted or deactivated users vanish.
   */
  findPublicByIdentity(identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    const where = isUuid ? { userId: identifier } : { username: identifier };
    return prisma.profile.findFirst({
      where: {
        ...where,
        deletedAt: null,
        user: { deletedAt: null, isActive: true }
      },
      select: {
        id: true,
        userId: true,
        username: true,
        displayName: true,
        bio: true,
        websiteUrl: true,
        location: true,
        avatarMediaId: true,
        createdAt: true,
        avatarMedia: { select: { url: true, format: true } },
        user: { select: { userRoles: { select: { role: { select: { name: true } } } } } }
      }
    });
  },
  /** Paginated, filterable admin user list (search + role + sort). */
  async listUsers(input) {
    const where = {
      deletedAt: null,
      ...input.search ? {
        OR: [
          { email: { contains: input.search } },
          { profile: { username: { contains: input.search } } },
          { profile: { displayName: { contains: input.search } } }
        ]
      } : {},
      ...input.role ? { userRoles: { some: { role: { name: input.role } } } } : {}
    };
    const orderBy = input.sortBy === "lastLoginAt" ? { lastLoginAt: input.sortOrder } : input.sortBy === "email" ? { email: input.sortOrder } : { createdAt: input.sortOrder };
    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip: (input.page - 1) * input.limit,
        take: input.limit,
        orderBy,
        select: userItemSelect
      })
    ]);
    return { total, items };
  },
  /** Full admin view of a single user (used to return the result of an update). */
  findByIdForAdmin(id) {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: userItemSelect
    });
  },
  /** Returns the current role names of a user (e.g. for the last-admin guard). */
  async getRoleNames(userId) {
    const rows = await prisma.userRole.findMany({
      where: { userId },
      select: { role: { select: { name: true } } }
    });
    return rows.map((r) => r.role.name);
  },
  /** True when every given role name exists in the roles table. */
  async roleNamesExist(names) {
    const found = await prisma.role.findMany({
      where: { name: { in: names } },
      select: { name: true }
    });
    return found.length === names.length;
  },
  /** Count of other active, non-deleted ADMIN users (excludes `userId`). */
  countActiveAdminsExcluding(userId) {
    return prisma.user.count({
      where: {
        id: { not: userId },
        deletedAt: null,
        isActive: true,
        userRoles: { some: { role: { name: "ADMIN" } } }
      }
    });
  },
  /** Active staff (ADMIN or MODERATOR) used for moderation notifications. */
  listStaff() {
    return prisma.user.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        userRoles: { some: { role: { name: { in: ["ADMIN", "MODERATOR"] } } } }
      },
      select: {
        id: true,
        email: true,
        profile: { select: { username: true, displayName: true } }
      }
    });
  },
  /** Replaces the user's full role set inside one transaction. */
  async setRoles(userId, roleNames) {
    return prisma.$transaction(
      async (tx) => {
        const roles = await tx.role.findMany({
          where: { name: { in: roleNames } },
          select: { id: true }
        });
        if (roles.length !== roleNames.length) {
          throw new Error("One or more roles do not exist");
        }
        await tx.userRole.deleteMany({ where: { userId } });
        await tx.userRole.createMany({
          data: roles.map((r) => ({ userId, roleId: r.id }))
        });
      },
      { maxWait: 3e4, timeout: 9e4 }
    );
  },
  /** Admin edits to account status (activation / email verification). */
  updateById(id, data) {
    return prisma.user.update({ where: { id }, data, select: userItemSelect });
  },
  /**
   * Changes the account email and immediately invalidates verification so the
   * user must re-verify the new address before it can be used for logins/email.
   */
  updateEmail(id, email) {
    return prisma.user.update({
      where: { id },
      data: { email, isEmailVerified: false },
      select: { id: true, email: true, isEmailVerified: true }
    });
  }
};

// src/utils/pagination.ts
function paginationMeta(page, limit, total) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  };
}

// src/repositories/catalog.repository.ts
var catalogRepository = {
  /** All top-level categories with their subcategories and story counts. */
  listCategories() {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        _count: { select: { storiesByCategory: true } },
        subcategories: {
          orderBy: { name: "asc" },
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            icon: true,
            _count: { select: { stories: true } }
          }
        }
      }
    });
  },
  listTags(limit = 50) {
    return prisma.tag.findMany({
      orderBy: { name: "asc" },
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { stories: true } }
      }
    });
  },
  /** Returns existing category ids for the given ids (missing ones dropped). */
  async filterExistingCategories(ids) {
    if (ids.length === 0) return [];
    const rows = await prisma.category.findMany({
      where: { id: { in: ids } },
      select: { id: true }
    });
    return rows.map((r) => r.id);
  },
  async filterExistingTags(ids) {
    if (ids.length === 0) return [];
    const rows = await prisma.tag.findMany({
      where: { id: { in: ids } },
      select: { id: true }
    });
    return rows.map((r) => r.id);
  },
  categorySlugExists(slug) {
    return prisma.category.findUnique({ where: { slug }, select: { id: true } }).then(Boolean);
  },
  tagSlugExists(slug) {
    return prisma.tag.findUnique({ where: { slug }, select: { id: true } }).then(Boolean);
  },
  // --- categories (admin CRUD) ------------------------------------------
  findCategoryByIdentifier(identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.category.findFirst({
      where: isUuid ? { id: identifier } : { slug: identifier },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { storiesByCategory: true } },
        subcategories: {
          orderBy: { name: "asc" },
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            icon: true,
            _count: { select: { stories: true } }
          }
        }
      }
    });
  },
  createCategory(data) {
    return prisma.category.create({ data });
  },
  updateCategory(id, data) {
    return prisma.category.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        updatedAt: true,
        _count: { select: { storiesByCategory: true } }
      }
    });
  },
  removeCategory(id) {
    return prisma.category.delete({ where: { id } });
  },
  // --- subcategories (admin CRUD) ---------------------------------------
  /** Finds a subcategory by its slug scoped to a parent category slug. */
  findSubcategoryByParentAndSlug(categorySlug, subcategorySlug) {
    return prisma.subcategory.findFirst({
      where: { slug: subcategorySlug, category: { slug: categorySlug } },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        categoryId: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { stories: true } }
      }
    });
  },
  /** Finds a subcategory by UUID id or its (globally unique) slug. */
  findSubcategoryByIdentifier(identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.subcategory.findFirst({
      where: isUuid ? { id: identifier } : { slug: identifier },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        categoryId: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { stories: true } }
      }
    });
  },
  findCategoryById(id) {
    return prisma.category.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true }
    });
  },
  findSubcategoryById(id) {
    return prisma.subcategory.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true, categoryId: true }
    });
  },
  subcategorySlugExists(categoryId, slug) {
    return prisma.subcategory.findFirst({ where: { categoryId, slug }, select: { id: true } }).then(Boolean);
  },
  createSubcategory(data) {
    return prisma.subcategory.create({ data });
  },
  updateSubcategory(id, data) {
    return prisma.subcategory.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        categoryId: true,
        updatedAt: true,
        _count: { select: { stories: true } }
      }
    });
  },
  removeSubcategory(id) {
    return prisma.subcategory.delete({ where: { id } });
  },
  // --- tags (admin CRUD) ------------------------------------------------
  findTagByIdentifier(identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.tag.findFirst({
      where: isUuid ? { id: identifier } : { slug: identifier },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { stories: true } }
      }
    });
  },
  createTag(data) {
    return prisma.tag.create({ data });
  },
  updateTag(id, data) {
    return prisma.tag.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        slug: true,
        updatedAt: true,
        _count: { select: { stories: true } }
      }
    });
  },
  removeTag(id) {
    return prisma.tag.delete({ where: { id } });
  },
  searchTags(query, limit = 20) {
    return prisma.tag.findMany({
      where: { name: { contains: query } },
      orderBy: { name: "asc" },
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { stories: true } }
      }
    });
  }
};

// src/utils/slug.ts
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 240) || "story";
}

// src/services/catalog.service.ts
function toCategorySummary(c) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    icon: c.icon,
    parentId: null,
    storyCount: c._count.storiesByCategory,
    subcategories: c.subcategories.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      description: s.description,
      icon: s.icon,
      parentId: c.id,
      storyCount: s._count.stories
    }))
  };
}
function toSubcategorySummary(s) {
  return {
    id: s.id,
    name: s.name,
    slug: s.slug,
    description: s.description,
    icon: s.icon,
    parentId: s.parentId ?? null,
    storyCount: s._count?.stories ?? 0
  };
}
function isUniqueViolation(err) {
  return typeof err === "object" && err !== null && err.code === "P2002";
}
var catalogService = {
  // --- public browsing ----------------------------------------------------
  async listCategories() {
    const items = await catalogRepository.listCategories();
    return items.map(toCategorySummary);
  },
  async listTags(limit = 50) {
    const items = await catalogRepository.listTags(limit);
    return items.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      storyCount: t._count.stories
    }));
  },
  /** Published stories in a category, by slug or id. */
  async categoryStories(identifier, page, limit) {
    const category = await catalogRepository.findCategoryByIdentifier(identifier);
    if (!category) {
      throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listByCategory(category.id, page, limit);
    return {
      category: toCategorySummary(category),
      items,
      pagination: paginationMeta(page, limit, total)
    };
  },
  /** Published stories in a subcategory, scoped by its parent category slug. */
  async subcategoryStories(categorySlug, subcategorySlug, page, limit) {
    const subcategory = await catalogRepository.findSubcategoryByParentAndSlug(categorySlug, subcategorySlug);
    if (!subcategory) {
      throw new AppError("Subcategory not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listBySubcategory(subcategory.id, page, limit);
    return {
      category: toSubcategorySummary(subcategory),
      parent: { id: subcategory.category.id, name: subcategory.category.name, slug: subcategory.category.slug },
      items,
      pagination: paginationMeta(page, limit, total)
    };
  },
  /** Published stories with a tag, by slug or id. */
  async tagStories(identifier, page, limit) {
    const tag = await catalogRepository.findTagByIdentifier(identifier);
    if (!tag) {
      throw new AppError("Tag not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listByTag(tag.id, page, limit);
    return { tag, items, pagination: paginationMeta(page, limit, total) };
  },
  async searchTags(query, limit = 20) {
    const items = await catalogRepository.searchTags(query, limit);
    return items.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      storyCount: t._count.stories
    }));
  },
  // --- admin CRUD ---------------------------------------------------------
  /** Creates a top-level category, or a subcategory when `parentId` is set. */
  async createCategory(input) {
    const slug = input.slug ? slugify(input.slug) : slugify(input.name);
    if (!slug) {
      throw new AppError("A valid slug could not be derived from the name", HTTP_STATUS.BAD_REQUEST);
    }
    if (input.parentId) {
      const parent = await catalogRepository.findCategoryByIdentifier(input.parentId);
      if (!parent) {
        throw new AppError("Parent category not found", HTTP_STATUS.NOT_FOUND);
      }
      if (await catalogRepository.subcategorySlugExists(parent.id, slug)) {
        throw new AppError("Subcategory slug already exists in this category", HTTP_STATUS.CONFLICT);
      }
      try {
        return await catalogRepository.createSubcategory({
          categoryId: parent.id,
          name: input.name,
          slug,
          description: input.description,
          icon: input.icon
        });
      } catch (err) {
        if (isUniqueViolation(err)) {
          throw new AppError("A subcategory with this name already exists", HTTP_STATUS.CONFLICT);
        }
        throw err;
      }
    }
    if (await catalogRepository.categorySlugExists(slug)) {
      throw new AppError("Category slug already exists", HTTP_STATUS.CONFLICT);
    }
    try {
      return await catalogRepository.createCategory({
        name: input.name,
        slug,
        description: input.description,
        icon: input.icon
      });
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new AppError("A category with this name already exists", HTTP_STATUS.CONFLICT);
      }
      throw err;
    }
  },
  /** Updates a category or subcategory (admin). Moving a category into a
   *  subcategory converts it when it has no stories or children of its own. */
  async updateCategory(identifier, input) {
    const subcategory = await catalogRepository.findSubcategoryByIdentifier(identifier);
    const category = subcategory ? null : await catalogRepository.findCategoryByIdentifier(identifier);
    if (!subcategory && !category) {
      throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
    }
    if (subcategory) {
      const data2 = {};
      if (input.name !== void 0) data2.name = input.name;
      if (input.slug !== void 0) data2.slug = slugify(input.slug);
      if (input.description !== void 0) data2.description = input.description;
      if (input.icon !== void 0) data2.icon = input.icon;
      if (input.parentId) {
        const parent = await catalogRepository.findCategoryByIdentifier(input.parentId);
        if (!parent) {
          throw new AppError("Parent category not found", HTTP_STATUS.NOT_FOUND);
        }
        data2.categoryId = parent.id;
      }
      const parentId = data2.categoryId ?? subcategory.categoryId;
      if (data2.slug && data2.slug !== subcategory.slug && await catalogRepository.subcategorySlugExists(parentId, data2.slug)) {
        throw new AppError("Subcategory slug already exists in this category", HTTP_STATUS.CONFLICT);
      }
      try {
        return await catalogRepository.updateSubcategory(subcategory.id, data2);
      } catch (err) {
        if (isUniqueViolation(err)) {
          throw new AppError("A subcategory with this name already exists", HTTP_STATUS.CONFLICT);
        }
        throw err;
      }
    }
    if (input.parentId) {
      if (!category) {
        throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
      }
      if (category._count.storiesByCategory > 0) {
        throw new AppError("Category has stories and cannot be converted to a subcategory", HTTP_STATUS.CONFLICT);
      }
      if (category.subcategories.length > 0) {
        throw new AppError("Category has subcategories and cannot be converted", HTTP_STATUS.CONFLICT);
      }
      const parent = await catalogRepository.findCategoryByIdentifier(input.parentId);
      if (!parent) {
        throw new AppError("Parent category not found", HTTP_STATUS.NOT_FOUND);
      }
      const slug = input.slug ? slugify(input.slug) : category.slug;
      if (await catalogRepository.subcategorySlugExists(parent.id, slug)) {
        throw new AppError("Subcategory slug already exists in this category", HTTP_STATUS.CONFLICT);
      }
      try {
        await catalogRepository.removeCategory(category.id);
        return await catalogRepository.createSubcategory({
          id: category.id,
          categoryId: parent.id,
          name: input.name ?? category.name,
          slug,
          description: input.description ?? category.description,
          icon: input.icon ?? category.icon
        });
      } catch (err) {
        if (isUniqueViolation(err)) {
          throw new AppError("A subcategory with this name already exists", HTTP_STATUS.CONFLICT);
        }
        throw err;
      }
    }
    if (!category) {
      throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
    }
    const data = {};
    if (input.name !== void 0) data.name = input.name;
    if (input.slug !== void 0) data.slug = slugify(input.slug);
    if (input.description !== void 0) data.description = input.description;
    if (input.icon !== void 0) data.icon = input.icon;
    if (data.slug && data.slug !== category.slug && await catalogRepository.categorySlugExists(data.slug)) {
      throw new AppError("Category slug already exists", HTTP_STATUS.CONFLICT);
    }
    try {
      return await catalogRepository.updateCategory(category.id, data);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new AppError("A category with this name already exists", HTTP_STATUS.CONFLICT);
      }
      throw err;
    }
  },
  /** Deletes a category or subcategory (admin). In use → 409. */
  async removeCategory(identifier) {
    const subcategory = await catalogRepository.findSubcategoryByIdentifier(identifier);
    const category = subcategory ? null : await catalogRepository.findCategoryByIdentifier(identifier);
    if (!subcategory && !category) {
      throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
    }
    try {
      if (subcategory) {
        await catalogRepository.removeSubcategory(subcategory.id);
      } else if (category) {
        await catalogRepository.removeCategory(category.id);
      }
    } catch {
      throw new AppError("Category is in use and cannot be deleted", HTTP_STATUS.CONFLICT);
    }
  },
  async createTag(input) {
    const slug = input.slug ? slugify(input.slug) : slugify(input.name);
    if (!slug) {
      throw new AppError("A valid slug could not be derived from the name", HTTP_STATUS.BAD_REQUEST);
    }
    if (await catalogRepository.tagSlugExists(slug)) {
      throw new AppError("Tag slug already exists", HTTP_STATUS.CONFLICT);
    }
    return catalogRepository.createTag({ name: input.name, slug });
  },
  async updateTag(identifier, input) {
    const tag = await catalogRepository.findTagByIdentifier(identifier);
    if (!tag) {
      throw new AppError("Tag not found", HTTP_STATUS.NOT_FOUND);
    }
    const data = {};
    if (input.name !== void 0) data.name = input.name;
    if (input.slug !== void 0) data.slug = slugify(input.slug);
    return catalogRepository.updateTag(tag.id, data);
  },
  async removeTag(identifier) {
    const tag = await catalogRepository.findTagByIdentifier(identifier);
    if (!tag) {
      throw new AppError("Tag not found", HTTP_STATUS.NOT_FOUND);
    }
    try {
      await catalogRepository.removeTag(tag.id);
    } catch {
      throw new AppError("Tag is in use and cannot be deleted", HTTP_STATUS.CONFLICT);
    }
  }
};

// src/repositories/cms.repository.ts
var CMS_SETTING_KEYS = {
  NAVIGATION: "cms.navigation",
  SETTINGS: "cms.settings",
  HOMEPAGE: "cms.homepage"
};
var cmsRepository = {
  listPages(onlyPublished = false) {
    return prisma.cmsPage.findMany({
      where: onlyPublished ? { published: true } : {},
      orderBy: { slug: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        published: true,
        updatedAt: true
      }
    });
  },
  findBySlug(slug, onlyPublished = false) {
    return prisma.cmsPage.findFirst({
      where: { slug, ...onlyPublished ? { published: true } : {} },
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        published: true,
        updatedAt: true
      }
    });
  },
  updatePage(slug, data, updatedBy) {
    return prisma.cmsPage.update({
      where: { slug },
      data: { ...data, updatedBy },
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        published: true,
        updatedAt: true
      }
    });
  },
  /** Returns the parsed JSON value of a CMS setting (or null). */
  async getSetting(key) {
    const row = await prisma.systemSetting.findUnique({ where: { key } });
    if (!row) return null;
    try {
      return JSON.parse(row.value);
    } catch {
      return null;
    }
  },
  /** Stores a JSON value under a CMS setting key. */
  async setSetting(key, value, updatedBy) {
    await prisma.systemSetting.upsert({
      where: { key },
      update: { value: JSON.stringify(value), updatedBy },
      create: { key, value: JSON.stringify(value), updatedBy }
    });
  }
};

// src/services/cms.service.ts
var cmsService = {
  async listPages() {
    return cmsRepository.listPages();
  },
  async getPage(slug) {
    const page = await cmsRepository.findBySlug(slug);
    if (!page) {
      throw new AppError("Page not found", HTTP_STATUS.NOT_FOUND);
    }
    return page;
  },
  /** Public pages only (published). */
  async getPublishedPage(slug) {
    const page = await cmsRepository.findBySlug(slug, true);
    if (!page) {
      throw new AppError("Page not found", HTTP_STATUS.NOT_FOUND);
    }
    return page;
  },
  /** Published pages only (public listing). */
  async listPublishedPages() {
    return cmsRepository.listPages(true);
  },
  /** Navigation config (public). */
  async getNavigation() {
    return cmsRepository.getSetting(CMS_SETTING_KEYS.NAVIGATION);
  },
  /** Homepage layout config (public). */
  async getHomepage() {
    return cmsRepository.getSetting(CMS_SETTING_KEYS.HOMEPAGE);
  },
  async updatePage(slug, input, updatedBy) {
    const existing = await cmsRepository.findBySlug(slug);
    if (!existing) {
      throw new AppError("Page not found", HTTP_STATUS.NOT_FOUND);
    }
    return cmsRepository.updatePage(slug, input, updatedBy);
  },
  /** Returns the navigation, site settings and homepage layout. */
  async getSettings() {
    const [navigation, settings, homepage] = await Promise.all([
      cmsRepository.getSetting(CMS_SETTING_KEYS.NAVIGATION),
      cmsRepository.getSetting(CMS_SETTING_KEYS.SETTINGS),
      cmsRepository.getSetting(CMS_SETTING_KEYS.HOMEPAGE)
    ]);
    return { navigation, settings, homepage };
  },
  async setSetting(key, value, updatedBy) {
    const allowed = Object.values(CMS_SETTING_KEYS);
    if (!allowed.includes(key)) {
      throw new AppError("Unknown CMS setting key", HTTP_STATUS.BAD_REQUEST);
    }
    await cmsRepository.setSetting(key, value, updatedBy);
    return { key, value };
  }
};

// src/repositories/digest.repository.ts
var digestRepository = {
  create(input) {
    return prisma.digestLog.create({
      data: {
        type: input.type,
        periodStart: input.periodStart,
        periodEnd: input.periodEnd,
        recipientCount: input.recipientCount,
        emailCount: input.emailCount,
        status: input.status,
        error: input.error ?? null
      }
    });
  },
  /** Recent digest runs, newest first. */
  async listRecent(limit) {
    return prisma.digestLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit
    });
  },
  countSince(since) {
    return prisma.digestLog.count({ where: { createdAt: { gte: since } } });
  }
};

// src/repositories/email-preference.repository.ts
var emailPreferenceRepository = {
  get(userId) {
    return prisma.emailPreference.findUnique({ where: { userId } });
  },
  upsert(userId, data) {
    return prisma.emailPreference.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data }
    });
  },
  /**
   * Users opted in to receive a given discovery/digest email type. Only active,
   * non-deleted accounts with verified email addresses are considered.
   */
  listOptedIn(field, limit) {
    const where = {
      deletedAt: null,
      isActive: true,
      isEmailVerified: true,
      emailPreference: { [field]: true }
    };
    return prisma.user.findMany({
      where,
      ...limit ? { take: limit } : {},
      select: {
        id: true,
        email: true,
        profile: { select: { username: true, displayName: true } }
      }
    });
  }
};

// src/emails/digestEmails.ts
var FRONTEND_URL = env.FRONTEND_URL.replace(/\/$/, "");
function storyItem(story) {
  const url = `${FRONTEND_URL}/stories/${encodeURIComponent(story.slug)}`;
  return `
    <li style="margin:0 0 18px;padding:16px;border:1px solid #e2e8f0;border-radius:8px;list-style:none;">
      <a href="${url}" style="text-decoration:none;color:inherit;">
        <h3 style="margin:0 0 6px;font-size:16px;color:#0f172a;">${story.title}</h3>
      </a>
      ${story.excerpt ? `<p style="margin:0 0 8px;color:#475569;font-size:14px;">${story.excerpt}</p>` : ""}
      <p style="margin:0;color:#94a3b8;font-size:12px;">
        ${story.authorName}${story.categoryName ? ` \xB7 ${story.categoryName}` : ""} \xB7 ${story.viewCount} views \xB7 ${story.likeCount} likes
      </p>
    </li>`;
}
function buildDigestEmail(options2) {
  return {
    to: options2.to,
    subject: options2.subject,
    text: `${options2.intro}

${options2.stories.map((s) => `${s.title} \u2014 ${FRONTEND_URL}/stories/${s.slug}`).join("\n")}

${options2.buttonUrl}`,
    html: `
      <h2>${options2.heading}</h2>
      <p>${options2.intro}</p>
      <ul style="margin:16px 0 0;padding:0;">
        ${options2.stories.map(storyItem).join("")}
      </ul>
      <p style="margin:24px 0 0;">
        <a href="${options2.buttonUrl}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">${options2.buttonLabel}</a>
      </p>
    `
  };
}
function buildTrendingDigestEmail(to, stories) {
  return buildDigestEmail({
    to,
    heading: "Today on Voices of Africa",
    intro: "Here are the stories readers are talking about right now.",
    stories: stories.slice(0, 8),
    buttonLabel: "Browse all stories",
    buttonUrl: `${FRONTEND_URL}/stories`,
    subject: "Today's trending stories"
  });
}
function buildLatestDigestEmail(to, stories) {
  return buildDigestEmail({
    to,
    heading: "Fresh stories this week",
    intro: "The newest stories from our community this week.",
    stories: stories.slice(0, 10),
    buttonLabel: "Read more",
    buttonUrl: `${FRONTEND_URL}/stories`,
    subject: "New stories on Voices of Africa"
  });
}

// src/repositories/email-log.repository.ts
var emailLogRepository = {
  create(input) {
    return prisma.emailLog.create({
      data: {
        recipientId: input.recipientId ?? null,
        email: input.email,
        subject: input.subject,
        type: input.type,
        status: input.status ?? "QUEUED",
        error: input.error ?? null,
        sentAt: input.sentAt ?? null
      }
    });
  },
  async markSent(id) {
    return prisma.emailLog.update({
      where: { id },
      data: { status: "SENT", sentAt: /* @__PURE__ */ new Date() }
    });
  },
  async markFailed(id, error) {
    return prisma.emailLog.update({
      where: { id },
      data: { status: "FAILED", error: error.slice(0, 1e3) }
    });
  },
  async list(query) {
    const where = {
      ...query.type ? { type: query.type } : {},
      ...query.status ? { status: query.status } : {}
    };
    const [total, items] = await Promise.all([
      prisma.emailLog.count({ where }),
      prisma.emailLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: {
          id: true,
          email: true,
          subject: true,
          type: true,
          status: true,
          error: true,
          sentAt: true,
          createdAt: true
        }
      })
    ]);
    return { total, items };
  }
};

// src/emails/authEmails.ts
var FRONTEND_URL2 = env.FRONTEND_URL.replace(/\/$/, "");
var EXPIRES_MINUTES = env.EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES;
var brandColor = "#c2410c";
var mutedColor = "#6b7280";
function buildVerificationEmail(to, token) {
  const url = `${FRONTEND_URL2}/verify-email?token=${encodeURIComponent(token)}`;
  return {
    to,
    subject: "Verify your email address",
    url,
    text: [
      "Welcome to Voices of Africa!",
      "",
      "Your email verification code is:",
      token,
      "",
      `This code expires in ${EXPIRES_MINUTES} minutes.`,
      "Do not share this code with anyone.",
      "",
      `Or click this link to verify: ${url}`,
      "",
      "If you did not create this account, you can safely ignore this email."
    ].join("\n"),
    html: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
              <tr>
                <td style="background:${brandColor};padding:24px 32px;">
                  <h1 style="margin:0;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;">Voices of Africa</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:15px;line-height:1.6;">
                  <p style="margin:0 0 16px;">Welcome! Please verify your email address to activate your account.</p>
                  <p style="margin:0 0 16px;">Your verification code is:</p>
                  <p style="margin:0 0 16px;text-align:center;">
                    <code style="display:inline-block;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:8px;padding:12px 20px;font-family:Consolas,Menlo,monospace;font-size:18px;letter-spacing:2px;color:#111827;">${token}</code>
                  </p>
                  <p style="margin:0 0 16px;">This code expires in <strong>${EXPIRES_MINUTES} minutes</strong>.</p>
                  <p style="margin:0 0 24px;">Or use this link to verify your email:</p>
                  <p style="margin:0 0 24px;text-align:center;">
                    <a href="${url}" style="background:${brandColor};color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">Verify email</a>
                  </p>
                  <p style="margin:0 0 16px;color:${mutedColor};font-size:13px;">Do not share this code with anyone. Voices of Africa will never ask for it.</p>
                  <p style="margin:0;color:${mutedColor};font-size:13px;">If you did not create this account, you can safely ignore this email.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `
  };
}
function buildResetPasswordEmail(to, token) {
  const url = `${FRONTEND_URL2}/reset-password?token=${encodeURIComponent(token)}`;
  return {
    to,
    subject: "Reset your password",
    url,
    text: [
      "We received a request to reset your Voices of Africa password.",
      "",
      `Click this link to choose a new password: ${url}`,
      "",
      "This link expires in 60 minutes.",
      "If you did not request this, you can safely ignore this email."
    ].join("\n"),
    html: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
              <tr>
                <td style="background:${brandColor};padding:24px 32px;">
                  <h1 style="margin:0;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;">Voices of Africa</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:15px;line-height:1.6;">
                  <p style="margin:0 0 16px;">We received a request to reset your password. This link expires in <strong>60 minutes</strong>.</p>
                  <p style="margin:0 0 24px;text-align:center;">
                    <a href="${url}" style="background:${brandColor};color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">Reset password</a>
                  </p>
                  <p style="margin:0 0 16px;color:${mutedColor};font-size:13px;">If you did not request this, you can safely ignore this email.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `
  };
}

// src/emails/mailer.ts
var import_nodemailer = __toESM(require("nodemailer"));
var sentEmails = [];
function isValidEmailAddress(address) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
}
function senderAddress(from) {
  const match = /^[^<]*<([^<>]+)>$/.exec(from.trim());
  return match ? match[1] : from.trim();
}
function isPlaceholderDomain(from) {
  return /@(?:[a-z0-9-]+\.)*(example|localhost|invalid|test)(\.|$)/i.test(from);
}
function validateEmailConfiguration() {
  if (isTest) return;
  if (!env.SMTP_HOST) {
    logger.warn(
      "SMTP_HOST is not configured \u2014 emails are captured as no-ops and will NOT be delivered. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM before going live."
    );
    return;
  }
  const issues = [];
  if (!env.SMTP_USER || !env.SMTP_PASS) {
    issues.push("SMTP_USER and SMTP_PASS are required when SMTP_HOST is set");
  }
  if (!isValidEmailAddress(senderAddress(env.SMTP_FROM))) {
    issues.push(`SMTP_FROM "${env.SMTP_FROM}" is not a valid sender address`);
  } else if (isPlaceholderDomain(env.SMTP_FROM)) {
    issues.push(
      `SMTP_FROM "${env.SMTP_FROM}" uses a placeholder domain that cannot deliver mail \u2014 use a sender on a domain verified with your email provider`
    );
  }
  for (const issue of issues) {
    logger.error(`Email configuration error: ${issue}`);
  }
  if (issues.length > 0) {
    logger.warn("Verification/password-reset emails will fail until the email configuration is corrected.");
    return;
  }
  void transporter.verify().then(
    (ok) => logger.info(ok ? "SMTP connection and credentials verified" : "SMTP verification returned false"),
    (err) => logger.error("SMTP connection verification failed \u2014 check SMTP_HOST/port/credentials/sender", {
      error: err instanceof Error ? err.message : err
    })
  );
}
function createTransporter() {
  if (env.SMTP_HOST && !isTest) {
    return import_nodemailer.default.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : void 0
    });
  }
  return import_nodemailer.default.createTransport({ jsonTransport: true });
}
var transporter = createTransporter();
function describeSendError(err) {
  if (err instanceof Error) {
    const candidate = err;
    return {
      error: err.message,
      ...candidate.responseCode ? { smtpResponseCode: candidate.responseCode } : {},
      ...candidate.code ? { errorCode: candidate.code } : {}
    };
  }
  return { error: String(err) };
}
async function sendEmail(message2) {
  if (!isTest && env.SMTP_HOST && !isValidEmailAddress(senderAddress(env.SMTP_FROM))) {
    throw new Error(
      "Email not sent: SMTP_FROM is not a valid sender address (must be on a domain verified with your email provider)"
    );
  }
  const payload = {
    from: env.SMTP_FROM,
    to: message2.to,
    subject: message2.subject,
    html: message2.html,
    text: message2.text,
    url: message2.url
  };
  if (isTest || !env.SMTP_HOST) {
    const info = await transporter.sendMail(payload);
    const raw3 = info.message ? JSON.parse(info.message) : {};
    sentEmails.push({ ...message2, from: env.SMTP_FROM, raw: raw3, sentAt: /* @__PURE__ */ new Date() });
    logger.info(
      `[DEV] Email captured (no-op) -> ${message2.to} | ${message2.subject}`
    );
    return;
  }
  try {
    await transporter.sendMail(payload);
    logger.info(`Email sent -> ${message2.to} | ${message2.subject}`);
  } catch (err) {
    logger.error(`Email send failed -> ${message2.to} | ${message2.subject}`, describeSendError(err));
    throw err;
  }
}

// src/services/email.service.ts
var emailService = {
  /**
   * Sends the email-verification email and records it in the EmailLog.
   * Returns whether the provider accepted the message (never throws).
   */
  async sendVerificationEmail(to, token, recipientId) {
    const msg = buildVerificationEmail(to, token);
    return this.sendAndLog({
      to,
      recipientId,
      subject: msg.subject,
      type: "VERIFICATION",
      html: msg.html,
      text: msg.text,
      url: msg.url
    });
  },
  /**
   * Sends the password-reset email and records it in the EmailLog.
   * Returns whether the provider accepted the message (never throws).
   */
  async sendPasswordResetEmail(to, token, recipientId) {
    const msg = buildResetPasswordEmail(to, token);
    return this.sendAndLog({
      to,
      recipientId,
      subject: msg.subject,
      type: "PASSWORD_RESET",
      html: msg.html,
      text: msg.text,
      url: msg.url
    });
  },
  /**
   * Sends a message and records it in the append-only EmailLog.
   * A send failure still returns normally — the log records FAILED — so
   * transactional callers (e.g. moderation) are never aborted by the mailer.
   */
  async sendAndLog(input) {
    let logId;
    try {
      const log = await emailLogRepository.create({
        recipientId: input.recipientId,
        email: input.to,
        subject: input.subject,
        type: input.type,
        status: "QUEUED"
      });
      logId = log.id;
      await sendEmail({
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        url: input.url
      });
      await emailLogRepository.markSent(log.id);
      return true;
    } catch (err) {
      logger.error("Email send failed", {
        to: input.to,
        type: input.type,
        error: err instanceof Error ? err.message : err
      });
      if (logId) {
        await emailLogRepository.markFailed(logId, err instanceof Error ? err.message : String(err)).catch(() => void 0);
      }
      return false;
    }
  }
};

// src/services/trending.service.ts
var WEIGHTS = {
  view: 1,
  like: 3,
  comment: 4,
  bookmark: 2
};
var HALF_LIFE_HOURS = 48;
var CANDIDATE_WINDOW_DAYS = 30;
var CANDIDATE_LIMIT = 200;
var TRENDING_TTL_SECONDS = 5 * 60;
var VERSION_KEY = cache.key("trending", "version");
async function getTrendingVersion() {
  const raw3 = await cache.get(VERSION_KEY);
  const n = raw3 ? Number.parseInt(raw3, 10) : 0;
  return Number.isFinite(n) ? n : 0;
}
function scoreStory(engagement) {
  const raw3 = engagement.viewCount * WEIGHTS.view + engagement.likeCount * WEIGHTS.like + engagement.commentCount * WEIGHTS.comment + engagement.bookmarkCount * WEIGHTS.bookmark;
  const publishedAt = engagement.publishedAt ?? /* @__PURE__ */ new Date();
  const ageHours = Math.max(0, (Date.now() - publishedAt.getTime()) / 36e5);
  const decay = Math.pow(0.5, ageHours / HALF_LIFE_HOURS);
  return raw3 * decay;
}
async function computeTrending(limit) {
  const version = await getTrendingVersion();
  const cacheKey = cache.key("trending", "v", version, limit);
  const cached = await cache.get(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {
      logger.debug("Ignoring corrupt trending cache entry");
    }
  }
  const since = /* @__PURE__ */ new Date();
  since.setDate(since.getDate() - CANDIDATE_WINDOW_DAYS);
  const rows = await prisma.story.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      isHidden: false,
      visibility: "PUBLIC",
      publishedAt: { gte: since }
    },
    orderBy: { publishedAt: "desc" },
    take: CANDIDATE_LIMIT,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverMediaId: true,
      viewCount: true,
      likeCount: true,
      commentCount: true,
      bookmarkCount: true,
      publishedAt: true,
      cover: { select: { url: true } },
      author: {
        select: {
          id: true,
          profile: { select: { username: true, displayName: true, avatarMediaId: true } }
        }
      },
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } }
    }
  });
  const ranked = rows.map((row) => ({
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    coverMediaId: row.coverMediaId,
    cover: row.cover,
    viewCount: row.viewCount,
    likeCount: row.likeCount,
    commentCount: row.commentCount,
    bookmarkCount: row.bookmarkCount,
    publishedAt: row.publishedAt,
    author: row.author,
    category: row.category,
    subcategory: row.subcategory,
    score: scoreStory(row)
  })).sort((a, b) => b.score - a.score).slice(0, limit);
  await cache.set(cacheKey, JSON.stringify(ranked), TRENDING_TTL_SECONDS);
  return ranked;
}

// src/services/digest.service.ts
function toDigestStory(rows) {
  return rows.map((s) => ({
    title: s.title,
    slug: s.slug,
    excerpt: s.excerpt,
    coverUrl: s.cover?.url,
    authorName: s.author.profile?.displayName ?? s.author.profile?.username ?? "Anonymous",
    categoryName: s.category?.name,
    viewCount: s.viewCount,
    likeCount: s.likeCount
  }));
}
async function runDigest(type, field, stories, buildEmail) {
  const periodStart = type === "DAILY" ? startOfDay(/* @__PURE__ */ new Date()) : startOfWeek(/* @__PURE__ */ new Date());
  const periodEnd = /* @__PURE__ */ new Date();
  if (stories.length === 0) {
    const log2 = await digestRepository.create({
      type,
      periodStart,
      periodEnd,
      recipientCount: 0,
      emailCount: 0,
      status: "SUCCESS",
      error: "No stories in digest window"
    });
    return { type, recipientCount: 0, emailCount: 0, status: log2.status };
  }
  const recipients = await emailPreferenceRepository.listOptedIn(field);
  if (recipients.length === 0) {
    await digestRepository.create({
      type,
      periodStart,
      periodEnd,
      recipientCount: 0,
      emailCount: 0,
      status: "SUCCESS",
      error: "No opted-in recipients"
    });
    return { type, recipientCount: 0, emailCount: 0, status: "SUCCESS" };
  }
  let sent = 0;
  let failed = 0;
  for (const recipient of recipients) {
    const email = buildEmail(recipient.email, stories);
    const ok = await emailService.sendAndLog({
      to: recipient.email,
      recipientId: recipient.id,
      subject: email.subject,
      type: type === "DAILY" ? "DAILY_DIGEST" : "WEEKLY_DIGEST",
      html: email.html,
      text: email.text
    });
    if (ok) sent += 1;
    else failed += 1;
  }
  const status = failed === 0 ? "SUCCESS" : sent === 0 ? "FAILED" : "PARTIAL";
  const log = await digestRepository.create({
    type,
    periodStart,
    periodEnd,
    recipientCount: recipients.length,
    emailCount: sent,
    status,
    error: failed > 0 ? `${failed} email(s) failed` : null
  });
  logger.info(`Digest "${type}" delivered`, {
    recipients: recipients.length,
    sent,
    failed,
    logId: log.id
  });
  return { type, recipientCount: recipients.length, emailCount: sent, status };
}
function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}
function startOfWeek(date) {
  const d = startOfDay(date);
  d.setDate(d.getDate() - 7);
  return d;
}
var digestService = {
  /** Daily email: today's top trending stories. */
  async runDailyTrending() {
    const trending = await computeTrending(8);
    const stories = trending.map((s) => ({
      title: s.title,
      slug: s.slug,
      excerpt: s.excerpt,
      coverUrl: s.cover?.url,
      authorName: s.author.profile?.displayName ?? s.author.profile?.username ?? "Anonymous",
      categoryName: s.category?.name,
      viewCount: s.viewCount,
      likeCount: s.likeCount
    }));
    return runDigest("DAILY", "dailyTrending", stories, buildTrendingDigestEmail);
  },
  /** Weekly email: the latest published stories from the past week. */
  async runWeeklyDigest() {
    const since = startOfWeek(/* @__PURE__ */ new Date());
    const rows = await storyRepository.listDigestStories(since, 10);
    return runDigest("WEEKLY", "weeklyDigest", toDigestStory(rows), buildLatestDigestEmail);
  },
  /** Runs every digest type (used by the CLI/admin trigger and cron jobs). */
  async runAll() {
    const [daily, weekly] = await Promise.allSettled([
      this.runDailyTrending(),
      this.runWeeklyDigest()
    ]);
    return {
      daily: daily.status === "fulfilled" ? daily.value : { status: "FAILED", error: String(daily.reason) },
      weekly: weekly.status === "fulfilled" ? weekly.value : { status: "FAILED", error: String(weekly.reason) }
    };
  },
  async listRecentDigestLogs(limit) {
    return digestRepository.listRecent(limit);
  }
};

// src/repositories/comment.repository.ts
var commentSelect = {
  id: true,
  storyId: true,
  parentId: true,
  content: true,
  editedAt: true,
  isHidden: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      profile: { select: { username: true, displayName: true, avatarMediaId: true } }
    }
  },
  _count: { select: { replies: true, likes: true } }
};
var commentRepository = {
  create(data) {
    return prisma.comment.create({
      data,
      select: commentSelect
    });
  },
  /** Finds a comment by id (regardless of soft-delete state). */
  findById(id) {
    return prisma.comment.findUnique({
      where: { id },
      select: { ...commentSelect, story: { select: { authorId: true } } }
    });
  },
  /** Top-level comments on a story (replies are fetched separately). */
  async listByStory(storyId, page, limit) {
    const where = { storyId, parentId: null };
    const [total, items] = await Promise.all([
      prisma.comment.count({ where }),
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: commentSelect
      })
    ]);
    return { total, items };
  },
  /** Replies to a comment (one level deep). */
  async listReplies(commentId, page, limit) {
    const where = { parentId: commentId };
    const [total, items] = await Promise.all([
      prisma.comment.count({ where }),
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        select: commentSelect
      })
    ]);
    return { total, items };
  },
  /** Edits the comment body and stamps `editedAt`. */
  updateContent(id, content) {
    return prisma.comment.update({
      where: { id },
      data: { content, editedAt: /* @__PURE__ */ new Date() },
      select: commentSelect
    });
  },
  /** Soft-deletes a comment. */
  softDelete(id) {
    return prisma.comment.update({
      where: { id },
      data: { deletedAt: /* @__PURE__ */ new Date(), content: "[deleted]" },
      select: commentSelect
    });
  },
  isLikedBy(commentId, userId) {
    return prisma.commentLike.findUnique({ where: { commentId_userId: { commentId, userId } } }).then(Boolean);
  },
  /** Idempotent like (returns the post-state). */
  async addLike(commentId, userId) {
    await prisma.commentLike.upsert({
      where: { commentId_userId: { commentId, userId } },
      update: {},
      create: { commentId, userId }
    });
    const count = await prisma.commentLike.count({ where: { commentId } });
    return { liked: true, likeCount: count };
  },
  /** Idempotent unlike (returns the post-state). */
  async removeLike(commentId, userId) {
    await prisma.commentLike.deleteMany({ where: { commentId, userId } });
    const count = await prisma.commentLike.count({ where: { commentId } });
    return { liked: false, likeCount: count };
  }
};

// src/services/audit.service.ts
var auditService = {
  async log(entry) {
    try {
      await prisma.auditLog.create({
        data: {
          userId: entry.userId,
          action: entry.action,
          resourceType: entry.resourceType,
          resourceId: entry.resourceId,
          metadata: entry.metadata ?? null,
          ipAddress: entry.ipAddress
        }
      });
    } catch (err) {
      logger.error("Failed to write audit log", {
        error: err instanceof Error ? err.message : err,
        action: entry.action
      });
    }
  }
};

// src/services/report.service.ts
var reportService = {
  async create(input) {
    const story = await storyRepository.findByIdentifier(input.storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (await reportRepository.hasOpenReport({ storyId: story.id }, input.reporterId)) {
      throw new AppError(
        "You have already reported this story; it is under review",
        HTTP_STATUS.CONFLICT
      );
    }
    const report = await reportRepository.create({
      reporterId: input.reporterId,
      storyId: story.id,
      reason: input.reason,
      description: input.description
    });
    await auditService.log({
      userId: input.reporterId,
      action: "story.reported",
      resourceType: "Story",
      resourceId: story.id,
      metadata: { reportId: report.id, reason: input.reason }
    });
    return { id: report.id, storyId: story.id };
  },
  /** Reports a comment (kept in the same table, scoped by `commentId`). */
  async createCommentReport(input) {
    const comment = await commentRepository.findById(input.commentId);
    if (!comment) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    if (await reportRepository.hasOpenReport({ commentId: comment.id }, input.reporterId)) {
      throw new AppError(
        "You have already reported this comment; it is under review",
        HTTP_STATUS.CONFLICT
      );
    }
    const report = await reportRepository.create({
      reporterId: input.reporterId,
      storyId: comment.storyId,
      commentId: comment.id,
      reason: input.reason,
      description: input.description
    });
    await auditService.log({
      userId: input.reporterId,
      action: "comment.reported",
      resourceType: "Comment",
      resourceId: comment.id,
      metadata: { reportId: report.id, reason: input.reason }
    });
    return { id: report.id, commentId: comment.id };
  },
  /**
   * Generic report entry point: reports either a story or a comment.
   * Used by the top-level POST /reports endpoint.
   */
  async createGeneric(input) {
    if (input.commentId) {
      return this.createCommentReport({
        commentId: input.commentId,
        reporterId: input.reporterId,
        reason: input.reason,
        description: input.description
      });
    }
    if (!input.storyId) {
      throw new AppError("A report target is required", HTTP_STATUS.BAD_REQUEST);
    }
    return this.create({
      storyId: input.storyId,
      reporterId: input.reporterId,
      reason: input.reason,
      description: input.description
    });
  },
  async list(query) {
    const { total, items } = await reportRepository.list({
      page: query.page,
      limit: query.limit,
      status: query.status,
      storyId: query.storyId
    });
    return {
      items,
      pagination: paginationMeta(query.page, query.limit, total)
    };
  },
  async review(input) {
    const status = input.status.toUpperCase();
    if (!["OPEN", "REVIEWED", "DISMISSED"].includes(status)) {
      throw new AppError("Invalid report status", HTTP_STATUS.BAD_REQUEST);
    }
    await reportRepository.review(input.reportId, input.reviewerId, status);
    await auditService.log({
      userId: input.reviewerId,
      action: "story.report_reviewed",
      resourceType: "StoryReport",
      resourceId: input.reportId,
      metadata: { status }
    });
    return { id: input.reportId, status };
  }
};

// src/events/index.ts
var import_events = require("events");
var appEvents = new import_events.EventEmitter();
appEvents.setMaxListeners(50);
var AUTH_EVENTS = {
  REGISTERED: "auth.registered",
  LOGIN_SUCCESS: "auth.login_success",
  LOGIN_FAILED: "auth.login_failed",
  LOGOUT: "auth.logout",
  REFRESHED: "auth.refreshed",
  EMAIL_VERIFIED: "auth.email_verified",
  PASSWORD_RESET_REQUESTED: "auth.password_reset_requested",
  PASSWORD_RESET: "auth.password_reset",
  PASSWORD_CHANGED: "auth.password_changed"
};
var USER_EVENTS = {
  PROFILE_UPDATED: "user.profile_updated",
  ROLES_CHANGED: "user.roles_changed",
  STATUS_CHANGED: "user.status_changed",
  DELETED: "user.deleted",
  FOLLOWED: "user.followed"
};
var STORY_EVENTS = {
  CREATED: "story.created",
  UPDATED: "story.updated",
  PUBLISHED: "story.published",
  SCHEDULED: "story.scheduled",
  DELETED: "story.deleted",
  SUBMITTED: "story.submitted",
  MODERATED: "story.moderated",
  REPORTED: "story.reported",
  CHAPTER_ADDED: "story.chapter_added",
  CHAPTER_UPDATED: "story.chapter_updated",
  CHAPTER_PUBLISHED: "story.chapter_published",
  CHAPTER_DELETED: "story.chapter_deleted"
};
var COMMENT_EVENTS = {
  CREATED: "comment.created",
  UPDATED: "comment.updated",
  DELETED: "comment.deleted",
  LIKED: "comment.liked"
};
var REACTION_EVENTS = {
  LIKED: "reaction.liked",
  BOOKMARKED: "reaction.bookmarked"
};
var NOTIFICATION_EVENTS = {
  CREATED: "notification.created"
};

// src/emails/moderationEmails.ts
var FRONTEND_URL3 = env.FRONTEND_URL.replace(/\/$/, "");
var button = (href, label) => `
  <p style="margin:24px 0;">
    <a href="${href}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">${label}</a>
  </p>`;
var blockquote = (text) => `
  <blockquote style="border-left:3px solid #e2e8f0;margin:16px 0;padding:8px 16px;color:#475569;font-style:italic;white-space:pre-wrap;">${text}</blockquote>`;
function storyUrl(slug) {
  return `${FRONTEND_URL3}/stories/${encodeURIComponent(slug)}`;
}
function buildStoryPublishedEmail(to, context) {
  return {
    to,
    subject: `Your story is live: ${context.storyTitle}`,
    text: `"${context.storyTitle}" has been published and is now live on Voices of Africa.

${context.storyUrl}`,
    html: `
      <h2>Your story is live</h2>
      <p>Congratulations! Your story <strong>${context.storyTitle}</strong> has been published and is now visible to readers.</p>
      ${button(context.storyUrl, "View your story")}
    `
  };
}
function buildWriterApplicationDecisionEmail(to, context) {
  const name = context.applicantName || "There";
  const writeLink = `${FRONTEND_URL3}/dashboard`;
  if (context.approved) {
    return {
      to,
      subject: "You're now a published author on Voices of Africa",
      text: `Congratulations ${name}! Your writer application was approved and you can now publish stories.

${writeLink}${context.feedback ? `

Note: ${context.feedback}` : ""}`,
      html: `
        <h2>Welcome to the author team!</h2>
        <p>Congratulations ${name}, your writer application was <strong>approved</strong>! You can now create and publish stories on Voices of Africa.</p>
        ${context.feedback ? blockquote(context.feedback) : ""}
        ${button(writeLink, "Start writing")}
      `
    };
  }
  return {
    to,
    subject: "Update on your writer application",
    text: `Hi ${name}, we're sorry, but your writer application was not approved at this time.

${context.feedback ?? ""}

You can apply again whenever you're ready.`,
    html: `
      <h2>Update on your writer application</h2>
      <p>Hi ${name}, we're sorry, but your writer application was <strong>not approved</strong> at this time.</p>
      ${context.feedback ? `<p><strong>Reason:</strong></p>${blockquote(context.feedback)}` : ""}
      <p>You can submit a new application whenever you're ready.</p>
    `
  };
}

// src/repositories/media.repository.ts
var mediaRepository = {
  create(data) {
    return prisma.media.create({
      data: {
        ...data,
        type: data.type ?? "GENERIC"
      }
    });
  },
  findById(id) {
    return prisma.media.findUnique({
      where: { id },
      select: {
        id: true,
        uploadedBy: true,
        publicId: true,
        url: true,
        resourceType: true,
        type: true,
        format: true,
        width: true,
        height: true,
        bytes: true,
        createdAt: true
      }
    });
  },
  /** True when the media exists, is owned by the user, and is not deleted. */
  owns(id, userId) {
    return prisma.media.findFirst({
      where: { id, uploadedBy: userId, deletedAt: null },
      select: { id: true }
    }).then(Boolean);
  },
  /**
   * Soft-deletes media owned by the user (or any media when `isAdmin`).
   * Returns the removed row (so callers can clean up Cloudinary) or null.
   */
  async remove(id, userId, isAdmin) {
    const media = await prisma.media.findFirst({
      where: {
        id,
        deletedAt: null,
        ...isAdmin ? {} : { uploadedBy: userId }
      }
    });
    if (!media) return null;
    await prisma.media.update({
      where: { id },
      data: { deletedAt: /* @__PURE__ */ new Date() }
    });
    return media;
  }
};

// src/services/ai.service.ts
var import_openai = __toESM(require("openai"));
var openai = null;
if (env.OPENAI_API_KEY) {
  try {
    openai = new import_openai.default({ apiKey: env.OPENAI_API_KEY });
  } catch (err) {
    logger.warn("Failed to initialise OpenAI client", {
      error: err instanceof Error ? err.message : err
    });
  }
}
async function complete(system, user, maxTokens = 1e3) {
  if (!openai) {
    throw new AppError(
      "AI features are not configured on this server",
      HTTP_STATUS.SERVICE_UNAVAILABLE
    );
  }
  const res = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    max_tokens: maxTokens,
    temperature: 0.7,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ]
  });
  return res.choices[0]?.message?.content?.trim() ?? "";
}
var aiService = {
  get enabled() {
    return openai !== null;
  },
  /** Produces a concise, publication-ready summary of a story. */
  async generateStorySummary(plainText, maxChars = 240) {
    return complete(
      `You write concise story summaries. Return only the summary, at most ${maxChars} characters, plain text, no quotes.`,
      plainText.slice(0, 8e3)
    );
  },
  /** Proofreads text for grammar and style. Returns the corrected text. */
  async improveGrammar(text) {
    return complete(
      "You are a careful editor. Correct grammar, spelling and punctuation while preserving the author's voice. Return only the corrected text.",
      text.slice(0, 8e3)
    );
  }
};

// src/services/analytics.service.ts
var import_posthog_node = require("posthog-node");
var posthog = null;
if (env.POSTHOG_API_KEY) {
  try {
    posthog = new import_posthog_node.PostHog(env.POSTHOG_API_KEY, {
      host: env.POSTHOG_HOST,
      flushAt: 5,
      flushInterval: 1e3
    });
  } catch (err) {
    logger.warn("Failed to initialise PostHog", {
      error: err instanceof Error ? err.message : err
    });
  }
}
var analyticsService = {
  get enabled() {
    return posthog !== null;
  },
  /** Fire-and-forget event capture; never throws into request handling. */
  track(userId, event, properties) {
    if (!posthog) return;
    try {
      posthog.capture({
        distinctId: userId ?? "anonymous",
        event,
        properties
      });
    } catch (err) {
      logger.debug("PostHog capture failed", {
        error: err instanceof Error ? err.message : err
      });
    }
  },
  /** Flushes any buffered events (call during graceful shutdown). */
  async shutdown() {
    if (!posthog) return;
    try {
      await posthog.shutdown();
    } catch {
    }
  }
};

// src/services/search.service.ts
var INDEX_NAME = "stories";
var clientPromise = null;
async function getClient() {
  if (!env.MEILISEARCH_HOST) return null;
  if (!clientPromise) {
    clientPromise = import("meilisearch").then((mod) => {
      const typed = mod;
      const Client = typed.Meilisearch ?? typed.MeiliSearch ?? typed.default?.Meilisearch;
      if (!Client) throw new Error("Meilisearch client constructor not found in module exports");
      return new Client({
        host: env.MEILISEARCH_HOST,
        apiKey: env.MEILISEARCH_API_KEY || void 0
      });
    }).catch((err) => {
      logger.warn("Failed to initialise Meilisearch client", {
        error: err instanceof Error ? err.message : err
      });
      return null;
    });
  }
  return clientPromise;
}
var searchService = {
  /** Whether full-text search is configured (regardless of connectivity). */
  get enabled() {
    return Boolean(env.MEILISEARCH_HOST);
  },
  /** Creates the index and marks filterable attributes (idempotent). */
  async ensureIndex() {
    const client = await getClient();
    if (!client) return;
    try {
      const index = client.index(INDEX_NAME);
      await index.updateFilterableAttributes([
        "status",
        "authorUsername",
        "categorySlugs",
        "subcategorySlug",
        "tagSlugs"
      ]);
      await index.updateSearchableAttributes([
        "title",
        "subtitle",
        "excerpt",
        "plainTextContent",
        "authorUsername",
        "authorDisplayName"
      ]);
    } catch (err) {
      logger.warn("Meilisearch ensureIndex failed", {
        error: err instanceof Error ? err.message : err
      });
    }
  },
  async upsertStory(story) {
    const client = await getClient();
    if (!client) return;
    try {
      await client.index(INDEX_NAME).addDocuments([
        {
          ...story,
          publishedAt: story.publishedAt ? story.publishedAt.toISOString() : null
        }
      ]);
    } catch (err) {
      logger.warn("Meilisearch upsert failed", {
        storyId: story.id,
        error: err instanceof Error ? err.message : err
      });
    }
  },
  async deleteStory(id) {
    const client = await getClient();
    if (!client) return;
    try {
      await client.index(INDEX_NAME).deleteDocument(id);
    } catch (err) {
      logger.warn("Meilisearch delete failed", {
        storyId: id,
        error: err instanceof Error ? err.message : err
      });
    }
  },
  /**
   * Full-text search. Returns `null` when Meilisearch is unavailable so the
   * caller can transparently fall back to a DB query.
   */
  async searchStories(query, opts) {
    const client = await getClient();
    if (!client) return null;
    try {
      const filterParts = ["status = PUBLISHED"];
      if (opts.filters?.authorUsername) {
        filterParts.push(`authorUsername = ${JSON.stringify(opts.filters.authorUsername)}`);
      }
      if (opts.filters?.category) {
        filterParts.push(`categorySlugs = ${JSON.stringify(opts.filters.category)}`);
      }
      if (opts.filters?.subcategory) {
        filterParts.push(`subcategorySlug = ${JSON.stringify(opts.filters.subcategory)}`);
      }
      if (opts.filters?.tag) {
        filterParts.push(`tagSlugs = ${JSON.stringify(opts.filters.tag)}`);
      }
      const res = await client.index(INDEX_NAME).search(query, {
        limit: opts.limit,
        offset: (opts.page - 1) * opts.limit,
        filter: filterParts.join(" AND ")
      });
      return {
        hits: res.hits,
        total: res.estimatedTotalHits ?? res.totalHits ?? 0,
        page: opts.page,
        limit: opts.limit
      };
    } catch (err) {
      logger.warn("Meilisearch search failed, falling back to DB", {
        error: err instanceof Error ? err.message : err
      });
      return null;
    }
  }
};

// src/services/indexing.service.ts
async function syncStorySearchIndex(storyId) {
  try {
    const row = await storyRepository.getIndexable(storyId);
    if (!row) return;
    if (row.status === "PUBLISHED" && !row.isHidden) {
      await searchService.upsertStory({
        id: row.id,
        title: row.title,
        subtitle: row.subtitle,
        excerpt: row.excerpt,
        plainTextContent: row.plainTextContent,
        authorUsername: row.author.profile?.username ?? null,
        authorDisplayName: row.author.profile?.displayName ?? null,
        categorySlugs: row.categories.map((c) => c.slug),
        subcategorySlug: row.subcategory?.slug ?? null,
        tagSlugs: row.tags.map((t) => t.slug),
        publishedAt: row.publishedAt,
        status: row.status
      });
    } else {
      await searchService.deleteStory(storyId);
    }
  } catch (err) {
    logger.warn("Failed to sync search index", {
      storyId,
      error: err instanceof Error ? err.message : err
    });
  }
}

// src/services/push.service.ts
var API_URL = "https://api.onesignal.com/notifications";
var pushService = {
  get enabled() {
    return Boolean(env.ONESIGNAL_APP_ID && env.ONESIGNAL_REST_API_KEY);
  },
  async sendToUser(payload) {
    if (!this.enabled) return;
    if (payload.userIds.length === 0) return;
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${env.ONESIGNAL_REST_API_KEY}`
        },
        body: JSON.stringify({
          app_id: env.ONESIGNAL_APP_ID,
          include_aliases: { external_id: payload.userIds },
          target_channel: "push",
          headings: { en: payload.title },
          contents: { en: payload.body ?? payload.title },
          data: payload.data ?? {}
        })
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        logger.warn("OneSignal push failed", { status: res.status, body: text.slice(0, 500) });
      }
    } catch (err) {
      logger.warn("OneSignal push error", {
        error: err instanceof Error ? err.message : err
      });
    }
  }
};

// src/repositories/notification.repository.ts
var notificationRepository = {
  create(input) {
    return prisma.notification.create({ data: input });
  },
  async listForUser(userId, opts) {
    const where = { recipientId: userId };
    const [total, items] = await Promise.all([
      prisma.notification.count({ where }),
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (opts.page - 1) * opts.limit,
        take: opts.limit,
        select: {
          id: true,
          type: true,
          title: true,
          body: true,
          data: true,
          readAt: true,
          createdAt: true,
          sender: {
            select: {
              id: true,
              profile: { select: { username: true, displayName: true, avatarMediaId: true } }
            }
          }
        }
      })
    ]);
    return { total, items };
  },
  unreadCount(userId) {
    return prisma.notification.count({
      where: { recipientId: userId, readAt: null }
    });
  },
  markRead(id, userId) {
    return prisma.notification.updateMany({
      where: { id, recipientId: userId },
      data: { readAt: /* @__PURE__ */ new Date() }
    });
  },
  markAllRead(userId) {
    return prisma.notification.updateMany({
      where: { recipientId: userId, readAt: null },
      data: { readAt: /* @__PURE__ */ new Date() }
    });
  },
  getPreferences(userId) {
    return prisma.notificationPreference.findUnique({ where: { userId } });
  },
  upsertPreferences(userId, data) {
    return prisma.notificationPreference.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data }
    });
  },
  /** Hard-deletes a notification, scoped to the recipient. */
  delete(id, userId) {
    return prisma.notification.deleteMany({ where: { id, recipientId: userId } });
  }
};

// src/services/notification.service.ts
var TYPE_FLAGS = {
  COMMENT: "commentNotifs",
  LIKE: "likeNotifs",
  BOOKMARK: "likeNotifs",
  FOLLOW: "followNotifs",
  REPORT: "systemNotifs",
  SYSTEM: "systemNotifs"
};
var DEFAULT_PREFS = {
  inAppEnabled: true,
  emailEnabled: false,
  pushEnabled: false,
  commentNotifs: true,
  likeNotifs: true,
  followNotifs: true,
  systemNotifs: true
};
var notificationService = {
  /**
   * Creates an in-app notification honouring the recipient's preferences,
   * and optionally pushes it through OneSignal. Never throws into the caller.
   */
  async createNotification(input) {
    try {
      const prefs = await notificationRepository.getPreferences(input.recipientId);
      const flags = { ...DEFAULT_PREFS, ...prefs ?? {} };
      const typeFlag = TYPE_FLAGS[input.type] ?? "systemNotifs";
      if (!flags.inAppEnabled || !flags[typeFlag]) return;
      const created = await notificationRepository.create({
        recipientId: input.recipientId,
        senderId: input.senderId,
        type: input.type,
        title: input.title,
        body: input.body,
        data: input.data
      });
      appEvents.emit(NOTIFICATION_EVENTS.CREATED, {
        notificationId: created.id,
        recipientId: input.recipientId,
        type: input.type
      });
      if (flags.pushEnabled && pushService.enabled) {
        await pushService.sendToUser({
          userIds: [input.recipientId],
          title: input.title,
          body: input.body ?? void 0,
          data: input.data
        });
      }
    } catch (err) {
      logger.error("Failed to create notification", {
        error: err instanceof Error ? err.message : err
      });
    }
  },
  async listMine(userId, opts) {
    const { total, items } = await notificationRepository.listForUser(userId, opts);
    return {
      items,
      pagination: paginationMeta(opts.page, opts.limit, total)
    };
  },
  async unreadCount(userId) {
    return notificationRepository.unreadCount(userId);
  },
  async markRead(userId, notificationId) {
    const result = await notificationRepository.markRead(notificationId, userId);
    if (result.count === 0) {
      throw new AppError("Notification not found", HTTP_STATUS.NOT_FOUND);
    }
  },
  async markAllRead(userId) {
    await notificationRepository.markAllRead(userId);
  },
  async remove(userId, notificationId) {
    return notificationRepository.delete(notificationId, userId);
  },
  async getPreferences(userId) {
    const prefs = await notificationRepository.getPreferences(userId);
    return prefs ?? DEFAULT_PREFS;
  },
  async updatePreferences(userId, input) {
    return notificationRepository.upsertPreferences(userId, input);
  }
};

// src/jobs/index.ts
var handlers = /* @__PURE__ */ new Map();
function registerJob(name, handler) {
  handlers.set(name, handler);
}
registerJob("publishStory", async (data) => {
  const storyId = data.storyId;
  if (!storyId) {
    logger.warn("publishStory job missing storyId");
    return;
  }
  const story = await storyRepository.findByIdentifier(storyId);
  if (!story || story.status !== "SCHEDULED") {
    logger.warn(`publishStory job skipped (story ${storyId} is not scheduled)`);
    return;
  }
  if (story.scheduledFor && story.scheduledFor.getTime() > Date.now()) {
    logger.warn(`publishStory job ran early for story ${storyId}`);
    return;
  }
  await storyRepository.updateStatus(story.id, "PUBLISHED", /* @__PURE__ */ new Date());
  appEvents.emit(STORY_EVENTS.PUBLISHED, {
    storyId: story.id,
    authorId: story.author.id
  });
  await syncStorySearchIndex(story.id);
  await notificationService.createNotification({
    recipientId: story.author.id,
    type: "STORY_PUBLISHED",
    title: `Your story "${story.title}" is now live`,
    body: "Your story has been published and is now visible on the platform.",
    data: { storyId: story.id, slug: story.slug }
  });
  logger.info(`Scheduled story ${story.id} published`);
});
registerJob("runDigestDaily", async () => {
  const result = await digestService.runDailyTrending();
  logger.info("Daily trending digest completed", result);
});
registerJob("runDigestWeekly", async () => {
  const result = await digestService.runWeeklyDigest();
  logger.info("Weekly digest completed", result);
});
async function runJob(name, data) {
  const handler = handlers.get(name);
  if (!handler) {
    logger.warn(`No handler registered for job "${name}"`);
    return;
  }
  try {
    await handler(data);
  } catch (err) {
    logger.error(`Job "${name}" failed`, {
      error: err instanceof Error ? err.message : err,
      stack: err instanceof Error ? err.stack : void 0
    });
  }
}

// src/services/background.service.ts
var backgroundService = {
  get enabled() {
    return Boolean(env.TRIGGER_SECRET_KEY);
  },
  async enqueue(name, data, opts = {}) {
    if (this.enabled) {
      try {
        const res = await fetch(
          `${env.TRIGGER_API_URL.replace(/\/$/, "")}/jobs`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env.TRIGGER_SECRET_KEY}`
            },
            body: JSON.stringify({ name, data, runAt: opts.runAt })
          }
        );
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          logger.warn("Trigger.dev enqueue failed, running locally", {
            status: res.status,
            body: text.slice(0, 300),
            job: name
          });
        } else {
          return;
        }
      } catch (err) {
        logger.warn("Trigger.dev enqueue error, running locally", {
          error: err instanceof Error ? err.message : err,
          job: name
        });
      }
    }
    const delayMs = opts.runAt ? Math.max(0, opts.runAt.getTime() - Date.now()) : 0;
    setTimeout(() => {
      void runJob(name, data);
    }, delayMs).unref();
  }
};

// src/utils/text.ts
var import_sanitize_html = __toESM(require("sanitize-html"));
var RICH_TEXT_OPTIONS = {
  allowedTags: [
    "p",
    "br",
    "hr",
    "strong",
    "em",
    "u",
    "s",
    "sub",
    "sup",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "blockquote",
    "code",
    "pre",
    "ul",
    "ol",
    "li",
    "a",
    "img",
    "span",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td"
  ],
  allowedAttributes: {
    a: ["href", "title", "target"],
    img: ["src", "alt", "title", "width", "height"],
    th: ["align", "colspan", "rowspan"],
    td: ["align", "colspan", "rowspan"],
    "*": ["class"]
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  transformTags: {
    a: import_sanitize_html.default.simpleTransform("a", {
      rel: "noopener noreferrer nofollow",
      target: "_blank"
    })
  }
};
function sanitizeRichText(html) {
  return (0, import_sanitize_html.default)(html, RICH_TEXT_OPTIONS);
}
function stripHtml(html) {
  return (0, import_sanitize_html.default)(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}
function wordCount(html) {
  const text = stripHtml(html);
  return text ? text.split(" ").length : 0;
}
function readingTimeMinutes(html, wpm = 200) {
  return Math.max(1, Math.round(wordCount(html) / wpm));
}
function makeExcerpt(html, max = 240) {
  const text = stripHtml(html);
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}\u2026`;
}

// src/services/story.service.ts
function toListItem(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    subtitle: row.subtitle,
    excerpt: row.excerpt,
    coverMediaId: row.coverMediaId,
    cover: row.cover,
    status: row.status,
    visibility: row.visibility,
    featured: row.featured,
    submittedAt: row.submittedAt,
    approvedAt: row.approvedAt,
    rejectionReason: row.rejectionReason,
    publishedAt: row.publishedAt,
    scheduledFor: row.scheduledFor,
    readingTimeMinutes: row.readingTimeMinutes,
    wordCount: row.wordCount,
    viewCount: row.viewCount,
    likeCount: row.likeCount,
    bookmarkCount: row.bookmarkCount,
    commentCount: row.commentCount,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: {
      id: row.author.id,
      username: row.author.profile?.username ?? "",
      displayName: row.author.profile?.displayName ?? null,
      avatarMediaId: row.author.profile?.avatarMediaId ?? null
    },
    category: row.category,
    subcategory: row.subcategory,
    categories: row.categories,
    tags: row.tags
  };
}
function toDetail(row, isLiked, isBookmarked) {
  return { ...toListItem(row), content: row.content, isLiked, isBookmarked };
}
function isModerator(user) {
  return Boolean(user?.roles.some((r) => r === USER_ROLES.MODERATOR || r === USER_ROLES.ADMIN));
}
async function buildUniqueSlug(title) {
  const base = slugify(title);
  let candidate = base;
  let tries = 0;
  while (await storyRepository.slugExists(candidate) && tries < 10) {
    candidate = `${base}-${Math.random().toString(36).slice(2, 8)}`;
    tries += 1;
  }
  return candidate;
}
async function validateCategoryAndTagIds(categoryIds, tagIds) {
  if (categoryIds && categoryIds.length) {
    const existing = await catalogRepository.filterExistingCategories(categoryIds);
    if (existing.length !== categoryIds.length) {
      throw new AppError("One or more categories do not exist", HTTP_STATUS.BAD_REQUEST);
    }
  }
  if (tagIds && tagIds.length) {
    const existing = await catalogRepository.filterExistingTags(tagIds);
    if (existing.length !== tagIds.length) {
      throw new AppError("One or more tags do not exist", HTTP_STATUS.BAD_REQUEST);
    }
  }
}
async function validateCategoryAssignment(categoryId, subcategoryId) {
  let resolvedCategoryId = null;
  if (categoryId) {
    const category = await catalogRepository.findCategoryById(categoryId) ?? await catalogRepository.findCategoryByIdentifier(categoryId);
    if (!category) {
      throw new AppError("Category does not exist", HTTP_STATUS.BAD_REQUEST);
    }
    resolvedCategoryId = category.id;
  }
  let resolvedSubcategoryId = null;
  if (subcategoryId) {
    const subcategory = await catalogRepository.findSubcategoryById(subcategoryId) ?? await catalogRepository.findSubcategoryByIdentifier(subcategoryId);
    if (!subcategory) {
      throw new AppError("Subcategory does not exist", HTTP_STATUS.BAD_REQUEST);
    }
    if (resolvedCategoryId && subcategory.categoryId !== resolvedCategoryId) {
      throw new AppError("Subcategory does not belong to the selected category", HTTP_STATUS.BAD_REQUEST);
    }
    resolvedSubcategoryId = subcategory.id;
  }
  return { categoryId: resolvedCategoryId, subcategoryId: resolvedSubcategoryId };
}
async function validateCoverMedia(coverMediaId, actorId, isAdmin) {
  if (!coverMediaId) return;
  const media = await mediaRepository.findById(coverMediaId);
  if (!media) {
    throw new AppError("Cover media does not exist", HTTP_STATUS.BAD_REQUEST);
  }
  if (media.uploadedBy !== actorId && !isAdmin) {
    throw new AppError("You can only use your own media as a cover", HTTP_STATUS.FORBIDDEN);
  }
}
var storyService = {
  async createStory(input) {
    await validateCategoryAndTagIds(input.categoryIds, input.tagIds);
    const { categoryId, subcategoryId } = await validateCategoryAssignment(
      input.categoryId,
      input.subcategoryId
    );
    await validateCoverMedia(input.coverMediaId, input.authorId, false);
    const sanitizedContent = sanitizeRichText(input.content);
    const plainText = stripHtml(sanitizedContent);
    const slug = await buildUniqueSlug(input.title);
    const status = input.status ?? "DRAFT";
    const now = /* @__PURE__ */ new Date();
    const story = await storyRepository.create({
      authorId: input.authorId,
      title: input.title,
      slug,
      subtitle: input.subtitle ?? null,
      content: sanitizedContent,
      plainTextContent: plainText,
      excerpt: input.excerpt ?? makeExcerpt(sanitizedContent),
      coverMediaId: input.coverMediaId ?? null,
      status,
      visibility: input.visibility ?? "PUBLIC",
      scheduledFor: input.scheduledFor ?? null,
      publishedAt: status === "PUBLISHED" ? now : null,
      readingTimeMinutes: readingTimeMinutes(sanitizedContent),
      wordCount: wordCount(sanitizedContent),
      categoryIds: input.categoryIds ?? [],
      tagIds: input.tagIds ?? [],
      categoryId,
      subcategoryId
    });
    appEvents.emit(STORY_EVENTS.CREATED, { storyId: story.id, authorId: input.authorId });
    if (status === "PUBLISHED") {
      appEvents.emit(STORY_EVENTS.PUBLISHED, { storyId: story.id, authorId: input.authorId });
      await syncStorySearchIndex(story.id);
      await this.notifyAuthorPublished(story);
    } else if (status === "SCHEDULED") {
      appEvents.emit(STORY_EVENTS.SCHEDULED, { storyId: story.id, authorId: input.authorId });
      if (input.scheduledFor) {
        await backgroundService.enqueue("publishStory", { storyId: story.id }, { runAt: input.scheduledFor });
      }
    }
    return toListItem(story);
  },
  async updateStory(id, input, actor) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.author.id !== actor.id) {
      throw new AppError("You can only edit your own stories", HTTP_STATUS.FORBIDDEN);
    }
    await validateCategoryAndTagIds(input.categoryIds, input.tagIds);
    const { categoryId, subcategoryId } = await validateCategoryAssignment(
      input.categoryId,
      input.subcategoryId
    );
    await validateCoverMedia(input.coverMediaId, actor.id, false);
    const content = input.content !== void 0 ? sanitizeRichText(input.content) : void 0;
    const story = await storyRepository.update(existing.id, {
      ...input.title !== void 0 ? { title: input.title } : {},
      ...input.subtitle !== void 0 ? { subtitle: input.subtitle } : {},
      ...content !== void 0 ? {
        content,
        plainTextContent: stripHtml(content),
        wordCount: wordCount(content),
        readingTimeMinutes: readingTimeMinutes(content),
        excerpt: input.excerpt ?? makeExcerpt(content)
      } : {},
      ...input.excerpt !== void 0 && content === void 0 ? { excerpt: input.excerpt } : {},
      ...input.coverMediaId !== void 0 ? { coverMediaId: input.coverMediaId } : {},
      ...input.visibility !== void 0 ? { visibility: input.visibility } : {},
      ...input.categoryIds !== void 0 ? { categoryIds: input.categoryIds } : {},
      ...input.tagIds !== void 0 ? { tagIds: input.tagIds } : {},
      ...input.categoryId !== void 0 ? { categoryId } : {},
      ...input.subcategoryId !== void 0 ? { subcategoryId } : {},
      updatedBy: actor.id
    });
    appEvents.emit(STORY_EVENTS.UPDATED, { storyId: story.id, authorId: existing.author.id });
    await syncStorySearchIndex(story.id);
    return toListItem(story);
  },
  /**
   * Fetches a story by id/slug. Visibility rules:
   * - deleted stories → 404
   * - non-published stories visible only to the author (or a moderator)
   * - hidden stories visible only to the author / moderators
   * - PRIVATE stories → author only; UNLISTED → anyone with the link
   * Public reads increment the view counter and record reading history.
   */
  async getStory(id, viewer4) {
    const row = await storyRepository.findByIdentifier(id);
    if (!row) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const isAuthor = viewer4?.id === row.author.id;
    const isStaff = isModerator(viewer4);
    if (row.status !== "PUBLISHED" && !isAuthor && !isStaff) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.isHidden && !isAuthor && !isStaff) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.visibility === "PRIVATE" && !isAuthor && !isStaff) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const isLiked = viewer4 ? await storyRepository.isLikedBy(row.id, viewer4.id) : false;
    const isBookmarked = viewer4 ? await storyRepository.isBookmarkedBy(row.id, viewer4.id) : false;
    if (row.status === "PUBLISHED" && !isAuthor) {
      await storyRepository.incrementViewCount(row.id);
      if (viewer4) {
        await storyRepository.recordRead(viewer4.id, row.id, 0);
      }
      analyticsService.track(viewer4?.id, "story_viewed", { storyId: row.id, storySlug: row.slug });
    }
    return toDetail(row, isLiked, isBookmarked);
  },
  async listPublished(query) {
    if (query.search && searchService.enabled) {
      const result = await searchService.searchStories(query.search, {
        page: query.page,
        limit: query.limit,
        filters: {
          ...query.category ? { category: query.category } : {},
          ...query.subcategory ? { subcategory: query.subcategory } : {},
          ...query.tag ? { tag: query.tag } : {},
          ...query.author ? { authorUsername: query.author } : {}
        }
      });
      if (result) {
        const ids = result.hits.map((h) => h.id);
        const ordered = /* @__PURE__ */ new Map();
        ids.forEach((id, i) => ordered.set(id, i));
        const rows = await storyRepository.findByIds(ids);
        rows.sort((a, b) => (ordered.get(a.id) ?? 0) - (ordered.get(b.id) ?? 0));
        return {
          items: rows.map((r) => toListItem(r)),
          pagination: paginationMeta(query.page, query.limit, result.total)
        };
      }
    }
    const { total, items } = await storyRepository.listPublished(query);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(query.page, query.limit, total)
    };
  },
  async listMine(userId, query) {
    const { total, items } = await storyRepository.listMine(userId, query);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(query.page, query.limit, total)
    };
  },
  async listByUser(username, page, limit) {
    const { total, items } = await storyRepository.listByUser(username, page, limit);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(page, limit, total)
    };
  },
  /** Published stories by a user id or username. */
  async listByUserIdentifier(identifier, page, limit) {
    const { total, items } = await storyRepository.listByUserIdentifier(identifier, page, limit);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(page, limit, total)
    };
  },
  // --- curated lists -----------------------------------------------------
  async listTrending(limit) {
    return computeTrending(limit);
  },
  async listFeatured(limit) {
    const items = await storyRepository.listFeatured(limit);
    return items.map((r) => toListItem(r));
  },
  /**
   * Recommendations. Without a viewer this is globally popular; with a viewer
   * it prefers stories that overlap the viewer's own published categories/tags.
   */
  async listRecommended(limit, viewer4) {
    let seedCategoryIds;
    let seedTagIds;
    if (viewer4) {
      const mine = await storyRepository.listMine(viewer4.id, { page: 1, limit: 20 });
      seedCategoryIds = mine.items.flatMap((s) => s.categories.map((c) => c.id));
      seedTagIds = mine.items.flatMap((s) => s.tags.map((t) => t.id));
    }
    const items = await storyRepository.listRecommended(limit, void 0, seedCategoryIds, seedTagIds);
    return items.map((r) => toListItem(r));
  },
  /** Recommendations for a single story detail page. */
  async listRecommendedForStory(storyId, limit) {
    const seed = await storyRepository.findByIdentifier(storyId);
    const items = await storyRepository.listRecommended(
      limit,
      seed?.id,
      seed?.categories.map((c) => c.id),
      seed?.tags.map((t) => t.id)
    );
    return items.map((r) => toListItem(r));
  },
  async listLatest(page, limit) {
    const { total, items } = await storyRepository.listLatest(page, limit);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(page, limit, total)
    };
  },
  /** Returns stories by ids in the given order (used to hydrate search hits). */
  async listByIds(ids, page, limit, total) {
    const rows = await storyRepository.findByIds(ids);
    const ordered = /* @__PURE__ */ new Map();
    ids.forEach((id, i) => ordered.set(id, i));
    const items = rows.sort((a, b) => (ordered.get(a.id) ?? 0) - (ordered.get(b.id) ?? 0)).map((r) => toListItem(r));
    return { items, pagination: paginationMeta(page, limit, total) };
  },
  /** Admin: every non-deleted story (drafts included) with filters. */
  async listAllAdmin(query) {
    const { total, items } = await storyRepository.listAllAdmin(query);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(query.page, query.limit, total)
    };
  },
  /** Feed of published stories from accounts the viewer follows. */
  async listFeed(followingIds, page, limit) {
    if (followingIds.length === 0) {
      return { items: [], pagination: paginationMeta(page, limit, 0) };
    }
    const { total, items } = await storyRepository.listFeed(followingIds, page, limit);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(page, limit, total)
    };
  },
  // --- lifecycle ---------------------------------------------------------
  /** Submits a story for publication. Stories are published instantly — the
   *  writer approval workflow was removed. */
  async submitForReview(id, actor) {
    return this.publishStory(id, actor, null);
  },
  /** Notifies the author that their story went live. */
  async notifyAuthorPublished(story) {
    await notificationService.createNotification({
      recipientId: story.author.id,
      type: "STORY_PUBLISHED",
      title: `Your story "${story.title}" is now live`,
      body: "Your story has been published and is now visible on the platform.",
      data: { storyId: story.id, slug: story.slug }
    });
    try {
      const author = await prisma.user.findUnique({
        where: { id: story.author.id },
        select: { email: true }
      });
      if (!author?.email) return;
      const url = storyUrl(story.slug);
      const msg = buildStoryPublishedEmail(author.email, { storyTitle: story.title, storyUrl: url });
      await emailService.sendAndLog({
        to: author.email,
        recipientId: story.author.id,
        subject: msg.subject,
        type: "STORY_PUBLISHED",
        html: msg.html,
        text: msg.text
      });
    } catch (err) {
      logger.error("Failed to email author that their story was published", {
        storyId: story.id,
        error: err instanceof Error ? err.message : err
      });
    }
  },
  /** Publishes a story (or schedules it when `scheduledAt` is provided). */
  async publishStory(id, actor, scheduledAt) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only publish your own stories", HTTP_STATUS.FORBIDDEN);
    }
    if (existing.author.id === actor.id && !existing.coverMediaId) {
      throw new AppError("A cover image is required before publishing", HTTP_STATUS.BAD_REQUEST);
    }
    if (scheduledAt) {
      await storyRepository.update(existing.id, {
        status: "SCHEDULED",
        scheduledFor: scheduledAt,
        updatedBy: actor.id
      });
      appEvents.emit(STORY_EVENTS.SCHEDULED, { storyId: existing.id, authorId: existing.author.id });
      await backgroundService.enqueue("publishStory", { storyId: existing.id }, { runAt: scheduledAt });
      const row2 = await storyRepository.findByIdentifier(existing.id);
      return toListItem(row2);
    }
    await storyRepository.updateStatus(existing.id, "PUBLISHED", /* @__PURE__ */ new Date());
    appEvents.emit(STORY_EVENTS.PUBLISHED, { storyId: existing.id, authorId: existing.author.id });
    await syncStorySearchIndex(existing.id);
    if (existing.status !== "PUBLISHED") {
      await this.notifyAuthorPublished(existing);
    }
    const row = await storyRepository.findByIdentifier(existing.id);
    return toListItem(row);
  },
  /** Unpublishes a story (back to DRAFT). */
  async unpublishStory(id, actor) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only unpublish your own stories", HTTP_STATUS.FORBIDDEN);
    }
    await storyRepository.updateStatus(existing.id, "DRAFT", null);
    await searchService.deleteStory(existing.id);
    const row = await storyRepository.findByIdentifier(existing.id);
    return toListItem(row);
  },
  // --- reactions -------------------------------------------------------
  /** Idempotent like. */
  async likeStory(storyId, userId) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const result = await storyRepository.addLike(story.id, userId);
    appEvents.emit(REACTION_EVENTS.LIKED, {
      storyId: story.id,
      authorId: story.author.id,
      userId
    });
    return result;
  },
  /** Idempotent unlike. */
  async unlikeStory(storyId, userId) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    return storyRepository.removeLike(story.id, userId);
  },
  /** Idempotent bookmark. Returns the bookmark row id. */
  async bookmarkStory(storyId, userId) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const result = await storyRepository.addBookmark(story.id, userId);
    return {
      bookmarked: result.bookmarked,
      bookmarkCount: result.bookmarkCount,
      bookmarkId: result.bookmark?.id ?? null
    };
  },
  /** Idempotent unbookmark. */
  async unbookmarkStory(storyId, userId) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    return storyRepository.removeBookmark(story.id, userId);
  },
  /** Paginated list of users who liked a story. */
  async listStoryLikes(storyId, page, limit) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listLikes(story.id, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },
  async deleteStory(id, actor) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.author.id !== actor.id && !isModerator(actor)) {
      throw new AppError("You can only delete your own stories", HTTP_STATUS.FORBIDDEN);
    }
    await storyRepository.softDelete(id);
    await searchService.deleteStory(id);
    appEvents.emit(STORY_EVENTS.DELETED, { storyId: id, authorId: existing.author.id, actorId: actor.id });
  },
  async moderateStory(id, actorId, isHidden) {
    const existing = await storyRepository.findByIdentifier(id);
    if (!existing) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    await storyRepository.update(id, { isHidden });
    await syncStorySearchIndex(id);
    appEvents.emit(STORY_EVENTS.MODERATED, { storyId: id, authorId: existing.author.id, actorId });
  },
  // --- reactions -------------------------------------------------------
  async toggleLike(storyId, userId) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { liked } = await storyRepository.toggleLike(story.id, userId);
    const updated = await storyRepository.findByIdentifier(story.id);
    if (liked) {
      appEvents.emit(REACTION_EVENTS.LIKED, {
        storyId: story.id,
        authorId: story.author.id,
        userId
      });
    }
    return { liked, likeCount: updated?.likeCount ?? story.likeCount };
  },
  async toggleBookmark(storyId, userId) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { bookmarked } = await storyRepository.toggleBookmark(story.id, userId);
    const updated = await storyRepository.findByIdentifier(story.id);
    return { bookmarked, bookmarkCount: updated?.bookmarkCount ?? story.bookmarkCount };
  },
  async listBookmarked(userId, page, limit) {
    const { total, items } = await storyRepository.listBookmarked(userId, page, limit);
    return {
      items: items.map((r) => toListItem(r)),
      pagination: paginationMeta(page, limit, total)
    };
  },
  // --- reporting / AI ---------------------------------------------------
  reportStory(storyId, reporterId, reason, description) {
    return reportService.create({ storyId, reporterId, reason, description });
  },
  async summarizeStory(storyId, actor) {
    const row = await storyRepository.findByIdentifier(storyId);
    if (!row) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.author.id !== actor.id) {
      throw new AppError("You can only summarize your own stories", HTTP_STATUS.FORBIDDEN);
    }
    if (!aiService.enabled) {
      throw new AppError("AI features are not configured on this server", HTTP_STATUS.SERVICE_UNAVAILABLE);
    }
    const content = stripHtml(row.content ?? "");
    return aiService.generateStorySummary(content);
  },
  async improveGrammar(storyId, actor) {
    const row = await storyRepository.findByIdentifier(storyId);
    if (!row) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (row.author.id !== actor.id) {
      throw new AppError("You can only edit your own stories", HTTP_STATUS.FORBIDDEN);
    }
    if (!aiService.enabled) {
      throw new AppError("AI features are not configured on this server", HTTP_STATUS.SERVICE_UNAVAILABLE);
    }
    const content = stripHtml(row.content ?? "");
    return aiService.improveGrammar(content);
  }
};

// src/services/admin.service.ts
var adminService = {
  async listUsers(query) {
    const sortBy = query.sortBy === "lastLoginAt" || query.sortBy === "email" ? query.sortBy : "createdAt";
    const sortOrder = query.sortOrder === "asc" ? "asc" : "desc";
    const { total, items } = await userRepository.listUsers({
      page: query.page,
      limit: query.limit,
      search: query.search,
      role: query.role,
      sortBy,
      sortOrder
    });
    return { items, pagination: paginationMeta(query.page, query.limit, total) };
  },
  async getUser(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    return user;
  },
  async listReports(query) {
    return reportService.list(query);
  },
  async reviewReport(reportId, reviewerId, status) {
    return reportService.review({ reportId, reviewerId, status });
  },
  async listStories(query) {
    return storyService.listAllAdmin(query);
  },
  // --- story moderation --------------------------------------------------
  async storyModerationHistory(storyId) {
    return moderationRepository.listForStory(storyId);
  },
  // --- digests -----------------------------------------------------------
  /** Trigger a digest run: "daily", "weekly", or both when omitted. */
  async runDigest(type) {
    if (type === "weekly") return digestService.runWeeklyDigest();
    if (type === "daily") return digestService.runDailyTrending();
    return digestService.runAll();
  },
  async listDigestLogs(limit) {
    return digestService.listRecentDigestLogs(limit);
  },
  async listCategories() {
    return catalogService.listCategories();
  },
  async listTags(limit = 100) {
    return catalogService.listTags(limit);
  },
  async updateStoryFeatured(storyId, featured) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    await prisma.story.update({
      where: { id: story.id },
      data: { featured, updatedBy: story.author.id }
    });
    return { id: story.id, featured };
  },
  async platformAnalytics() {
    const since = /* @__PURE__ */ new Date();
    since.setDate(since.getDate() - 30);
    const [
      totalUsers,
      totalStories,
      totalPublishedStories,
      totalComments,
      totalViews,
      topStories
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.story.count({ where: { deletedAt: null } }),
      prisma.story.count({ where: { deletedAt: null, status: "PUBLISHED" } }),
      prisma.comment.count(),
      prisma.story.aggregate({ _sum: { viewCount: true } }),
      storyRepository.listTrending(10)
    ]);
    return {
      totals: {
        users: totalUsers,
        stories: totalStories,
        publishedStories: totalPublishedStories,
        comments: totalComments,
        views: totalViews._sum.viewCount ?? 0
      },
      topStories: topStories.map((s) => ({
        id: s.id,
        title: s.title,
        slug: s.slug,
        viewCount: s.viewCount,
        likeCount: s.likeCount,
        commentCount: s.commentCount
      })),
      since
    };
  },
  async cmsListPages() {
    return cmsService.listPages();
  },
  async cmsGetPage(slug) {
    return cmsService.getPage(slug);
  },
  async cmsUpdatePage(slug, input, updatedBy) {
    return cmsService.updatePage(slug, input, updatedBy);
  },
  async cmsGetSettings() {
    return cmsService.getSettings();
  },
  async cmsUpdateSetting(key, value, updatedBy) {
    return cmsService.setSetting(key, value, updatedBy);
  },
  /** Reports + analytics aggregated per story for the dashboard. */
  async storyReports(query) {
    return reportRepository.list(query);
  },
  /** GET /admin/dashboard — platform totals + recent activity + open moderation queue. */
  async dashboard() {
    const [platform, recentUsers, recentStories, openReports, recentReports] = await Promise.all([
      this.platformAnalytics(),
      prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          email: true,
          createdAt: true,
          profile: {
            select: { username: true, displayName: true, avatarMedia: { select: { url: true } } }
          }
        }
      }),
      prisma.story.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          createdAt: true,
          author: { select: { profile: { select: { username: true, displayName: true } } } }
        }
      }),
      reportRepository.countOpen(),
      reportRepository.list({ page: 1, limit: 5, status: "OPEN" })
    ]);
    return {
      totals: platform.totals,
      recentUsers,
      recentStories,
      openReports,
      recentReports: recentReports.items,
      since: platform.since
    };
  }
};

// src/utils/asyncHandler.ts
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// src/controllers/admin.controller.ts
function paramId(req) {
  return req.params.id;
}
var adminController = {
  /** GET /admin/dashboard — aggregate overview for admins. */
  dashboard: asyncHandler(async (_req, res) => {
    const dashboard = await adminService.dashboard();
    sendSuccess(res, "Admin dashboard", dashboard);
  }),
  /** GET /admin/analytics/platform — platform-wide stats. */
  platformAnalytics: asyncHandler(async (_req, res) => {
    const analytics = await adminService.platformAnalytics();
    sendSuccess(res, "Platform analytics", analytics);
  }),
  /** GET /admin/users */
  listUsers: asyncHandler(async (req, res) => {
    const result = await adminService.listUsers(req.validatedQuery);
    sendSuccess(res, "Users retrieved", result);
  }),
  /** GET /admin/users/:id */
  getUser: asyncHandler(async (req, res) => {
    const user = await adminService.getUser(paramId(req));
    sendSuccess(res, "User retrieved", { user });
  }),
  /** GET /admin/reports */
  listReports: asyncHandler(async (req, res) => {
    const result = await adminService.listReports(req.validatedQuery);
    sendSuccess(res, "Reports retrieved", result);
  }),
  /** PATCH /admin/reports/:id — review a report. */
  reviewReport: asyncHandler(async (req, res) => {
    const result = await adminService.reviewReport(paramId(req), req.user.id, req.body.status);
    sendSuccess(res, "Report reviewed", result);
  }),
  /** GET /admin/stories */
  listStories: asyncHandler(async (req, res) => {
    const result = await adminService.listStories(req.validatedQuery);
    sendSuccess(res, "Stories retrieved", result);
  }),
  /** GET /admin/stories/:id/moderation — a story's moderation history. */
  storyModerationHistory: asyncHandler(async (req, res) => {
    const history = await adminService.storyModerationHistory(paramId(req));
    sendSuccess(res, "Moderation history retrieved", { history });
  }),
  /** POST /admin/digests/run — trigger a digest run ("daily" | "weekly" | both). */
  runDigest: asyncHandler(async (req, res) => {
    const type = req.body.type;
    const result = await adminService.runDigest(type);
    sendSuccess(res, "Digest run completed", result);
  }),
  /** GET /admin/digests/logs — recent digest runs. */
  listDigestLogs: asyncHandler(async (req, res) => {
    const limit = req.validatedQuery.limit ?? 20;
    const items = await adminService.listDigestLogs(limit);
    sendSuccess(res, "Digest logs retrieved", { items });
  }),
  /** PATCH /admin/stories/:id/featured — toggle the featured flag. */
  setFeatured: asyncHandler(async (req, res) => {
    const result = await adminService.updateStoryFeatured(paramId(req), req.body.featured);
    sendSuccess(res, "Featured flag updated", result);
  }),
  /** GET /admin/categories */
  listCategories: asyncHandler(async (_req, res) => {
    const items = await adminService.listCategories();
    sendSuccess(res, "Categories retrieved", { items });
  }),
  /** GET /admin/tags */
  listTags: asyncHandler(async (_req, res) => {
    const items = await adminService.listTags();
    sendSuccess(res, "Tags retrieved", { items });
  }),
  /** GET /admin/pages */
  listPages: asyncHandler(async (_req, res) => {
    const items = await cmsService.listPages();
    sendSuccess(res, "CMS pages retrieved", { items });
  }),
  /** GET /admin/pages/:slug */
  getPage: asyncHandler(async (req, res) => {
    const page = await cmsService.getPage(req.params.slug);
    sendSuccess(res, "CMS page retrieved", { page });
  }),
  /** PATCH /admin/pages/:slug */
  updatePage: asyncHandler(async (req, res) => {
    const page = await cmsService.updatePage(
      req.params.slug,
      req.body,
      req.user.id
    );
    sendSuccess(res, "CMS page updated", { page });
  }),
  /** GET /admin/settings — all CMS settings. */
  getSettings: asyncHandler(async (_req, res) => {
    const settings = await cmsService.getSettings();
    sendSuccess(res, "CMS settings", settings);
  }),
  /** PATCH /admin/settings — set one CMS setting. */
  setSetting: asyncHandler(async (req, res) => {
    const result = await cmsService.setSetting(req.body.key, req.body.value, req.user.id);
    sendSuccess(res, "CMS setting updated", result);
  })
};

// src/repositories/writer-application.repository.ts
var writerApplicationRepository = {
  create(input) {
    return prisma.writerApplication.create({
      data: {
        userId: input.userId,
        message: input.message ?? null,
        portfolioUrl: input.portfolioUrl ?? null,
        status: input.status ?? "PENDING"
      }
    });
  },
  /** The currently open (PENDING) application of a user, if any. */
  findPendingByUser(userId) {
    return prisma.writerApplication.findFirst({
      where: { userId, status: "PENDING" }
    });
  },
  /** The most recent application of a user regardless of status. */
  findLatestByUser(userId) {
    return prisma.writerApplication.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
  },
  findById(id) {
    return prisma.writerApplication.findUnique({
      where: { id },
      include: {
        applicant: {
          select: {
            email: true,
            profile: { select: { username: true, displayName: true, bio: true, avatarMediaId: true } },
            userRoles: { select: { role: { select: { name: true } } } }
          }
        },
        reviewer: {
          select: { id: true, profile: { select: { username: true, displayName: true } } }
        }
      }
    });
  },
  /** Admin list with optional status filter + keyword search. */
  async list(query) {
    const where = {
      ...query.status ? { status: query.status } : {},
      ...query.search ? {
        OR: [
          { applicant: { email: { contains: query.search } } },
          { applicant: { profile: { username: { contains: query.search } } } },
          { applicant: { profile: { displayName: { contains: query.search } } } }
        ]
      } : {}
    };
    const [total, items] = await Promise.all([
      prisma.writerApplication.count({ where }),
      prisma.writerApplication.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        include: {
          applicant: {
            select: {
              email: true,
              profile: { select: { username: true, displayName: true, avatarMediaId: true } }
            }
          },
          reviewer: {
            select: { id: true, profile: { select: { username: true, displayName: true } } }
          }
        }
      })
    ]);
    return { total, items };
  },
  async review(id, data) {
    return prisma.writerApplication.update({
      where: { id },
      data: {
        status: data.status,
        reviewedBy: data.reviewedBy,
        reviewNote: data.reviewNote ?? null,
        reviewedAt: /* @__PURE__ */ new Date()
      }
    });
  },
  async withdraw(id, userId) {
    const result = await prisma.writerApplication.updateMany({
      where: { id, userId, status: "PENDING" },
      data: { status: "WITHDRAWN" }
    });
    return result.count > 0;
  },
  countByStatus(status) {
    return prisma.writerApplication.count({ where: { status } });
  }
};

// src/services/writer-application.service.ts
function toDTO(row) {
  const profile = row.applicant?.profile ?? null;
  return {
    id: row.id,
    status: row.status,
    message: row.message ?? "",
    portfolioUrl: row.portfolioUrl ?? null,
    feedback: row.reviewNote ?? null,
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    ...row.applicant ? {
      user: {
        id: row.applicant.id ?? "",
        email: row.applicant.email ?? "",
        username: profile?.username ?? "",
        displayName: profile?.displayName ?? profile?.username ?? "",
        avatarMediaId: profile?.avatarMediaId ?? null
      }
    } : {}
  };
}
var writerApplicationService = {
  /**
   * Grants writer access immediately. The manual admin approval workflow has
   * been removed — a user who chooses to become a writer is granted the AUTHOR
   * role on the spot and can create/publish stories right away. The application
   * row is recorded as APPROVED so there is never a "pending" state.
   */
  async create(userId, input) {
    const roles = await userRepository.getRoleNames(userId);
    if (roles.includes(USER_ROLES.AUTHOR)) {
      const existing = await writerApplicationRepository.findLatestByUser(userId);
      if (existing) {
        return toDTO(existing);
      }
    }
    if (!roles.includes(USER_ROLES.AUTHOR)) {
      await userRepository.setRoles(userId, [...roles, USER_ROLES.AUTHOR]);
    }
    const application = await writerApplicationRepository.create({
      userId,
      message: input.message,
      portfolioUrl: input.portfolioUrl ?? null,
      status: "APPROVED"
    });
    return toDTO(application);
  },
  /** Returns the applicant's most recent application (404 when none exists). */
  async getMy(userId) {
    const application = await writerApplicationRepository.findLatestByUser(userId);
    if (!application) {
      throw new AppError("No writer application found", HTTP_STATUS.NOT_FOUND);
    }
    return toDTO(application);
  },
  /** Admin list with optional status filter + keyword search. */
  async list(query) {
    const { total, items } = await writerApplicationRepository.list(query);
    return {
      items: items.map(toDTO),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit)
      }
    };
  },
  /** Approves or rejects an application; approval grants the AUTHOR role. */
  async review(id, actorId, input) {
    const existing = await writerApplicationRepository.findById(id);
    if (!existing) {
      throw new AppError("Application not found", HTTP_STATUS.NOT_FOUND);
    }
    if (existing.status !== "PENDING") {
      throw new AppError("Application has already been reviewed", HTTP_STATUS.CONFLICT);
    }
    await writerApplicationRepository.review(id, {
      status: input.status,
      reviewedBy: actorId,
      reviewNote: input.feedback ?? null
    });
    if (input.status === "APPROVED") {
      const roles = await userRepository.getRoleNames(existing.userId);
      if (!roles.includes(USER_ROLES.AUTHOR)) {
        await userRepository.setRoles(existing.userId, [...roles, USER_ROLES.AUTHOR]);
      }
    }
    const applicantEmail = existing.applicant?.email ?? void 0;
    const applicantName = existing.applicant?.profile?.displayName ?? existing.applicant?.profile?.username ?? void 0;
    const approved = input.status === "APPROVED";
    await notificationService.createNotification({
      recipientId: existing.userId,
      senderId: actorId,
      type: approved ? "AUTHOR_APPROVED" : "AUTHOR_REJECTED",
      title: approved ? "You're now a published author" : "Writer application update",
      body: approved ? "Congratulations! Your writer application was approved. You can now publish stories." : "We're sorry, your writer application was not approved at this time.",
      data: { applicationId: id, status: input.status }
    });
    if (applicantEmail) {
      const message2 = buildWriterApplicationDecisionEmail(applicantEmail, {
        approved,
        applicantName,
        feedback: input.feedback ?? null
      });
      emailService.sendAndLog({
        to: applicantEmail,
        recipientId: existing.userId,
        subject: message2.subject,
        type: approved ? "WRITER_APPROVED" : "WRITER_REJECTED",
        html: message2.html,
        text: message2.text
      }).catch(() => void 0);
    }
    const updated = await writerApplicationRepository.findById(id);
    if (!updated) {
      throw new AppError("Application not found", HTTP_STATUS.NOT_FOUND);
    }
    return toDTO(updated);
  }
};

// src/controllers/writer-application.controller.ts
var writerApplicationController = {
  /** POST /writer-applications — submit an application. */
  create: asyncHandler(async (req, res) => {
    const { message: message2, portfolioUrl } = req.body;
    const application = await writerApplicationService.create(req.user.id, { message: message2, portfolioUrl });
    sendCreated(res, "Application submitted", { application });
  }),
  /** GET /writer-applications/me — the applicant's latest application. */
  me: asyncHandler(async (req, res) => {
    const application = await writerApplicationService.getMy(req.user.id);
    sendSuccess(res, "Application retrieved", { application });
  }),
  /** GET /admin/writer-applications — list applications (ADMIN). */
  list: asyncHandler(async (req, res) => {
    const result = await writerApplicationService.list(req.validatedQuery);
    sendSuccess(res, "Applications retrieved", result);
  }),
  /** PATCH /admin/writer-applications/:id — approve or reject (ADMIN). */
  review: asyncHandler(async (req, res) => {
    const { status, feedback } = req.body;
    const application = await writerApplicationService.review(req.params.id, req.user.id, {
      status,
      feedback
    });
    sendSuccess(res, "Application reviewed", { application });
  }),
  /** POST /admin/writer-applications/:id/approve — approve (ADMIN). */
  approve: asyncHandler(async (req, res) => {
    const { feedback } = req.body;
    const application = await writerApplicationService.review(req.params.id, req.user.id, {
      status: "APPROVED",
      feedback
    });
    sendSuccess(res, "Application approved", { application });
  }),
  /** POST /admin/writer-applications/:id/reject — reject (ADMIN). */
  reject: asyncHandler(async (req, res) => {
    const { feedback } = req.body;
    const application = await writerApplicationService.review(req.params.id, req.user.id, {
      status: "REJECTED",
      feedback
    });
    sendSuccess(res, "Application rejected", { application });
  })
};

// src/utils/token.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"));
var ISSUER = "voices-of-africa-api";
var AUDIENCE = "voices-of-africa";
function signAccessToken(payload) {
  return import_jsonwebtoken.default.sign(
    { ...payload, type: "access" },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRES_IN,
      issuer: ISSUER,
      audience: AUDIENCE
    }
  );
}
function verifyAccessToken(token) {
  return import_jsonwebtoken.default.verify(token, env.ACCESS_TOKEN_SECRET, {
    issuer: ISSUER,
    audience: AUDIENCE
  });
}

// src/middleware/authenticate.ts
var authenticate = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401, void 0, false);
    }
    const token = header.slice("Bearer ".length);
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError("Invalid or expired access token", 401, void 0, false);
    }
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        isActive: true,
        deletedAt: true,
        profile: { select: { username: true, displayName: true, avatarMediaId: true } },
        userRoles: { select: { role: { select: { name: true } } } }
      }
    });
    if (!user || user.deletedAt) {
      throw new AppError("Account no longer exists", 401, void 0, false);
    }
    if (!user.isActive) {
      throw new AppError("Account is deactivated", 403, void 0, false);
    }
    const identity = {
      id: user.id,
      email: user.email,
      roles: user.userRoles.map((ur) => ur.role.name),
      sessionId: payload[SESSION_ID_CLAIM] ?? null
    };
    req.user = identity;
    next();
  } catch (err) {
    next(err);
  }
};

// src/middleware/authorize.ts
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    const user = req.user;
    if (!user) {
      next(new AppError("Authentication required", 401, void 0, false));
      return;
    }
    const hasRole = user.roles.some((role) => allowedRoles.includes(role));
    if (!hasRole) {
      next(new AppError("You do not have permission to perform this action", 403));
      return;
    }
    next();
  };
}

// src/middleware/validate.ts
function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors2 = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "_",
        message: issue.message
      }));
      sendError(res, "Validation failed", errors2);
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

// src/validators/admin.ts
var import_zod2 = require("zod");
var STORY_STATUSES = [
  "DRAFT",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED"
];
var adminStoriesQuerySchema = import_zod2.z.object({
  page: import_zod2.z.coerce.number().int().min(1).default(1),
  limit: import_zod2.z.coerce.number().int().min(1).max(100).default(20),
  status: import_zod2.z.enum(STORY_STATUSES).optional(),
  search: import_zod2.z.string().trim().max(100).optional(),
  featured: import_zod2.z.enum(["true", "false"]).optional()
});
var featuredToggleSchema = import_zod2.z.object({
  featured: import_zod2.z.boolean()
});
var moderationQueueQuerySchema = import_zod2.z.object({
  page: import_zod2.z.coerce.number().int().min(1).default(1),
  limit: import_zod2.z.coerce.number().int().min(1).max(100).default(20)
});

// src/validators/cms.ts
var import_zod3 = require("zod");
var cmsPageParamsSchema = import_zod3.z.object({
  slug: import_zod3.z.string().trim().min(1, "Slug is required").max(200)
});
var updateCmsPageSchema = import_zod3.z.object({
  title: import_zod3.z.string().trim().min(1).max(255).optional(),
  content: import_zod3.z.string().min(1).optional(),
  published: import_zod3.z.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var cmsSettingBodySchema = import_zod3.z.object({
  key: import_zod3.z.enum(["cms.navigation", "cms.settings", "cms.homepage"]),
  value: import_zod3.z.unknown()
});

// src/validators/user.ts
var import_zod5 = require("zod");

// src/validators/common.ts
var import_zod4 = require("zod");
var emailSchema = import_zod4.z.email("Please provide a valid email address").max(320);
var passwordSchema = import_zod4.z.string().min(8, "Password must be at least 8 characters").max(128, "Password must be at most 128 characters").regex(/[a-z]/, "Password must contain a lowercase letter").regex(/[A-Z]/, "Password must contain an uppercase letter").regex(/[0-9]/, "Password must contain a number");
var usernameSchema = import_zod4.z.string().min(3, "Username must be at least 3 characters").max(50, "Username must be at most 50 characters").regex(
  /^[a-zA-Z0-9_]+$/,
  "Username may only contain letters, numbers and underscores"
);
var uuidSchema = import_zod4.z.uuid("Invalid identifier");

// src/validators/user.ts
var userIdParamsSchema = import_zod5.z.object({ id: uuidSchema });
var publicIdentifierParamsSchema = import_zod5.z.object({
  id: import_zod5.z.string().min(1, "Identifier is required").max(50, "Identifier is too long")
});
function nullableText(max, message2) {
  return import_zod5.z.union([
    import_zod5.z.literal("").transform(() => null),
    import_zod5.z.string().trim().max(max, message2).transform((v) => v || null)
  ]).optional();
}
var updateMeSchema = import_zod5.z.object({
  email: emailSchema.optional(),
  username: usernameSchema.optional(),
  /** Convenience alias for `displayName`. */
  name: nullableText(120, "Display name must be at most 120 characters"),
  displayName: nullableText(120, "Display name must be at most 120 characters"),
  bio: nullableText(2e3, "Bio must be at most 2000 characters"),
  websiteUrl: import_zod5.z.union([
    import_zod5.z.literal("").transform(() => null),
    import_zod5.z.url("Please provide a valid URL").max(2048)
  ]).optional(),
  location: nullableText(160, "Location must be at most 160 characters"),
  avatarMediaId: uuidSchema.optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var listUsersQuerySchema = import_zod5.z.object({
  page: import_zod5.z.coerce.number().int().min(1, "Page must be at least 1").default(1),
  limit: import_zod5.z.coerce.number().int().min(1, "Limit must be at least 1").max(100, "Limit must be at most 100").default(20),
  search: import_zod5.z.string().trim().max(100, "Search term is too long").optional(),
  role: import_zod5.z.enum(["USER", "AUTHOR", "MODERATOR", "ADMIN"]).optional(),
  sortBy: import_zod5.z.enum(["createdAt", "lastLoginAt", "email"]).default("createdAt"),
  sortOrder: import_zod5.z.enum(["asc", "desc"]).default("desc")
});
var adminUpdateUserSchema = import_zod5.z.object({
  isActive: import_zod5.z.boolean().optional(),
  isEmailVerified: import_zod5.z.boolean().optional(),
  roles: import_zod5.z.array(import_zod5.z.enum(["USER", "AUTHOR", "MODERATOR", "ADMIN"])).min(1, "At least one role is required").optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});

// src/validators/report.ts
var import_zod6 = require("zod");
var reportIdParamsSchema = import_zod6.z.object({ id: uuidSchema });
var reportReasonsSchema = import_zod6.z.enum([
  "SPAM",
  "HARASSMENT",
  "HATE_SPEECH",
  "PLAGIARISM",
  "NSFW",
  "OTHER"
]);
var createReportSchema = import_zod6.z.object({
  storyId: uuidSchema.optional(),
  commentId: uuidSchema.optional(),
  reason: reportReasonsSchema,
  description: import_zod6.z.string().trim().min(1).max(2e3).optional()
}).refine((data) => data.storyId != null !== (data.commentId != null), {
  message: "Provide exactly one of storyId or commentId",
  path: ["_"]
});
var reviewReportSchema = import_zod6.z.object({
  status: import_zod6.z.enum(["OPEN", "REVIEWED", "DISMISSED"])
});
var listReportsQuerySchema = import_zod6.z.object({
  page: import_zod6.z.coerce.number().int().min(1).default(1),
  limit: import_zod6.z.coerce.number().int().min(1).max(100).default(20),
  status: import_zod6.z.enum(["OPEN", "REVIEWED", "DISMISSED"]).optional(),
  storyId: uuidSchema.optional()
});
var reportStoryParamsSchema = import_zod6.z.object({ storyId: uuidSchema });
var reportCommentParamsSchema = import_zod6.z.object({ id: uuidSchema });
var commentIdParamsSchema = import_zod6.z.object({ id: uuidSchema });

// src/validators/writerApplication.ts
var import_zod7 = require("zod");
var createWriterApplicationSchema = import_zod7.z.object({
  message: import_zod7.z.string().trim().min(10, "Tell us a little more about yourself (at least 10 characters)").max(5e3, "Message must be at most 5000 characters"),
  portfolioUrl: import_zod7.z.string().trim().url("Enter a valid URL").max(2048, "URL must be at most 2048 characters").optional().or(import_zod7.z.literal(""))
});
var writerApplicationIdParamsSchema = import_zod7.z.object({ id: uuidSchema });
var listWriterApplicationsQuerySchema = import_zod7.z.object({
  page: import_zod7.z.coerce.number().int().min(1).default(1),
  limit: import_zod7.z.coerce.number().int().min(1).max(100).default(20),
  status: import_zod7.z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  search: import_zod7.z.string().trim().max(200).optional()
});
var reviewWriterApplicationSchema = import_zod7.z.object({
  status: import_zod7.z.enum(["APPROVED", "REJECTED"]),
  feedback: import_zod7.z.string().trim().min(1).max(2e3).optional()
});
var writerApplicationDecisionSchema = import_zod7.z.object({
  feedback: import_zod7.z.string().trim().min(1).max(2e3).optional()
});

// src/routes/v1/admin.routes.ts
var router = (0, import_express.Router)();
var staffOnly = authorize(USER_ROLES.ADMIN, USER_ROLES.MODERATOR);
var writerRequestRouter = (0, import_express.Router)();
writerRequestRouter.use(authenticate, staffOnly, emailActionLimiter);
writerRequestRouter.get("/", validate(listWriterApplicationsQuerySchema, "query"), writerApplicationController.list);
writerRequestRouter.patch(
  "/:id",
  validate(writerApplicationIdParamsSchema, "params"),
  validate(reviewWriterApplicationSchema),
  writerApplicationController.review
);
writerRequestRouter.post(
  "/:id/approve",
  validate(writerApplicationIdParamsSchema, "params"),
  validate(writerApplicationDecisionSchema),
  writerApplicationController.approve
);
writerRequestRouter.post(
  "/:id/reject",
  validate(writerApplicationIdParamsSchema, "params"),
  validate(writerApplicationDecisionSchema),
  writerApplicationController.reject
);
router.get("/dashboard", authenticate, authorize(USER_ROLES.ADMIN), adminController.dashboard);
router.get(
  "/analytics/platform",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminController.platformAnalytics
);
router.get(
  "/users",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(listUsersQuerySchema, "query"),
  adminController.listUsers
);
router.get(
  "/users/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  adminController.getUser
);
router.get(
  "/reports",
  authenticate,
  staffOnly,
  adminController.listReports
);
router.patch(
  "/reports/:id",
  authenticate,
  staffOnly,
  validate(reportIdParamsSchema, "params"),
  validate(reviewReportSchema),
  adminController.reviewReport
);
router.get(
  "/stories",
  authenticate,
  staffOnly,
  validate(adminStoriesQuerySchema, "query"),
  adminController.listStories
);
router.patch(
  "/stories/:id/featured",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  validate(featuredToggleSchema),
  adminController.setFeatured
);
router.get(
  "/stories/:id/moderation",
  authenticate,
  staffOnly,
  validate(userIdParamsSchema, "params"),
  adminController.storyModerationHistory
);
router.post(
  "/digests/run",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminController.runDigest
);
router.get(
  "/digests/logs",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(moderationQueueQuerySchema, "query"),
  adminController.listDigestLogs
);
router.get("/categories", authenticate, staffOnly, adminController.listCategories);
router.get("/tags", authenticate, staffOnly, adminController.listTags);
router.get("/pages", authenticate, staffOnly, adminController.listPages);
router.get(
  "/pages/:slug",
  authenticate,
  staffOnly,
  validate(cmsPageParamsSchema, "params"),
  adminController.getPage
);
router.patch(
  "/pages/:slug",
  authenticate,
  staffOnly,
  validate(cmsPageParamsSchema, "params"),
  validate(updateCmsPageSchema),
  adminController.updatePage
);
router.get("/settings", authenticate, staffOnly, adminController.getSettings);
router.patch(
  "/settings",
  authenticate,
  staffOnly,
  validate(cmsSettingBodySchema),
  adminController.setSetting
);
router.use("/writer-requests", writerRequestRouter);
router.use("/writer-applications", writerRequestRouter);
var admin_routes_default = router;

// src/routes/v1/analytics.routes.ts
var import_express2 = require("express");

// src/services/analyticsRead.service.ts
async function dailyBuckets(authorId, days, getData) {
  const from = /* @__PURE__ */ new Date();
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - (days - 1));
  const rows = await getData(from);
  const map = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const key = row.date.toISOString().slice(0, 10);
    map.set(key, (map.get(key) ?? 0) + row.value);
  }
  const series = [];
  for (let i = 0; i < days; i += 1) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    series.push({ date: key, value: map.get(key) ?? 0 });
  }
  return series;
}
var analyticsReadService = {
  async summary(authorId, days = 30) {
    const where = { authorId, deletedAt: null };
    const since = /* @__PURE__ */ new Date();
    since.setDate(since.getDate() - days);
    const [
      publishedStories,
      totalViews,
      totalLikes,
      totalBookmarks,
      totalComments,
      followers
    ] = await Promise.all([
      prisma.story.count({ where: { ...where, status: "PUBLISHED" } }),
      prisma.story.aggregate({ where, _sum: { viewCount: true } }),
      prisma.story.aggregate({ where, _sum: { likeCount: true } }),
      prisma.story.aggregate({ where, _sum: { bookmarkCount: true } }),
      prisma.story.aggregate({ where, _sum: { commentCount: true } }),
      prisma.follow.count({ where: { followingId: authorId } })
    ]);
    return {
      authorId,
      days,
      totals: {
        publishedStories,
        views: totalViews._sum.viewCount ?? 0,
        likes: totalLikes._sum.likeCount ?? 0,
        bookmarks: totalBookmarks._sum.bookmarkCount ?? 0,
        comments: totalComments._sum.commentCount ?? 0,
        followers
      }
    };
  },
  async viewsOverTime(authorId, days = 30) {
    const where = { authorId, deletedAt: null };
    const series = await dailyBuckets(authorId, days, async (from) => {
      const stories = await prisma.story.findMany({
        where: { ...where, publishedAt: { not: null } },
        select: { viewCount: true, publishedAt: true }
      });
      const buckets = /* @__PURE__ */ new Map();
      for (const s of stories) {
        const d = new Date(s.publishedAt);
        if (d < from) continue;
        const key = d.toISOString().slice(0, 10);
        buckets.set(key, { date: d, value: (buckets.get(key)?.value ?? 0) + s.viewCount });
      }
      return [...buckets.values()];
    });
    return { authorId, days, series };
  },
  async engagement(authorId) {
    const where = { authorId, deletedAt: null };
    const [likes, bookmarks, comments, followers, followersDelta] = await Promise.all([
      prisma.story.aggregate({ where, _sum: { likeCount: true } }),
      prisma.story.aggregate({ where, _sum: { bookmarkCount: true } }),
      prisma.story.aggregate({ where, _sum: { commentCount: true } }),
      prisma.follow.count({ where: { followingId: authorId } }),
      prisma.follow.count({
        where: {
          followingId: authorId,
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1e3) }
        }
      })
    ]);
    return {
      authorId,
      likes: likes._sum.likeCount ?? 0,
      bookmarks: bookmarks._sum.bookmarkCount ?? 0,
      comments: comments._sum.commentCount ?? 0,
      followers,
      followersLast7Days: followersDelta
    };
  },
  async followersOverTime(authorId, days = 30) {
    const series = await dailyBuckets(authorId, days, async (from) => {
      const rows = await prisma.follow.findMany({
        where: { followingId: authorId, createdAt: { gte: from } },
        select: { createdAt: true }
      });
      return rows.map((r) => ({ date: r.createdAt, value: 1 }));
    });
    return { authorId, days, series };
  },
  async topStories(authorId, limit = 10) {
    const stories = await prisma.story.findMany({
      where: { authorId, deletedAt: null, status: "PUBLISHED" },
      orderBy: [{ viewCount: "desc" }, { likeCount: "desc" }],
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        publishedAt: true,
        viewCount: true,
        likeCount: true,
        bookmarkCount: true,
        commentCount: true
      }
    });
    return { authorId, items: stories };
  },
  async storyStats(storyId, authorId) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story || story.author.id !== authorId) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const [likes, bookmarks, comments] = await Promise.all([
      prisma.storyLike.count({ where: { storyId: story.id } }),
      prisma.bookmark.count({ where: { storyId: story.id } }),
      prisma.comment.count({ where: { storyId: story.id, deletedAt: null } })
    ]);
    return {
      storyId: story.id,
      title: story.title,
      viewCount: story.viewCount,
      likeCount: likes,
      bookmarkCount: bookmarks,
      commentCount: comments
    };
  },
  /**
   * Writer dashboard: summary + view/follower series + top stories in one call.
   */
  async dashboard(authorId, days = 30) {
    const [summary, viewsSeries, followersSeries, topStories] = await Promise.all([
      this.summary(authorId, days),
      this.viewsOverTime(authorId, days),
      this.followersOverTime(authorId, days),
      this.topStories(authorId, 5)
    ]);
    return {
      authorId,
      days,
      summary: summary.totals,
      views: viewsSeries.series,
      followers: followersSeries.series,
      topStories: topStories.items
    };
  },
  /**
   * Per-author analytics for moderation/staff. Caller authorisation is
   * enforced by route middleware; this resolves the target account.
   */
  async authorStats(targetUserId, days = 30) {
    const target = await prisma.user.findFirst({
      where: { id: targetUserId, deletedAt: null, isActive: true },
      select: {
        id: true,
        profile: { select: { username: true, displayName: true } },
        _count: { select: { authoredStories: { where: { deletedAt: null } } } }
      }
    });
    if (!target) {
      throw new AppError("Author not found", HTTP_STATUS.NOT_FOUND);
    }
    const [summary, engagement, topStories] = await Promise.all([
      this.summary(targetUserId, days),
      this.engagement(targetUserId),
      this.topStories(targetUserId, 5)
    ]);
    return {
      author: {
        id: target.id,
        username: target.profile?.username ?? null,
        displayName: target.profile?.displayName ?? null,
        storyCount: target._count.authoredStories
      },
      days,
      summary: summary.totals,
      engagement,
      topStories: topStories.items
    };
  }
};

// src/controllers/analytics.controller.ts
function paramId2(req) {
  return req.params.id;
}
var analyticsController = {
  /** GET /analytics/summary */
  summary: asyncHandler(async (req, res) => {
    const days = req.validatedQuery.days ?? 30;
    const result = await analyticsReadService.summary(req.user.id, days);
    sendSuccess(res, "Analytics summary", result);
  }),
  /** GET /analytics/views */
  views: asyncHandler(async (req, res) => {
    const days = req.validatedQuery.days ?? 30;
    const result = await analyticsReadService.viewsOverTime(req.user.id, days);
    sendSuccess(res, "Views over time", result);
  }),
  /** GET /analytics/engagement */
  engagement: asyncHandler(async (req, res) => {
    const result = await analyticsReadService.engagement(req.user.id);
    sendSuccess(res, "Engagement", result);
  }),
  /** GET /analytics/followers */
  followers: asyncHandler(async (req, res) => {
    const days = req.validatedQuery.days ?? 30;
    const result = await analyticsReadService.followersOverTime(req.user.id, days);
    sendSuccess(res, "Followers over time", result);
  }),
  /** GET /analytics/top-stories */
  topStories: asyncHandler(async (req, res) => {
    const limit = req.validatedQuery.limit ?? 10;
    const result = await analyticsReadService.topStories(req.user.id, limit);
    sendSuccess(res, "Top stories", result);
  }),
  /** GET /analytics/stories/:id */
  storyStats: asyncHandler(async (req, res) => {
    const result = await analyticsReadService.storyStats(paramId2(req), req.user.id);
    sendSuccess(res, "Story analytics", result);
  }),
  /** GET /analytics/dashboard — combined summary + series for the caller. */
  dashboard: asyncHandler(async (req, res) => {
    const days = req.validatedQuery.days ?? 30;
    const result = await analyticsReadService.dashboard(req.user.id, days);
    sendSuccess(res, "Analytics dashboard", result);
  }),
  /** GET /analytics/authors/:id — per-author analytics (MODERATOR/ADMIN). */
  authorStats: asyncHandler(async (req, res) => {
    const days = req.validatedQuery.days ?? 30;
    const result = await analyticsReadService.authorStats(paramId2(req), days);
    sendSuccess(res, "Author analytics", result);
  })
};

// src/validators/analytics.ts
var import_zod9 = require("zod");

// src/validators/pagination.ts
var import_zod8 = require("zod");
var paginationQuerySchema = import_zod8.z.object({
  page: import_zod8.z.coerce.number().int().min(1).default(1),
  limit: import_zod8.z.coerce.number().int().min(1).max(50).default(20)
});

// src/validators/analytics.ts
var analyticsQuerySchema = paginationQuerySchema.omit({ page: true }).extend({
  days: import_zod9.z.coerce.number().int().min(1).max(365).optional(),
  limit: import_zod9.z.coerce.number().int().min(1).max(50).optional()
});
var storyIdParamsSchema = import_zod9.z.object({ id: import_zod9.z.uuid("Invalid story id") });

// src/routes/v1/analytics.routes.ts
var router2 = (0, import_express2.Router)();
router2.get(
  "/summary",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.summary
);
router2.get(
  "/views",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.views
);
router2.get("/engagement", authenticate, analyticsController.engagement);
router2.get(
  "/followers",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.followers
);
router2.get(
  "/top-stories",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.topStories
);
router2.get(
  "/stories/:id",
  authenticate,
  validate(storyIdParamsSchema, "params"),
  analyticsController.storyStats
);
router2.get(
  "/dashboard",
  authenticate,
  validate(analyticsQuerySchema, "query"),
  analyticsController.dashboard
);
router2.get(
  "/authors/:id",
  authenticate,
  authorize(USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  validate(analyticsQuerySchema, "query"),
  analyticsController.authorStats
);
var analytics_routes_default = router2;

// src/routes/v1/auth.routes.ts
var import_express3 = require("express");

// src/repositories/email-verification.repository.ts
var emailVerificationRepository = {
  create(input) {
    return prisma.emailVerificationToken.create({ data: input });
  },
  /** Returns the token only if it is unconsumed and unexpired. */
  findValidByTokenHash(tokenHash) {
    return prisma.emailVerificationToken.findFirst({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: /* @__PURE__ */ new Date() } }
    });
  },
  markConsumed(id) {
    return prisma.emailVerificationToken.update({
      where: { id },
      data: { consumedAt: /* @__PURE__ */ new Date() }
    });
  },
  /**
   * Invalidates every still-valid verification token for a user so only the
   * most recently issued token can be used (single latest-code semantics).
   */
  invalidatePendingForUser(userId) {
    return prisma.emailVerificationToken.updateMany({
      where: { userId, consumedAt: null, expiresAt: { gt: /* @__PURE__ */ new Date() } },
      data: { consumedAt: /* @__PURE__ */ new Date() }
    });
  },
  deleteExpired() {
    return prisma.emailVerificationToken.deleteMany({
      where: { expiresAt: { lt: /* @__PURE__ */ new Date() } }
    });
  }
};

// src/repositories/password-reset.repository.ts
var passwordResetRepository = {
  create(input) {
    return prisma.passwordResetToken.create({ data: input });
  },
  /** Returns the token only if it is unconsumed and unexpired. */
  findValidByTokenHash(tokenHash) {
    return prisma.passwordResetToken.findFirst({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: /* @__PURE__ */ new Date() } }
    });
  },
  markConsumed(id) {
    return prisma.passwordResetToken.update({
      where: { id },
      data: { consumedAt: /* @__PURE__ */ new Date() }
    });
  },
  deleteExpired() {
    return prisma.passwordResetToken.deleteMany({
      where: { expiresAt: { lt: /* @__PURE__ */ new Date() } }
    });
  }
};

// src/repositories/session.repository.ts
var sessionRepository = {
  create(input) {
    return prisma.session.create({ data: input });
  },
  /** Finds a non-revoked session by its hashed refresh token. */
  findActiveByTokenHash(refreshTokenHash) {
    return prisma.session.findFirst({
      where: { refreshTokenHash, revokedAt: null },
      include: {
        user: { select: { id: true, email: true, isActive: true, deletedAt: true } }
      }
    });
  },
  revokeById(id) {
    return prisma.session.update({ where: { id }, data: { revokedAt: /* @__PURE__ */ new Date() } });
  },
  revokeAllByUserId(userId) {
    return prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: /* @__PURE__ */ new Date() }
    });
  },
  revokeByUserIdExcept(userId, exceptId) {
    return prisma.session.updateMany({
      where: { userId, revokedAt: null, NOT: { id: exceptId } },
      data: { revokedAt: /* @__PURE__ */ new Date() }
    });
  },
  deleteExpired() {
    return prisma.session.deleteMany({ where: { expiresAt: { lt: /* @__PURE__ */ new Date() } } });
  }
};

// src/utils/crypto.ts
var import_crypto = require("crypto");
function sha256(value) {
  return (0, import_crypto.createHash)("sha256").update(value).digest("hex");
}
function randomToken(bytes = 48) {
  return (0, import_crypto.randomBytes)(bytes).toString("hex");
}

// src/utils/password.ts
var import_bcryptjs = __toESM(require("bcryptjs"));
var SALT_ROUNDS = 12;
function hashPassword(plain) {
  return import_bcryptjs.default.hash(plain, SALT_ROUNDS);
}
function comparePassword(plain, hash) {
  return import_bcryptjs.default.compare(plain, hash);
}

// src/services/auth.service.ts
function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile: user.profile ?? null
  };
}
var AuthService = class {
  /**
   * Registers a new account atomically (user + profile + USER role), then
   * issues a single-use email-verification token and sends the verification
   * email. If the email fails the account still exists and `verificationEmailSent`
   * is false so the caller can surface a recovery path (resend verification).
   */
  async register(input, _meta) {
    const email = input.email.trim().toLowerCase();
    const existingUser = await userRepository.findByEmailWithCredentials(email);
    if (existingUser) {
      throw new AppError("An account with this email already exists", HTTP_STATUS.CONFLICT);
    }
    const existingProfile = await userRepository.findProfileByUsername(input.username);
    if (existingProfile) {
      throw new AppError("This username is already taken", HTTP_STATUS.CONFLICT);
    }
    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.createUserWithProfile({
      email,
      passwordHash,
      username: input.username,
      displayName: input.displayName,
      roleNames: [DEFAULT_ROLE]
    });
    const verificationEmailSent = await this.issueVerificationToken(user.id, email);
    appEvents.emit(AUTH_EVENTS.REGISTERED, { userId: user.id });
    return { user: toPublicUser(user), verificationEmailSent };
  }
  /** Authenticates credentials and creates a long-lived session (refresh token). */
  async login(input, meta) {
    const email = input.email.trim().toLowerCase();
    const user = await userRepository.findByEmailWithCredentials(email);
    const now = Date.now();
    if (!user || user.deletedAt) {
      throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED, void 0, false);
    }
    if (!user.isActive) {
      throw new AppError("Account is deactivated", HTTP_STATUS.FORBIDDEN, void 0, false);
    }
    if (user.lockedUntil && user.lockedUntil.getTime() > now) {
      throw new AppError(
        "Account temporarily locked due to too many failed attempts. Try again later.",
        HTTP_STATUS.TOO_MANY_REQUESTS,
        void 0,
        false
      );
    }
    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) {
      await this.registerFailedAttempt(user);
      appEvents.emit(AUTH_EVENTS.LOGIN_FAILED, { userId: user.id });
      throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED, void 0, false);
    }
    await userRepository.updateLastLogin(user.id);
    const auth = await this.createSession(user.id, user.email, meta);
    appEvents.emit(AUTH_EVENTS.LOGIN_SUCCESS, { userId: user.id, sessionId: auth.sessionId });
    const publicUser = await this.loadPublicUser(user.id);
    return { user: publicUser, accessToken: auth.accessToken, refreshToken: auth.refreshToken };
  }
  /** Rotates a refresh token and returns a fresh token pair. */
  async refresh(refreshToken, meta) {
    if (!refreshToken) {
      throw new AppError("Refresh token is required", HTTP_STATUS.UNAUTHORIZED, void 0, false);
    }
    const session = await sessionRepository.findActiveByTokenHash(sha256(refreshToken));
    if (!session) {
      throw new AppError("Invalid refresh token", HTTP_STATUS.UNAUTHORIZED, void 0, false);
    }
    if (session.expiresAt.getTime() < Date.now()) {
      await sessionRepository.revokeById(session.id);
      throw new AppError("Refresh token has expired", HTTP_STATUS.UNAUTHORIZED, void 0, false);
    }
    const user = session.user;
    if (!user || user.deletedAt) {
      throw new AppError("Account no longer exists", HTTP_STATUS.UNAUTHORIZED, void 0, false);
    }
    if (!user.isActive) {
      throw new AppError("Account is deactivated", HTTP_STATUS.FORBIDDEN, void 0, false);
    }
    await sessionRepository.revokeById(session.id);
    const next = await this.createSession(user.id, user.email, meta);
    appEvents.emit(AUTH_EVENTS.REFRESHED, { userId: user.id, sessionId: next.sessionId });
    const publicUser = await this.loadPublicUser(user.id);
    return { user: publicUser, accessToken: next.accessToken, refreshToken: next.refreshToken };
  }
  /** Revokes the session behind the given refresh token. */
  async logout(refreshToken) {
    if (!refreshToken) return;
    const session = await sessionRepository.findActiveByTokenHash(sha256(refreshToken));
    if (session) {
      await sessionRepository.revokeById(session.id);
      appEvents.emit(AUTH_EVENTS.LOGOUT, { userId: session.userId, sessionId: session.id });
    }
  }
  /** Confirms the user's email using a single-use verification token. */
  async verifyEmail(token) {
    const record = await emailVerificationRepository.findValidByTokenHash(sha256(token));
    if (!record) {
      logger.warn("Email verification rejected: token missing, expired or already used");
      throw new AppError("Invalid or expired verification token", HTTP_STATUS.BAD_REQUEST, void 0, false);
    }
    await emailVerificationRepository.markConsumed(record.id);
    await userRepository.setEmailVerified(record.userId);
    appEvents.emit(AUTH_EVENTS.EMAIL_VERIFIED, { userId: record.userId });
    const user = await userRepository.findById(record.userId);
    return { email: user?.email ?? "" };
  }
  /** Emails a reset link if the account exists (identical response either way). */
  async forgotPassword(email) {
    const normalized = email.trim().toLowerCase();
    const user = await userRepository.findByEmailWithCredentials(normalized);
    if (!user) return;
    const token = randomToken(48);
    const expiresAt = new Date(
      Date.now() + env.PASSWORD_RESET_TOKEN_EXPIRES_MINUTES * 60 * 1e3
    );
    await passwordResetRepository.create({
      userId: user.id,
      tokenHash: sha256(token),
      expiresAt
    });
    appEvents.emit(AUTH_EVENTS.PASSWORD_RESET_REQUESTED, { userId: user.id });
    const sent = await emailService.sendPasswordResetEmail(normalized, token, user.id);
    if (!sent) {
      logger.error("Failed to send password-reset email", { userId: user.id });
    }
  }
  /** Re-sends a verification email to an unverified account (identical response either way). */
  async resendVerification(email) {
    const normalized = email.trim().toLowerCase();
    const user = await userRepository.findByEmailWithCredentials(normalized);
    if (!user || user.deletedAt) return;
    if (user.isEmailVerified) return;
    await this.issueVerificationToken(user.id, normalized);
  }
  /** Sets a new password and revokes every session (single-use token). */
  async resetPassword(input) {
    const record = await passwordResetRepository.findValidByTokenHash(sha256(input.token));
    if (!record) {
      throw new AppError("Invalid or expired reset token", HTTP_STATUS.BAD_REQUEST, void 0, false);
    }
    await passwordResetRepository.markConsumed(record.id);
    await userRepository.updatePassword(record.userId, await hashPassword(input.password));
    await sessionRepository.revokeAllByUserId(record.userId);
    appEvents.emit(AUTH_EVENTS.PASSWORD_RESET, { userId: record.userId });
  }
  /** Changes the password for the authenticated user; revokes all other sessions. */
  async changePassword(input) {
    const user = await userRepository.findCredentialsById(input.userId);
    if (!user) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }
    const valid = await comparePassword(input.currentPassword, user.passwordHash);
    if (!valid) {
      throw new AppError("Current password is incorrect", HTTP_STATUS.BAD_REQUEST);
    }
    await userRepository.updatePassword(user.id, await hashPassword(input.newPassword));
    await sessionRepository.revokeByUserIdExcept(user.id, input.currentSessionId ?? void 0);
    appEvents.emit(AUTH_EVENTS.PASSWORD_CHANGED, { userId: user.id });
  }
  // --- private helpers -------------------------------------------------
  async registerFailedAttempt(user) {
    const attempts = user.failedLoginAttempts + 1;
    if (attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      await userRepository.setLockedUntil(
        user.id,
        new Date(Date.now() + ACCOUNT_LOCK_DURATION_MS)
      );
      await userRepository.setFailedLoginAttempts(user.id, 0);
    } else {
      await userRepository.setFailedLoginAttempts(user.id, attempts);
    }
  }
  async createSession(userId, email, meta) {
    const refreshToken = randomToken(64);
    const session = await sessionRepository.create({
      userId,
      refreshTokenHash: sha256(refreshToken),
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1e3)
    });
    const accessToken = signAccessToken({ sub: userId, email, sid: session.id });
    return { refreshToken, accessToken, sessionId: session.id };
  }
  /**
   * Issues a single-use verification token (hashing it at rest) and emails it.
   * Any previous unused token for the user is invalidated first, so only the
   * latest token can ever verify the account. Returns whether the email send
   * was accepted by the provider; send failures are logged but not rethrown so
   * registration is never lost.
   */
  async issueVerificationToken(userId, email) {
    const token = randomToken(48);
    const expiresAt = new Date(
      Date.now() + env.EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES * 60 * 1e3
    );
    await emailVerificationRepository.invalidatePendingForUser(userId);
    await emailVerificationRepository.create({
      userId,
      tokenHash: sha256(token),
      expiresAt
    });
    const sent = await emailService.sendVerificationEmail(email, token, userId);
    if (sent) {
      logger.info("Verification email sent", {
        userId,
        expiresInMinutes: env.EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES
      });
    } else {
      logger.error("Failed to send verification email", { userId, email });
    }
    return sent;
  }
  async loadPublicUser(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }
    return toPublicUser(user);
  }
};
var authService = new AuthService();

// src/utils/cookie.ts
var REFRESH_COOKIE_NAME = "refreshToken";
function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax",
    path: `/api${env.API_VERSION ? `/${env.API_VERSION}` : ""}/auth`,
    maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1e3
  };
}

// src/controllers/auth.controller.ts
var authController = {
  register: asyncHandler(async (req, res) => {
    const { user, verificationEmailSent } = await authService.register(req.body);
    const message2 = verificationEmailSent ? "Account created. Please verify your email." : "Account created, but the verification email could not be sent right now. Please request a new verification code in a few minutes.";
    sendCreated(res, message2, { user, verificationEmailSent });
  }),
  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body, {
      ipAddress: req.ip,
      userAgent: req.get("user-agent")
    });
    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, refreshCookieOptions());
    sendSuccess(res, "Login successful", {
      user: result.user,
      accessToken: result.accessToken
    });
  }),
  refresh: asyncHandler(async (req, res) => {
    const result = await authService.refresh(
      req.cookies?.[REFRESH_COOKIE_NAME],
      { ipAddress: req.ip, userAgent: req.get("user-agent") }
    );
    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, refreshCookieOptions());
    sendSuccess(res, "Tokens refreshed", {
      user: result.user,
      accessToken: result.accessToken
    });
  }),
  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.cookies?.[REFRESH_COOKIE_NAME]);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
    sendNoContent(res);
  }),
  verifyEmail: asyncHandler(async (req, res) => {
    const { email } = await authService.verifyEmail(req.body.token);
    sendSuccess(res, "Email verified successfully", { email });
  }),
  resendVerification: asyncHandler(async (req, res) => {
    const email = req.body.email ?? req.user?.email;
    if (!email) {
      throw new AppError("Email is required", HTTP_STATUS.BAD_REQUEST);
    }
    await authService.resendVerification(email);
    sendSuccess(res, "If the account exists and is unverified, a new verification email has been sent.", {});
  }),
  forgotPassword: asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body.email);
    sendSuccess(res, "If an account exists for that email, a reset link has been sent.", {});
  }),
  resetPassword: asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body);
    sendSuccess(res, "Password reset successfully. You can now log in.", {});
  }),
  changePassword: asyncHandler(async (req, res) => {
    await authService.changePassword({
      userId: req.user.id,
      currentPassword: req.body.currentPassword,
      newPassword: req.body.password,
      currentSessionId: req.user.sessionId
    });
    sendSuccess(res, "Password changed successfully", {});
  })
};

// src/validators/auth.ts
var import_zod10 = require("zod");
function withPasswordConfirmation(schema) {
  return schema.refine(
    (data) => data.password === data.confirmPassword,
    { message: "Passwords do not match", path: ["confirmPassword"] }
  );
}
var registerSchema = withPasswordConfirmation(
  import_zod10.z.object({
    email: emailSchema,
    username: usernameSchema,
    displayName: import_zod10.z.string().min(1, "Display name is required").max(120).optional(),
    password: passwordSchema,
    confirmPassword: import_zod10.z.string().min(1, "Please confirm your password")
  })
);
var loginSchema = import_zod10.z.object({
  email: emailSchema,
  password: import_zod10.z.string().min(1, "Password is required")
});
var verifyEmailSchema = import_zod10.z.object({
  token: import_zod10.z.string().min(1, "Token is required")
});
var forgotPasswordSchema = import_zod10.z.object({
  email: emailSchema
});
var resetPasswordSchema = withPasswordConfirmation(
  import_zod10.z.object({
    token: import_zod10.z.string().min(1, "Token is required"),
    password: passwordSchema,
    confirmPassword: import_zod10.z.string().min(1, "Please confirm your password")
  })
);
var changePasswordSchema = withPasswordConfirmation(
  import_zod10.z.object({
    currentPassword: import_zod10.z.string().min(1, "Current password is required"),
    password: passwordSchema,
    confirmPassword: import_zod10.z.string().min(1, "Please confirm your password")
  })
);
var resendVerificationSchema = import_zod10.z.object({
  email: emailSchema.optional()
});
var passwordUpdateSchema = import_zod10.z.object({
  currentPassword: import_zod10.z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
  confirmPassword: import_zod10.z.string().min(1, "Please confirm your password")
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

// src/routes/v1/auth.routes.ts
var router3 = (0, import_express3.Router)();
router3.post("/register", registrationLimiter, validate(registerSchema), authController.register);
router3.post("/login", loginLimiter, validate(loginSchema), authController.login);
router3.post("/logout", authController.logout);
router3.post("/refresh", authLimiter, authController.refresh);
router3.post("/verify-email", verifyEmailLimiter, validate(verifyEmailSchema), authController.verifyEmail);
router3.post(
  "/resend-verification",
  resendVerificationLimiter,
  validate(resendVerificationSchema),
  authController.resendVerification
);
router3.post("/forgot-password", forgotPasswordLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router3.post("/reset-password", passwordResetLimiter, validate(resetPasswordSchema), authController.resetPassword);
router3.post("/change-password", authenticate, authLimiter, validate(changePasswordSchema), authController.changePassword);
var auth_routes_default = router3;

// src/routes/v1/author.routes.ts
var import_express4 = require("express");

// src/repositories/follow.repository.ts
var followRepository = {
  /** True when `followerId` already follows `followingId`. */
  isFollowing(followerId, followingId) {
    return prisma.follow.findUnique({
      where: { followerId_followingId: { followerId, followingId } },
      select: { id: true }
    }).then(Boolean);
  },
  /** Creates a follow (idempotent; ignores duplicates). */
  async follow(followerId, followingId) {
    if (followerId === followingId) return false;
    await prisma.follow.upsert({
      where: { followerId_followingId: { followerId, followingId } },
      update: {},
      create: { followerId, followingId }
    });
    return true;
  },
  /** Removes a follow (idempotent). */
  async unfollow(followerId, followingId) {
    const result = await prisma.follow.deleteMany({
      where: { followerId, followingId }
    });
    return result.count > 0;
  },
  /** Count of followers for a user (the `followers` relation on User). */
  countFollowers(userId) {
    return prisma.follow.count({ where: { followingId: userId } });
  },
  countFollowing(userId) {
    return prisma.follow.count({ where: { followerId: userId } });
  },
  /** Paginated list of users following `userId`. */
  async listFollowers(userId, page, limit) {
    const where = {
      followingId: userId,
      follower: { deletedAt: null }
    };
    const [total, items] = await Promise.all([
      prisma.follow.count({ where }),
      prisma.follow.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          createdAt: true,
          follower: {
            select: {
              id: true,
              profile: {
                select: { username: true, displayName: true, avatarMediaId: true, bio: true }
              }
            }
          }
        }
      })
    ]);
    return {
      total,
      items: items.map((f) => ({ ...f.follower, followedAt: f.createdAt }))
    };
  },
  /** Paginated list of users `userId` follows. */
  async listFollowing(userId, page, limit) {
    const where = {
      followerId: userId,
      following: { deletedAt: null }
    };
    const [total, items] = await Promise.all([
      prisma.follow.count({ where }),
      prisma.follow.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          createdAt: true,
          following: {
            select: {
              id: true,
              profile: {
                select: { username: true, displayName: true, avatarMediaId: true, bio: true }
              }
            }
          }
        }
      })
    ]);
    return {
      total,
      items: items.map((f) => ({ ...f.following, followedAt: f.createdAt }))
    };
  },
  /** Ids of every account the user follows (used by the feed). */
  listFollowingIds(userId) {
    return prisma.follow.findMany({ where: { followerId: userId }, select: { followingId: true } }).then((rows) => rows.map((r) => r.followingId));
  }
};

// src/services/follow.service.ts
function normalizeUserId(result, identifier) {
  if (!result) {
    throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
  }
  return result.id;
}
var followService = {
  /** Resolves the target user id from a UUID or username and returns stats. */
  async getFollowStats(identifier, viewer4) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    const [followerCount, followingCount, isFollowing] = await Promise.all([
      followRepository.countFollowers(targetId),
      followRepository.countFollowing(targetId),
      viewer4 && viewer4.id !== targetId ? followRepository.isFollowing(viewer4.id, targetId) : Promise.resolve(false)
    ]);
    return {
      user: {
        id: target.id,
        username: target.profile?.username ?? null,
        displayName: target.profile?.displayName ?? null,
        avatarMediaId: target.profile?.avatarMediaId ?? null
      },
      followerCount,
      followingCount,
      isFollowing
    };
  },
  async listFollowers(identifier, page, limit) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    const { total, items } = await followRepository.listFollowers(targetId, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },
  async listFollowing(identifier, page, limit) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    const { total, items } = await followRepository.listFollowing(targetId, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },
  /** Follows a user. Self-follow is rejected; repeated follows are idempotent. */
  async follow(identifier, actor) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    if (targetId === actor.id) {
      throw new AppError("You cannot follow yourself", HTTP_STATUS.BAD_REQUEST);
    }
    const created = await followRepository.follow(actor.id, targetId);
    if (created) {
      appEvents.emit(USER_EVENTS.FOLLOWED, { actorUserId: actor.id, targetUserId: targetId });
      const follower = await userRepository.findById(actor.id);
      const followerName = follower?.profile?.displayName ?? follower?.profile?.username ?? "Someone";
      await notificationService.createNotification({
        recipientId: targetId,
        senderId: actor.id,
        type: "FOLLOW",
        title: `${followerName} started following you`,
        data: { followerId: actor.id, targetUserId: targetId }
      });
    }
    const [followerCount, followingCount] = await Promise.all([
      followRepository.countFollowers(targetId),
      followRepository.countFollowing(actor.id)
    ]);
    return { following: true, followerCount, followingCount };
  },
  /** Unfollows a user. Not following is idempotent. */
  async unfollow(identifier, actor) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    if (targetId === actor.id) {
      throw new AppError("You cannot unfollow yourself", HTTP_STATUS.BAD_REQUEST);
    }
    await followRepository.unfollow(actor.id, targetId);
    const [followerCount, followingCount] = await Promise.all([
      followRepository.countFollowers(targetId),
      followRepository.countFollowing(actor.id)
    ]);
    return { following: false, followerCount, followingCount };
  },
  /** Whether the actor follows the target (used by the GET follow endpoint). */
  async isFollowing(identifier, actor) {
    const target = await userRepository.findByIdentifier(identifier);
    const targetId = normalizeUserId(target, identifier);
    return followRepository.isFollowing(actor.id, targetId);
  },
  /** Ids of everyone the user follows, for feed generation. */
  async followingIds(userId) {
    return followRepository.listFollowingIds(userId);
  }
};

// src/services/upload.service.ts
var import_node_crypto = require("crypto");
var import_promises = require("fs/promises");
var import_node_path = __toESM(require("path"));

// src/services/cloudinary.service.ts
var import_cloudinary = require("cloudinary");
import_cloudinary.v2.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME ?? void 0,
  api_key: env.CLOUDINARY_API_KEY ?? void 0,
  api_secret: env.CLOUDINARY_API_SECRET ?? void 0
});
var cloudinaryService = {
  get enabled() {
    return Boolean(
      env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
    );
  },
  upload(buffer, options2) {
    return new Promise((resolve, reject) => {
      const stream = import_cloudinary.v2.uploader.upload_stream(
        {
          folder: options2.folder,
          resource_type: options2.resourceType ?? "image",
          ...options2.transformation ? { transformation: options2.transformation } : {}
        },
        (error, result) => {
          if (error || !result) {
            logger.error("Cloudinary upload failed", {
              error: error instanceof Error ? error.message : error
            });
            reject(error ?? new Error("Cloudinary upload failed"));
            return;
          }
          resolve({
            publicId: result.public_id,
            url: result.secure_url ?? result.url,
            width: result.width ?? null,
            height: result.height ?? null,
            bytes: result.bytes ?? 0,
            format: result.format ?? "",
            resourceType: result.resource_type ?? options2.resourceType ?? "image"
          });
        }
      );
      stream.end(buffer);
    });
  },
  async remove(publicId, resourceType = "image") {
    try {
      await import_cloudinary.v2.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (err) {
      logger.warn("Cloudinary destroy failed", {
        publicId,
        error: err instanceof Error ? err.message : err
      });
    }
  },
  /**
   * Uploads a replacement asset and removes the previous one. Safe when
   * `previousPublicId` is null/empty.
   */
  async replace(previousPublicId, buffer, options2) {
    const uploaded = await this.upload(buffer, options2);
    if (previousPublicId) {
      await this.remove(previousPublicId, options2.resourceType ?? "image");
    }
    return uploaded;
  }
};

// src/services/upload.service.ts
var EXT_BY_MIME = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif"
};
var CLOUD_FOLDER = {
  PROFILE_IMAGE: "voa/profiles",
  STORY_COVER: "voa/covers",
  STORY_CONTENT: "voa/content",
  GENERIC: "voa/generic"
};
function detectImageSignature(buffer) {
  if (buffer.length < 12) return false;
  const head = buffer.subarray(0, 16);
  if (head[0] === 255 && head[1] === 216 && head[2] === 255) return true;
  const PNG = [137, 80, 78, 71, 13, 10, 26, 10];
  if (PNG.every((b, i) => head[i] === b)) return true;
  const gif = head.toString("ascii", 0, 6);
  if (gif === "GIF87a" || gif === "GIF89a") return true;
  if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") return true;
  if (head.toString("ascii", 4, 8) === "ftyp") {
    const brand = head.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return true;
  }
  const firstDataByte = buffer.find(
    (b) => b !== 32 && b !== 9 && b !== 10 && b !== 13
  );
  if (firstDataByte === 60) return false;
  return false;
}
var uploadService = {
  /**
   * Stores a file either on Cloudinary (when configured) or local disk, and
   * registers a Media row with the asset's purpose.
   */
  async store(file, uploadedBy, options2 = {}) {
    const purpose = options2.purpose ?? "GENERIC";
    if (file.size <= 0) {
      throw new AppError("Empty file", HTTP_STATUS.BAD_REQUEST);
    }
    if (file.size > env.MAX_UPLOAD_BYTES) {
      throw new AppError("File exceeds the maximum upload size", HTTP_STATUS.PAYLOAD_TOO_LARGE);
    }
    if (!detectImageSignature(file.buffer)) {
      throw new AppError("Invalid image file", HTTP_STATUS.BAD_REQUEST);
    }
    if (cloudinaryService.enabled) {
      try {
        const asset = await cloudinaryService.upload(file.buffer, {
          folder: CLOUD_FOLDER[purpose]
        });
        const media2 = await mediaRepository.create({
          uploadedBy,
          publicId: asset.publicId,
          url: asset.url,
          resourceType: asset.resourceType,
          type: purpose,
          format: asset.format,
          width: asset.width,
          height: asset.height,
          bytes: asset.bytes
        });
        return {
          id: media2.id,
          url: media2.url,
          publicId: media2.publicId,
          resourceType: media2.resourceType,
          type: media2.type,
          format: media2.format,
          width: media2.width,
          height: media2.height,
          bytes: media2.bytes,
          createdAt: media2.createdAt
        };
      } catch (err) {
        logger.error("Cloudinary upload failed, falling back to local storage", {
          error: err instanceof Error ? err.message : err
        });
      }
    }
    const extension = EXT_BY_MIME[file.mimetype] ?? "bin";
    const filename = `${(0, import_node_crypto.randomUUID)()}.${extension}`;
    const relativePath = `${env.UPLOAD_DIR}/${filename}`;
    const absolutePath = import_node_path.default.resolve(process.cwd(), relativePath);
    try {
      await (0, import_promises.mkdir)(import_node_path.default.dirname(absolutePath), { recursive: true });
      await (0, import_promises.writeFile)(absolutePath, file.buffer);
    } catch (err) {
      logger.error("Failed to persist uploaded file", { error: err instanceof Error ? err.message : err });
      throw new AppError("Upload failed", HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }
    const media = await mediaRepository.create({
      uploadedBy,
      url: relativePath,
      resourceType: "image",
      type: purpose,
      format: extension,
      bytes: file.size
    });
    return {
      id: media.id,
      url: media.url,
      publicId: media.publicId,
      resourceType: media.resourceType,
      type: media.type,
      format: media.format,
      width: media.width,
      height: media.height,
      bytes: media.bytes,
      createdAt: media.createdAt
    };
  },
  /** Marks media as deleted (owner or admin); also removes Cloudinary assets. */
  async remove(id, userId, isAdmin = false) {
    const removed = await mediaRepository.remove(id, userId, isAdmin);
    if (!removed) {
      throw new AppError("Media not found", HTTP_STATUS.NOT_FOUND);
    }
    if (removed.publicId) {
      await cloudinaryService.remove(removed.publicId, removed.resourceType ?? "image");
    }
  }
};

// src/services/user.service.ts
function toCurrentUser(user) {
  if (!user) {
    throw new Error("Cannot map an empty user");
  }
  const profile = user.profile ? {
    username: user.profile.username,
    displayName: user.profile.displayName,
    avatarMediaId: user.profile.avatarMediaId,
    bio: user.profile.bio,
    name: user.profile.displayName ?? null,
    profileImage: user.profile.avatarMedia?.url ?? null
  } : null;
  return {
    id: user.id,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile,
    roles: user.userRoles.map((ur) => ur.role.name)
  };
}
function toListItem2(user) {
  return {
    id: user.id,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile: user.profile,
    roles: user.userRoles.map((ur) => ur.role.name)
  };
}
var UserService = class {
  /** Current user (profile + roles) for the authenticated caller. */
  async getMe(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }
    return toCurrentUser(user);
  }
  /** Updates the caller's own public profile; username conflicts return 409. */
  async updateMe(input) {
    if (input.username) {
      const existing = await userRepository.findProfileByUsername(input.username);
      if (existing && existing.userId !== input.userId) {
        throw new AppError("This username is already taken", HTTP_STATUS.CONFLICT);
      }
    }
    const normalizedEmail = input.email?.trim().toLowerCase();
    const emailChanged = Boolean(normalizedEmail);
    if (normalizedEmail) {
      const existingEmail = await userRepository.findByEmailWithCredentials(normalizedEmail);
      if (existingEmail && existingEmail.id !== input.userId && !existingEmail.deletedAt) {
        throw new AppError("This email is already in use", HTTP_STATUS.CONFLICT);
      }
      if (!existingEmail || existingEmail.email !== normalizedEmail) {
        await userRepository.updateEmail(input.userId, normalizedEmail);
        await auditService.log({
          userId: input.userId,
          action: "USER_EMAIL_CHANGED",
          resourceType: "User",
          resourceId: input.userId,
          metadata: { email: normalizedEmail, verificationRequired: true }
        });
      }
    }
    const displayName = input.displayName !== void 0 ? input.displayName : input.name;
    const profileData = {
      username: input.username,
      ...displayName !== void 0 ? { displayName } : {},
      bio: input.bio,
      websiteUrl: input.websiteUrl,
      location: input.location,
      avatarMediaId: input.avatarMediaId
    };
    const hasProfileChanges = Object.values(profileData).some((v) => v !== void 0);
    if (hasProfileChanges) {
      try {
        await userRepository.updateProfile(input.userId, profileData);
      } catch (err) {
        if (err instanceof prismaNamespace_exports.PrismaClientKnownRequestError) {
          if (err.code === "P2002") {
            throw new AppError("This username is already taken", HTTP_STATUS.CONFLICT);
          }
          if (err.code === "P2003") {
            throw new AppError("Avatar media does not exist", HTTP_STATUS.BAD_REQUEST);
          }
        }
        throw err;
      }
    }
    if (emailChanged || hasProfileChanges) {
      await auditService.log({
        userId: input.userId,
        action: "USER_PROFILE_UPDATED",
        resourceType: "User",
        resourceId: input.userId,
        metadata: {
          emailChanged,
          fields: Object.keys(input).filter((k) => k !== "userId")
        }
      });
      appEvents.emit(USER_EVENTS.PROFILE_UPDATED, { userId: input.userId });
    }
    return this.getMe(input.userId);
  }
  /** Public profile by user id or username. Never leaks the email address. */
  async getPublicProfile(identifier) {
    const profile = await userRepository.findPublicByIdentity(identifier);
    if (!profile) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    return {
      id: profile.userId,
      username: profile.username,
      displayName: profile.displayName,
      bio: profile.bio,
      websiteUrl: profile.websiteUrl,
      location: profile.location,
      avatarMediaId: profile.avatarMediaId,
      profileImage: profile.avatarMedia?.url ?? null,
      createdAt: profile.createdAt,
      roles: profile.user.userRoles.map((ur) => ur.role.name)
    };
  }
  /** Admin-only paginated user list. */
  async listUsers(query) {
    const { total, items } = await userRepository.listUsers(query);
    return {
      items: items.map(toListItem2),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit)
      }
    };
  }
  /** Admin edits to a user: roles, activation status, email verification. */
  async updateUser(input) {
    const target = await userRepository.findCredentialsById(input.targetUserId);
    if (!target || target.deletedAt) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    if (input.targetUserId === input.actorUserId) {
      if (input.isActive === false) {
        throw new AppError("You cannot deactivate your own account", HTTP_STATUS.BAD_REQUEST);
      }
      if (input.roles) {
        throw new AppError("You cannot change your own roles", HTTP_STATUS.BAD_REQUEST);
      }
    }
    if (input.roles) {
      const exist = await userRepository.roleNamesExist(input.roles);
      if (!exist) {
        throw new AppError("One or more roles do not exist", HTTP_STATUS.BAD_REQUEST);
      }
      const isRemovingAdmin = !input.roles.includes(USER_ROLES.ADMIN) && (await userRepository.getRoleNames(input.targetUserId)).includes(USER_ROLES.ADMIN);
      if (isRemovingAdmin) {
        const remaining = await userRepository.countActiveAdminsExcluding(input.targetUserId);
        if (remaining < 1) {
          throw new AppError("Cannot remove the last administrator", HTTP_STATUS.BAD_REQUEST);
        }
      }
      await userRepository.setRoles(input.targetUserId, input.roles);
      appEvents.emit(USER_EVENTS.ROLES_CHANGED, {
        userId: input.targetUserId,
        roles: input.roles,
        actorUserId: input.actorUserId
      });
    }
    if (input.isActive !== void 0 || input.isEmailVerified !== void 0) {
      await userRepository.updateById(input.targetUserId, {
        ...input.isActive !== void 0 ? { isActive: input.isActive } : {},
        ...input.isEmailVerified !== void 0 ? { isEmailVerified: input.isEmailVerified } : {}
      });
      appEvents.emit(USER_EVENTS.STATUS_CHANGED, {
        userId: input.targetUserId,
        actorUserId: input.actorUserId,
        isActive: input.isActive,
        isEmailVerified: input.isEmailVerified
      });
    }
    const updated = await userRepository.findByIdForAdmin(input.targetUserId);
    if (!updated) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    return toListItem2(updated);
  }
  /** Admin soft-delete: account hidden, all sessions revoked immediately. */
  async softDeleteUser(targetUserId, actorUserId) {
    if (targetUserId === actorUserId) {
      throw new AppError("You cannot delete your own account", HTTP_STATUS.BAD_REQUEST);
    }
    const target = await userRepository.findCredentialsById(targetUserId);
    if (!target || target.deletedAt) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    const isAdmin = (await userRepository.getRoleNames(targetUserId)).includes(USER_ROLES.ADMIN);
    if (isAdmin) {
      const remaining = await userRepository.countActiveAdminsExcluding(targetUserId);
      if (remaining < 1) {
        throw new AppError("Cannot delete the last administrator", HTTP_STATUS.BAD_REQUEST);
      }
    }
    await userRepository.softDelete(targetUserId);
    await sessionRepository.revokeAllByUserId(targetUserId);
    appEvents.emit(USER_EVENTS.DELETED, { userId: targetUserId, actorUserId });
  }
  /**
   * Self-service account deletion: hides the account and revokes every session.
   * The caller's own account is the only target allowed here.
   */
  async selfDelete(userId) {
    const target = await userRepository.findCredentialsById(userId);
    if (!target || target.deletedAt) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }
    await userRepository.selfDelete(userId);
    await sessionRepository.revokeAllByUserId(userId);
    appEvents.emit(USER_EVENTS.DELETED, { userId, actorUserId: userId });
  }
  /** Updates only the avatar media reference on the caller's profile. */
  async updateAvatar(userId, avatarMediaId) {
    try {
      await userRepository.updateProfile(userId, { avatarMediaId });
    } catch (err) {
      if (err instanceof prismaNamespace_exports.PrismaClientKnownRequestError && err.code === "P2003") {
        throw new AppError("Avatar media does not exist", HTTP_STATUS.BAD_REQUEST);
      }
      throw err;
    }
    appEvents.emit(USER_EVENTS.PROFILE_UPDATED, { userId });
    return this.getMe(userId);
  }
  /**
   * Uploads a new profile image, attaches it to the caller's profile and then
   * garbage-collects the previous avatar when the caller still owns it.
   */
  async updateProfileImage(userId, file) {
    const current = await userRepository.findById(userId);
    const previousAvatarId = current?.profile?.avatarMediaId ?? null;
    const media = await uploadService.store(file, userId, { purpose: "PROFILE_IMAGE" });
    try {
      await userRepository.updateProfile(userId, { avatarMediaId: media.id });
    } catch (err) {
      if (err instanceof prismaNamespace_exports.PrismaClientKnownRequestError && err.code === "P2003") {
        throw new AppError("Profile image could not be attached", HTTP_STATUS.BAD_REQUEST);
      }
      throw err;
    }
    await auditService.log({
      userId,
      action: "USER_PROFILE_IMAGE_UPDATED",
      resourceType: "Media",
      resourceId: media.id,
      metadata: { format: media.format }
    });
    if (previousAvatarId && previousAvatarId !== media.id) {
      try {
        if (await mediaRepository.owns(previousAvatarId, userId)) {
          await uploadService.remove(previousAvatarId, userId, false);
        }
      } catch {
      }
    }
    appEvents.emit(USER_EVENTS.PROFILE_UPDATED, { userId });
    return this.getMe(userId);
  }
  /** Changes the caller's own password (delegates to AuthService) and audits it. */
  async changeMyPassword(userId, currentPassword, newPassword, currentSessionId) {
    await authService.changePassword({ userId, currentPassword, newPassword, currentSessionId });
    await auditService.log({
      userId,
      action: "USER_PASSWORD_CHANGED",
      resourceType: "User",
      resourceId: userId
    });
  }
  /** Published stories by a user id or username (public). */
  async listUserStories(identifier, page, limit) {
    const { total, items } = await storyRepository.listByUserIdentifier(identifier, page, limit);
    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
  /** Public list of authors (users with the AUTHOR role). */
  async listAuthors(page, limit) {
    const { total, items } = await userRepository.listAuthors(page, limit);
    return {
      items: items.map((u) => ({
        id: u.id,
        username: u.profile?.username ?? null,
        displayName: u.profile?.displayName ?? null,
        avatarMediaId: u.profile?.avatarMediaId ?? null,
        bio: u.profile?.bio ?? null,
        publishedStoryCount: u._count.authoredStories
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
  /** Keyword search across authors (username / display name). */
  async searchAuthors(q, page, limit) {
    const { total, items } = await userRepository.searchAuthors(q, page, limit);
    return {
      items: items.map((u) => ({
        id: u.id,
        username: u.profile?.username ?? null,
        displayName: u.profile?.displayName ?? null,
        avatarMediaId: u.profile?.avatarMediaId ?? null,
        bio: u.profile?.bio ?? null,
        publishedStoryCount: u._count.authoredStories
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
};
var userService = new UserService();

// src/controllers/author.controller.ts
function paramId3(req) {
  return req.params.id;
}
function viewer(req) {
  return req.user ?? null;
}
var authorController = {
  /** GET /authors — all authors (users holding the AUTHOR role). */
  list: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await userService.listAuthors(page, limit);
    sendSuccess(res, "Authors retrieved", result);
  }),
  /** GET /authors/:id — public author profile. */
  get: asyncHandler(async (req, res) => {
    const profile = await userService.getPublicProfile(paramId3(req));
    sendSuccess(res, "Author profile", { profile });
  }),
  /** GET /authors/:id/stories — the author's published stories. */
  stories: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await storyService.listByUserIdentifier(paramId3(req), page, limit);
    sendSuccess(res, "Author stories", result);
  }),
  /** GET /authors/:id/followers — who follows this author. */
  followers: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await followService.listFollowers(paramId3(req), page, limit);
    sendSuccess(res, "Author followers", result);
  }),
  /** GET /authors/:id/following — who this author follows. */
  following: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await followService.listFollowing(paramId3(req), page, limit);
    sendSuccess(res, "Author following", result);
  }),
  /** GET /authors/:id/follow-stats — counts + whether the viewer follows. */
  followStats: asyncHandler(async (req, res) => {
    const result = await followService.getFollowStats(paramId3(req), viewer(req));
    sendSuccess(res, "Follow stats", result);
  })
};

// src/middleware/optionalAuth.ts
var optionalAuth = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    next();
    return;
  }
  try {
    const payload = verifyAccessToken(header.slice("Bearer ".length));
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        isActive: true,
        deletedAt: true,
        profile: { select: { username: true, displayName: true, avatarMediaId: true } },
        userRoles: { select: { role: { select: { name: true } } } }
      }
    });
    if (!user || user.deletedAt || !user.isActive) {
      next();
      return;
    }
    const identity = {
      id: user.id,
      email: user.email,
      roles: user.userRoles.map((ur) => ur.role.name),
      sessionId: payload[SESSION_ID_CLAIM] ?? null
    };
    req.user = identity;
    next();
  } catch {
    next();
  }
};

// src/validators/follow.ts
var import_zod11 = require("zod");
var userIdentifierParamsSchema = import_zod11.z.object({
  id: import_zod11.z.string().trim().min(1, "Identifier is required").max(50)
});
var followTargetParamsSchema = import_zod11.z.object({
  id: import_zod11.z.string().trim().min(1, "Identifier is required").max(50)
});

// src/routes/v1/author.routes.ts
var router4 = (0, import_express4.Router)();
router4.get("/", validate(paginationQuerySchema, "query"), authorController.list);
router4.get("/:id", validate(publicIdentifierParamsSchema, "params"), authorController.get);
router4.get(
  "/:id/stories",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  authorController.stories
);
router4.get(
  "/:id/followers",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  authorController.followers
);
router4.get(
  "/:id/following",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  authorController.following
);
router4.get(
  "/:id/follow-stats",
  optionalAuth,
  validate(followTargetParamsSchema, "params"),
  authorController.followStats
);
var author_routes_default = router4;

// src/routes/v1/catalog.routes.ts
var import_express5 = require("express");

// src/controllers/catalog.controller.ts
function params(req) {
  return req.params;
}
var catalogController = {
  /** GET /categories — all categories with story counts. */
  listCategories: asyncHandler(async (_req, res) => {
    const items = await catalogService.listCategories();
    sendSuccess(res, "Categories retrieved", { items });
  }),
  /** GET /categories/:identifier — category + its published stories. */
  categoryStories: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await catalogService.categoryStories(params(req).identifier, page, limit);
    sendSuccess(res, "Category stories", result);
  }),
  /** GET /categories/:categorySlug/:subcategorySlug — subcategory + its published stories. */
  subcategoryStories: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const { categorySlug, subcategorySlug } = req.params;
    const result = await catalogService.subcategoryStories(categorySlug, subcategorySlug, page, limit);
    sendSuccess(res, "Subcategory stories", result);
  }),
  /** POST /categories (ADMIN) */
  createCategory: asyncHandler(async (req, res) => {
    const category = await catalogService.createCategory(req.body);
    sendCreated(res, "Category created", { category });
  }),
  /** PATCH /categories/:id (ADMIN) */
  updateCategory: asyncHandler(async (req, res) => {
    const category = await catalogService.updateCategory(params(req).id, req.body);
    sendSuccess(res, "Category updated", { category });
  }),
  /** DELETE /categories/:id (ADMIN) */
  removeCategory: asyncHandler(async (req, res) => {
    await catalogService.removeCategory(params(req).id);
    sendNoContent(res);
  }),
  /** GET /tags — all tags with story counts. */
  listTags: asyncHandler(async (req, res) => {
    const limit = req.validatedQuery.limit ?? 50;
    const items = await catalogService.listTags(limit);
    sendSuccess(res, "Tags retrieved", { items });
  }),
  /** GET /tags/search — tag name autocomplete. */
  searchTags: asyncHandler(async (req, res) => {
    const { q, limit } = req.validatedQuery;
    const items = await catalogService.searchTags(q ?? "", limit);
    sendSuccess(res, "Tags found", { items });
  }),
  /** GET /tags/:identifier — tag + its published stories. */
  tagStories: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await catalogService.tagStories(params(req).identifier, page, limit);
    sendSuccess(res, "Tag stories", result);
  }),
  /** POST /tags (ADMIN) */
  createTag: asyncHandler(async (req, res) => {
    const tag = await catalogService.createTag(req.body);
    sendCreated(res, "Tag created", { tag });
  }),
  /** PATCH /tags/:id (ADMIN) */
  updateTag: asyncHandler(async (req, res) => {
    const tag = await catalogService.updateTag(params(req).id, req.body);
    sendSuccess(res, "Tag updated", { tag });
  }),
  /** DELETE /tags/:id (ADMIN) */
  removeTag: asyncHandler(async (req, res) => {
    await catalogService.removeTag(params(req).id);
    sendNoContent(res);
  })
};

// src/validators/catalog.ts
var import_zod12 = require("zod");
var catalogIdentifierParamsSchema = import_zod12.z.object({
  identifier: import_zod12.z.string().trim().min(1, "Identifier is required").max(300)
});
var categorySubcategoryParamsSchema = import_zod12.z.object({
  categorySlug: import_zod12.z.string().trim().min(1).max(100),
  subcategorySlug: import_zod12.z.string().trim().min(1).max(100)
});
var parentIdField = import_zod12.z.union([import_zod12.z.literal("").transform(() => null), import_zod12.z.string().trim().min(1).max(100).optional()]).optional();
var iconField = import_zod12.z.union([import_zod12.z.literal("").transform(() => null), import_zod12.z.string().trim().max(64).optional()]).optional();
var createCategorySchema = import_zod12.z.object({
  name: import_zod12.z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
  slug: import_zod12.z.string().trim().min(1).max(100).optional(),
  description: import_zod12.z.union([import_zod12.z.literal("").transform(() => null), import_zod12.z.string().trim().max(2e3).optional()]).optional(),
  parentId: parentIdField,
  icon: iconField
});
var updateCategorySchema = import_zod12.z.object({
  name: import_zod12.z.string().trim().min(1).max(80).optional(),
  slug: import_zod12.z.string().trim().min(1).max(100).optional(),
  description: import_zod12.z.union([import_zod12.z.literal("").transform(() => null), import_zod12.z.string().trim().max(2e3).optional()]).optional(),
  parentId: parentIdField,
  icon: iconField
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var createTagSchema = import_zod12.z.object({
  name: import_zod12.z.string().trim().min(1, "Name is required").max(50, "Name is too long"),
  slug: import_zod12.z.string().trim().min(1).max(60).optional()
});
var updateTagSchema = import_zod12.z.object({
  name: import_zod12.z.string().trim().min(1).max(50).optional(),
  slug: import_zod12.z.string().trim().min(1).max(60).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var tagsQuerySchema = import_zod12.z.object({
  q: import_zod12.z.string().trim().min(1).max(50).optional(),
  limit: import_zod12.z.coerce.number().int().min(1).max(100).default(20)
});
var idParamsSchema = import_zod12.z.object({ id: uuidSchema });

// src/routes/v1/catalog.routes.ts
var router5 = (0, import_express5.Router)();
router5.get("/categories", catalogController.listCategories);
router5.post(
  "/categories",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(createCategorySchema),
  catalogController.createCategory
);
router5.get(
  "/categories/:categorySlug/:subcategorySlug",
  validate(categorySubcategoryParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  catalogController.subcategoryStories
);
router5.get(
  "/categories/:identifier",
  validate(catalogIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  catalogController.categoryStories
);
router5.patch(
  "/categories/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  validate(updateCategorySchema),
  catalogController.updateCategory
);
router5.delete(
  "/categories/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  catalogController.removeCategory
);
router5.get("/tags", validate(tagsQuerySchema, "query"), catalogController.listTags);
router5.post(
  "/tags",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(createTagSchema),
  catalogController.createTag
);
router5.get("/tags/search", validate(tagsQuerySchema, "query"), catalogController.searchTags);
router5.get(
  "/tags/:identifier",
  validate(catalogIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  catalogController.tagStories
);
router5.patch(
  "/tags/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  validate(updateTagSchema),
  catalogController.updateTag
);
router5.delete(
  "/tags/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(idParamsSchema, "params"),
  catalogController.removeTag
);
var catalog_routes_default = router5;

// src/routes/v1/bookmark.routes.ts
var import_express6 = require("express");

// src/repositories/history.repository.ts
var historyRepository = {
  /** The current user's reading history, newest first. */
  async listForUser(userId, page, limit) {
    const where = { userId };
    const [total, items] = await Promise.all([
      prisma.readingHistory.count({ where }),
      prisma.readingHistory.findMany({
        where,
        orderBy: { lastReadAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          progressPercent: true,
          readCount: true,
          lastReadAt: true,
          createdAt: true,
          story: {
            select: {
              id: true,
              title: true,
              slug: true,
              excerpt: true,
              cover: { select: { url: true } },
              publishedAt: true,
              likeCount: true,
              viewCount: true,
              author: {
                select: {
                  id: true,
                  profile: { select: { username: true, displayName: true, avatarMediaId: true } }
                }
              }
            }
          }
        }
      })
    ]);
    return { total, items };
  },
  /** Upserts a history row. `readCount` increments only on first touch per day. */
  async upsert(userId, storyId, progressPercent) {
    const existing = await prisma.readingHistory.findUnique({
      where: { userId_storyId: { userId, storyId } },
      select: { id: true, lastReadAt: true, readCount: true }
    });
    const today = /* @__PURE__ */ new Date();
    const sameDay = existing && existing.lastReadAt.getFullYear() === today.getFullYear() && existing.lastReadAt.getMonth() === today.getMonth() && existing.lastReadAt.getDate() === today.getDate();
    return prisma.readingHistory.upsert({
      where: { userId_storyId: { userId, storyId } },
      update: {
        progressPercent,
        lastReadAt: today,
        ...sameDay ? {} : { readCount: { increment: 1 } }
      },
      create: { userId, storyId, progressPercent },
      select: { id: true, progressPercent: true, readCount: true, lastReadAt: true }
    });
  },
  /** Removes a history row (scoped to the owner). */
  remove(id, userId) {
    return prisma.readingHistory.deleteMany({ where: { id, userId } });
  },
  /** Removes every history row for a user. */
  clear(userId) {
    return prisma.readingHistory.deleteMany({ where: { userId } });
  }
};

// src/services/history.service.ts
var historyService = {
  async listForUser(userId, page, limit) {
    const { total, items } = await historyRepository.listForUser(userId, page, limit);
    return {
      items: items.map((row) => ({
        id: row.id,
        progress: row.progressPercent,
        lastReadAt: row.lastReadAt,
        createdAt: row.createdAt,
        story: row.story
      })),
      pagination: paginationMeta(page, limit, total)
    };
  },
  /** Records reading progress; increments the daily count when the same story is reopened the same day. */
  async record(userId, storyId, progressPercent) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const clamped = Math.max(0, Math.min(100, Math.floor(progressPercent)));
    return historyRepository.upsert(userId, story.id, clamped);
  },
  async remove(entryId, userId) {
    const result = await historyRepository.remove(entryId, userId);
    if (result.count === 0) {
      throw new AppError("History entry not found", HTTP_STATUS.NOT_FOUND);
    }
  },
  /** Clears the entire reading history for a user. */
  async clear(userId) {
    return historyRepository.clear(userId);
  }
};

// src/repositories/readingList.repository.ts
var listSelect = {
  id: true,
  userId: true,
  name: true,
  description: true,
  isPrivate: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { items: true } }
};
var readingListRepository = {
  /** The current user's reading lists. */
  listForUser(userId) {
    return prisma.readingList.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: listSelect
    });
  },
  /** A single list scoped to the owner (used by the owner's detail view). */
  findByIdForUser(id, userId) {
    return prisma.readingList.findFirst({
      where: { id, userId },
      include: {
        items: {
          orderBy: { addedAt: "desc" },
          select: {
            id: true,
            addedAt: true,
            story: {
              select: {
                id: true,
                title: true,
                slug: true,
                excerpt: true,
                cover: { select: { url: true } },
                publishedAt: true,
                likeCount: true,
                viewCount: true,
                author: {
                  select: {
                    id: true,
                    profile: { select: { username: true, displayName: true, avatarMediaId: true } }
                  }
                }
              }
            }
          }
        }
      }
    });
  },
  /** A public list (used by the shared/read-only view). */
  findPublic(id) {
    return prisma.readingList.findFirst({
      where: { id, isPrivate: false },
      include: {
        items: {
          orderBy: { addedAt: "desc" },
          select: { id: true, addedAt: true, story: { select: { id: true, title: true, slug: true } } }
        }
      }
    });
  },
  create(data) {
    return prisma.readingList.create({
      data: {
        userId: data.userId,
        name: data.name,
        description: data.description,
        isPrivate: data.isPrivate ?? true
      },
      select: listSelect
    });
  },
  update(id, userId, data) {
    return prisma.readingList.updateMany({
      where: { id, userId },
      data: {
        ...data.name !== void 0 ? { name: data.name } : {},
        ...data.description !== void 0 ? { description: data.description } : {},
        ...data.isPrivate !== void 0 ? { isPrivate: data.isPrivate } : {}
      }
    });
  },
  remove(id, userId) {
    return prisma.readingList.deleteMany({ where: { id, userId } });
  },
  isStoryInList(listId, storyId) {
    return prisma.readingListItem.findUnique({ where: { listId_storyId: { listId, storyId } }, select: { id: true } }).then(Boolean);
  },
  async addStory(listId, storyId) {
    await prisma.readingListItem.upsert({
      where: { listId_storyId: { listId, storyId } },
      update: {},
      create: { listId, storyId }
    });
  },
  removeStory(listId, storyId) {
    return prisma.readingListItem.deleteMany({ where: { listId, storyId } });
  }
};

// src/services/readingList.service.ts
function toSummary(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isPublic: !row.isPrivate,
    storyCount: row._count.items,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}
var readingListService = {
  async listMine(userId) {
    const lists = await readingListRepository.listForUser(userId);
    return lists.map(toSummary);
  },
  /** Owner gets their own list; otherwise only public lists are visible. */
  async get(id, actor) {
    let list = actor ? await readingListRepository.findByIdForUser(id, actor.id) : await readingListRepository.findPublic(id);
    if (!list) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    const stories = list.items.map((item) => {
      const s = item.story;
      return {
        id: s.id,
        slug: s.slug,
        title: s.title,
        excerpt: s.excerpt ?? null,
        coverImage: s.cover?.url ?? null,
        likeCount: s.likeCount ?? 0,
        viewCount: s.viewCount ?? 0,
        publishedAt: s.publishedAt ?? null,
        author: s.author
      };
    });
    return {
      id: list.id,
      name: list.name,
      description: list.description,
      isPublic: !list.isPrivate,
      createdAt: list.createdAt,
      updatedAt: list.updatedAt,
      storyCount: stories.length,
      stories
    };
  },
  async create(userId, input) {
    const row = await readingListRepository.create({
      userId,
      name: input.name,
      description: input.description ?? null,
      isPrivate: input.isPublic === true ? false : true
    });
    return toSummary(row);
  },
  async update(id, userId, input) {
    const existing = await readingListRepository.findByIdForUser(id, userId);
    if (!existing) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    await readingListRepository.update(id, userId, {
      ...input.name !== void 0 ? { name: input.name } : {},
      ...input.description !== void 0 ? { description: input.description } : {},
      ...input.isPublic !== void 0 ? { isPrivate: !input.isPublic } : {}
    });
    const updated = await readingListRepository.findByIdForUser(id, userId);
    return updated;
  },
  async remove(id, userId) {
    const result = await readingListRepository.remove(id, userId);
    if (result.count === 0) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
  },
  async addStory(listId, storyId, userId) {
    const list = await readingListRepository.findByIdForUser(listId, userId);
    if (!list) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (await readingListRepository.isStoryInList(listId, story.id)) {
      return { added: false, inList: true };
    }
    await readingListRepository.addStory(listId, story.id);
    return { added: true, inList: true };
  },
  async removeStory(listId, storyId, userId) {
    const list = await readingListRepository.findByIdForUser(listId, userId);
    if (!list) {
      throw new AppError("Reading list not found", HTTP_STATUS.NOT_FOUND);
    }
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const removed = await readingListRepository.removeStory(listId, story.id);
    return { removed: removed.count > 0 };
  }
};

// src/controllers/library.controller.ts
function params2(req) {
  return req.params;
}
var libraryController = {
  /** GET /library/saved — the caller's bookmarked stories. */
  saved: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await storyService.listBookmarked(req.user.id, page, limit);
    sendSuccess(res, "Saved stories", result);
  }),
  /** GET /library/history — the caller's reading history. */
  history: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await historyService.listForUser(req.user.id, page, limit);
    sendSuccess(res, "Reading history", result);
  }),
  /** DELETE /library/history — clear all history. */
  clearHistory: asyncHandler(async (_req, res) => {
    await historyService.clear(_req.user.id);
    sendNoContent(res);
  }),
  /** DELETE /library/history/:id — remove one history entry. */
  removeHistory: asyncHandler(async (req, res) => {
    await historyService.remove(params2(req).id, req.user.id);
    sendNoContent(res);
  }),
  /** POST /library/progress — record reading progress. */
  progress: asyncHandler(async (req, res) => {
    const { storyId, progress } = req.body;
    const entry = await historyService.record(req.user.id, storyId, progress);
    sendSuccess(res, "Progress saved", { entry });
  }),
  /** GET /library/lists — the caller's reading lists. */
  lists: asyncHandler(async (_req, res) => {
    const items = await readingListService.listMine(_req.user.id);
    sendSuccess(res, "Reading lists", { items });
  }),
  /** POST /library/lists — create a reading list. */
  createList: asyncHandler(async (req, res) => {
    const list = await readingListService.create(req.user.id, req.body);
    sendCreated(res, "Reading list created", { list });
  }),
  /** GET /library/lists/:id — a reading list (owner or public). */
  getList: asyncHandler(async (req, res) => {
    const list = await readingListService.get(params2(req).id, req.user ?? null);
    sendSuccess(res, "Reading list", { list });
  }),
  /** PATCH /library/lists/:id — update a reading list. */
  updateList: asyncHandler(async (req, res) => {
    const list = await readingListService.update(params2(req).id, req.user.id, req.body);
    sendSuccess(res, "Reading list updated", { list });
  }),
  /** DELETE /library/lists/:id — delete a reading list. */
  removeList: asyncHandler(async (req, res) => {
    await readingListService.remove(params2(req).id, req.user.id);
    sendNoContent(res);
  }),
  /** POST /library/lists/:id/stories/:storyId — add a story to a list. */
  addToList: asyncHandler(async (req, res) => {
    const result = await readingListService.addStory(params2(req).id, params2(req).storyId, req.user.id);
    sendSuccess(res, "Story added to list", result);
  }),
  /** DELETE /library/lists/:id/stories/:storyId — remove a story from a list. */
  removeFromList: asyncHandler(async (req, res) => {
    const result = await readingListService.removeStory(params2(req).id, params2(req).storyId, req.user.id);
    sendSuccess(res, "Story removed from list", result);
  })
};

// src/controllers/story.controller.ts
function paramId4(req) {
  return req.params.id;
}
function viewer2(req) {
  return req.user ?? null;
}
var storyController = {
  /** GET /stories — published stories with search + filters. */
  list: asyncHandler(async (req, res) => {
    const result = await storyService.listPublished(req.validatedQuery);
    sendSuccess(res, "Stories retrieved", result);
  }),
  /**
   * POST /stories — create + publish a story in one request.
   *
   * WRITER (AUTHOR) and ADMIN both create stories that are immediately
   * PUBLISHED; there is no separate draft-then-publish step. `status` and
   * `scheduledFor` from the client are ignored so the caller can never
   * control the lifecycle — the author is taken from the session.
   */
  create: asyncHandler(async (req, res) => {
    const { scheduledFor: _ignored, status: _ignoredStatus, ...input } = req.body;
    const story = await storyService.createStory({
      ...input,
      authorId: req.user.id,
      status: "PUBLISHED",
      scheduledFor: null
    });
    sendCreated(res, "Story created", { story });
  }),
  /** GET /stories/trending */
  trending: asyncHandler(async (req, res) => {
    const limit = req.validatedQuery.limit;
    const items = await storyService.listTrending(limit);
    sendSuccess(res, "Trending stories", { items });
  }),
  /** GET /stories/latest */
  latest: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await storyService.listLatest(page, limit);
    sendSuccess(res, "Latest stories", result);
  }),
  /** GET /stories/featured */
  featured: asyncHandler(async (req, res) => {
    const limit = req.validatedQuery.limit;
    const items = await storyService.listFeatured(limit);
    sendSuccess(res, "Featured stories", { items });
  }),
  /** GET /stories/recommended — personalised when authenticated. */
  recommended: asyncHandler(async (req, res) => {
    const limit = req.validatedQuery.limit;
    const items = await storyService.listRecommended(limit, viewer2(req));
    sendSuccess(res, "Recommended stories", { items });
  }),
  /** GET /stories/mine — the caller's own stories (any status). */
  mine: asyncHandler(async (req, res) => {
    const result = await storyService.listMine(req.user.id, req.validatedQuery);
    sendSuccess(res, "My stories", result);
  }),
  /** GET /stories/:id — story detail by id or slug. */
  get: asyncHandler(async (req, res) => {
    const story = await storyService.getStory(paramId4(req), viewer2(req));
    sendSuccess(res, "Story retrieved", { story });
  }),
  /** PATCH /stories/:id — update own story (author or moderator). */
  update: asyncHandler(async (req, res) => {
    const story = await storyService.updateStory(paramId4(req), req.body, req.user);
    sendSuccess(res, "Story updated", { story });
  }),
  /** DELETE /stories/:id — soft-delete own story. */
  remove: asyncHandler(async (req, res) => {
    await storyService.deleteStory(paramId4(req), req.user);
    sendNoContent(res);
  }),
  /**
   * POST /stories/:id/publish — publish a story (or schedule it).
   *
   * Defensive by design: Express 5 leaves `req.body` undefined when no JSON
   * body was sent, and an unparseable `scheduledAt` must never reach Prisma
   * (it would surface as a confusing 400). Both cases are normalised here.
   */
  publish: asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    let scheduledAt = null;
    if (typeof body.scheduledAt === "string" && body.scheduledAt.trim() !== "") {
      const parsed2 = new Date(body.scheduledAt);
      if (Number.isNaN(parsed2.getTime())) {
        throw new AppError("scheduledAt must be a valid date", HTTP_STATUS.BAD_REQUEST);
      }
      scheduledAt = parsed2;
    }
    const story = await storyService.publishStory(paramId4(req), req.user, scheduledAt);
    sendSuccess(res, "Story published", { story });
  }),
  /** POST /stories/:id/submit — publish the story instantly (no review). */
  submitForReview: asyncHandler(async (req, res) => {
    const story = await storyService.submitForReview(paramId4(req), req.user);
    sendSuccess(res, "Story published", { story });
  }),
  /** POST /stories/:id/unpublish — unpublish a story (author or staff). */
  unpublish: asyncHandler(async (req, res) => {
    const story = await storyService.unpublishStory(paramId4(req), req.user);
    sendSuccess(res, "Story unpublished", { story });
  }),
  /** POST /stories/:id/report — report a story. */
  report: asyncHandler(async (req, res) => {
    const { reason, description } = req.body;
    const report = await storyService.reportStory(paramId4(req), req.user.id, reason, description);
    sendCreated(res, "Story reported", { report });
  }),
  /** POST /stories/:id/like — idempotent like. */
  like: asyncHandler(async (req, res) => {
    const result = await storyService.toggleLike(paramId4(req), req.user.id);
    sendSuccess(res, "Like toggled", result);
  }),
  /** DELETE /stories/:id/like — idempotent unlike. */
  unlike: asyncHandler(async (req, res) => {
    const result = await storyService.unlikeStory(paramId4(req), req.user.id);
    sendSuccess(res, "Unliked", result);
  }),
  /** GET /stories/:id/likes — users who liked a story. */
  likes: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await storyService.listStoryLikes(paramId4(req), page, limit);
    sendSuccess(res, "Story likes", result);
  }),
  /** POST /stories/:id/bookmark — idempotent bookmark. */
  bookmark: asyncHandler(async (req, res) => {
    const result = await storyService.bookmarkStory(paramId4(req), req.user.id);
    sendSuccess(res, "Story bookmarked", result);
  }),
  /** DELETE /stories/:id/bookmark — idempotent unbookmark. */
  unbookmark: asyncHandler(async (req, res) => {
    const result = await storyService.unbookmarkStory(paramId4(req), req.user.id);
    sendSuccess(res, "Story unbookmarked", result);
  }),
  /** GET /stories/:id/recommended — stories related to a story. */
  recommendedForStory: asyncHandler(async (req, res) => {
    const limit = req.validatedQuery.limit;
    const items = await storyService.listRecommendedForStory(paramId4(req), limit);
    sendSuccess(res, "Recommended stories", { items });
  }),
  /** POST /stories/:id/hide — hide or un-hide a story (MODERATOR/ADMIN). */
  moderate: asyncHandler(async (req, res) => {
    const { isHidden } = req.body;
    const result = await storyService.moderateStory(paramId4(req), req.user.id, isHidden);
    sendSuccess(res, "Story moderation updated", result);
  })
};

// src/validators/story.ts
var import_zod13 = require("zod");
var storyIdentifierSchema = import_zod13.z.object({
  id: import_zod13.z.union([uuidSchema, import_zod13.z.string().trim().min(1, "Identifier is required").max(300)]).transform((v) => typeof v === "string" && v.includes("-") && /^[0-9a-f-]{36}$/i.test(v) ? v : v)
});
var storyIdParamsSchema2 = import_zod13.z.object({ id: uuidSchema });
var STATUS_ENUM = import_zod13.z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]);
var VISIBILITY_ENUM = import_zod13.z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]);
var STORY_STATUS_QUERY_ENUM = import_zod13.z.enum([
  "DRAFT",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED"
]);
var categoryRefSchema = import_zod13.z.string().trim().min(1).max(100);
var createStorySchema = import_zod13.z.object({
  title: import_zod13.z.string().trim().min(1, "Title is required").max(255, "Title is too long"),
  subtitle: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), import_zod13.z.string().trim().max(500, "Subtitle is too long")]).optional(),
  content: import_zod13.z.string().min(1, "Content is required").max(1e5, "Story is too long"),
  excerpt: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), import_zod13.z.string().trim().max(1e3, "Excerpt is too long")]).optional(),
  coverMediaId: import_zod13.z.union([uuidSchema, import_zod13.z.literal("").transform(() => null)]).refine((v) => v !== null, {
    message: "A cover image is required to create a story",
    path: ["coverMediaId"]
  }),
  status: STATUS_ENUM.default("DRAFT"),
  visibility: VISIBILITY_ENUM.default("PUBLIC"),
  scheduledFor: import_zod13.z.union([import_zod13.z.coerce.date(), import_zod13.z.null()]).optional(),
  categoryId: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), categoryRefSchema]).optional(),
  subcategoryId: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), categoryRefSchema]).optional(),
  categoryIds: import_zod13.z.array(categoryRefSchema).max(20, "Too many categories").optional(),
  tagIds: import_zod13.z.array(uuidSchema).max(30, "Too many tags").optional()
}).refine((data) => data.status !== "SCHEDULED" || Boolean(data.scheduledFor), {
  message: "scheduledFor is required when status is SCHEDULED",
  path: ["scheduledFor"]
});
var updateStorySchema = import_zod13.z.object({
  title: import_zod13.z.string().trim().min(1).max(255).optional(),
  subtitle: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), import_zod13.z.string().trim().max(500).optional()]).optional(),
  content: import_zod13.z.string().min(1).max(1e5).optional(),
  excerpt: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), import_zod13.z.string().trim().max(1e3).optional()]).optional(),
  coverMediaId: import_zod13.z.union([uuidSchema, import_zod13.z.literal("").transform(() => null)]).optional(),
  visibility: VISIBILITY_ENUM.optional(),
  categoryId: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), categoryRefSchema]).optional(),
  subcategoryId: import_zod13.z.union([import_zod13.z.literal("").transform(() => null), categoryRefSchema]).optional(),
  categoryIds: import_zod13.z.array(categoryRefSchema).max(20).optional(),
  tagIds: import_zod13.z.array(uuidSchema).max(30).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var listStoriesQuerySchema = import_zod13.z.object({
  page: import_zod13.z.coerce.number().int().min(1).default(1),
  limit: import_zod13.z.coerce.number().int().min(1).max(50).default(20),
  search: import_zod13.z.string().trim().max(100).optional(),
  category: import_zod13.z.string().trim().max(100).optional(),
  subcategory: import_zod13.z.string().trim().max(100).optional(),
  tag: import_zod13.z.string().trim().max(100).optional(),
  author: import_zod13.z.string().trim().max(50).optional(),
  sortBy: import_zod13.z.enum(["newest", "oldest", "popular", "title"]).default("newest"),
  sortOrder: import_zod13.z.enum(["asc", "desc"]).optional()
});
var myStoriesQuerySchema = import_zod13.z.object({
  page: import_zod13.z.coerce.number().int().min(1).default(1),
  limit: import_zod13.z.coerce.number().int().min(1).max(50).default(20),
  status: import_zod13.z.union([STORY_STATUS_QUERY_ENUM, import_zod13.z.string().transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean))]).optional().transform((v) => {
    if (!v) return void 0;
    const list = Array.isArray(v) ? v : v.split(",").map((s) => s.trim()).filter(Boolean);
    return list.length > 0 ? list : void 0;
  })
});
var moderateStorySchema = import_zod13.z.object({
  isHidden: import_zod13.z.boolean()
});

// src/routes/v1/bookmark.routes.ts
var router6 = (0, import_express6.Router)();
router6.get(
  "/",
  authenticate,
  validate(paginationQuerySchema, "query"),
  libraryController.saved
);
router6.post(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.bookmark
);
router6.delete(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unbookmark
);
var bookmark_routes_default = router6;

// src/routes/v1/chapter.routes.ts
var import_express7 = require("express");

// src/repositories/chapter.repository.ts
var chapterSelect = {
  id: true,
  storyId: true,
  title: true,
  content: true,
  wordCount: true,
  status: true,
  publishedAt: true,
  order: true,
  createdAt: true,
  updatedAt: true
};
var chapterListSelect = {
  id: true,
  storyId: true,
  title: true,
  wordCount: true,
  status: true,
  publishedAt: true,
  order: true,
  createdAt: true,
  updatedAt: true
};
var chapterRepository = {
  /** All chapters of a story. `onlyPublished` hides drafts from the public. */
  async listByStory(storyId, onlyPublished = false, page, limit) {
    const where = {
      storyId,
      ...onlyPublished ? { status: "PUBLISHED" } : {}
    };
    const [total, items] = await Promise.all([
      prisma.chapter.count({ where }),
      prisma.chapter.findMany({
        where,
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: onlyPublished ? chapterListSelect : chapterSelect
      })
    ]);
    return { total, items };
  },
  findById(id) {
    return prisma.chapter.findUnique({
      where: { id },
      include: { story: { select: { id: true, authorId: true, title: true } } }
    });
  },
  create(data) {
    return prisma.chapter.create({ data, select: chapterSelect });
  },
  update(id, data) {
    return prisma.chapter.update({ where: { id }, data, select: chapterSelect });
  },
  remove(id) {
    return prisma.chapter.delete({ where: { id } });
  },
  setPublished(id) {
    return prisma.chapter.update({
      where: { id },
      data: { status: "PUBLISHED", publishedAt: /* @__PURE__ */ new Date() },
      select: chapterSelect
    });
  },
  /** Re-sequences sibling chapters so an in-between insert doesn't collide. */
  async maxOrder(storyId) {
    const agg = await prisma.chapter.aggregate({
      where: { storyId },
      _max: { order: true }
    });
    return agg._max.order ?? 0;
  }
};

// src/services/chapter.service.ts
function isModerator2(user) {
  return user.roles.includes("MODERATOR") || user.roles.includes("ADMIN");
}
function isOwner(chapter, actor) {
  return chapter?.story?.authorId === actor.id || isModerator2(actor);
}
var chapterService = {
  /** Public chapter list for a published story (only published chapters). */
  async listPublic(storyId, page, limit) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await chapterRepository.listByStory(story.id, true, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },
  /** Author/moderator chapter list for their own story (all statuses). */
  async listForAuthor(storyId, actor, page, limit) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (story.author.id !== actor.id && !isModerator2(actor)) {
      throw new AppError("You can only manage chapters of your own stories", HTTP_STATUS.FORBIDDEN);
    }
    const { total, items } = await chapterRepository.listByStory(story.id, false, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },
  /** A single chapter. Public reads only get published chapters. */
  async get(chapterId, actor) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    const isOwner2 = actor?.id === chapter.story?.authorId;
    const isMod = actor ? isModerator2(actor) : false;
    if (chapter.status !== "PUBLISHED" && !isOwner2 && !isMod) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    return chapter;
  },
  /** Creates the next chapter on a story the actor owns. */
  async create(storyId, actor, input) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    if (story.author.id !== actor.id && !isModerator2(actor)) {
      throw new AppError("You can only add chapters to your own stories", HTTP_STATUS.FORBIDDEN);
    }
    const order = await chapterRepository.maxOrder(story.id) + 1;
    const chapter = await chapterRepository.create({
      storyId: story.id,
      title: input.title.trim(),
      content: input.content,
      wordCount: wordCount(input.content),
      order
    });
    appEvents.emit(STORY_EVENTS.CHAPTER_ADDED, { storyId: story.id, authorId: actor.id, chapterId: chapter.id });
    return chapter;
  },
  /** Updates a chapter the actor owns. */
  async update(chapterId, actor, input) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwner(chapter, actor)) {
      throw new AppError("You can only edit your own chapters", HTTP_STATUS.FORBIDDEN);
    }
    const updated = await chapterRepository.update(chapterId, {
      ...input.title !== void 0 ? { title: input.title.trim() } : {},
      ...input.content !== void 0 ? { content: input.content, wordCount: wordCount(input.content) } : {}
    });
    appEvents.emit(STORY_EVENTS.CHAPTER_UPDATED, { chapterId, storyId: chapter.storyId, authorId: actor.id });
    return updated;
  },
  /** Publishes a chapter (author or moderator). */
  async publish(chapterId, actor) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwner(chapter, actor)) {
      throw new AppError("You can only publish your own chapters", HTTP_STATUS.FORBIDDEN);
    }
    const published = await chapterRepository.setPublished(chapterId);
    appEvents.emit(STORY_EVENTS.CHAPTER_PUBLISHED, {
      chapterId,
      storyId: chapter.storyId,
      authorId: actor.id
    });
    return published;
  },
  /** Deletes a chapter (author or moderator). */
  async remove(chapterId, actor) {
    const chapter = await chapterRepository.findById(chapterId);
    if (!chapter) {
      throw new AppError("Chapter not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwner(chapter, actor)) {
      throw new AppError("You can only delete your own chapters", HTTP_STATUS.FORBIDDEN);
    }
    await chapterRepository.remove(chapterId);
    appEvents.emit(STORY_EVENTS.CHAPTER_DELETED, {
      chapterId,
      storyId: chapter.storyId,
      authorId: actor.id
    });
  }
};

// src/controllers/chapter.controller.ts
function params3(req) {
  return req.params;
}
var chapterController = {
  /** GET /stories/:storyId/chapters — public chapter list (published only). */
  listPublic: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await chapterService.listPublic(params3(req).storyId, page, limit);
    sendSuccess(res, "Chapters retrieved", result);
  }),
  /** GET /stories/:storyId/chapters/mine — all chapters (author view). */
  listMine: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await chapterService.listForAuthor(params3(req).storyId, req.user, page, limit);
    sendSuccess(res, "Your chapters", result);
  }),
  /** GET /stories/:storyId/chapters/:id — a single chapter. */
  get: asyncHandler(async (req, res) => {
    const chapter = await chapterService.get(params3(req).id, req.user ?? null);
    sendSuccess(res, "Chapter retrieved", { chapter });
  }),
  /** POST /stories/:storyId/chapters — add a chapter (author). */
  create: asyncHandler(async (req, res) => {
    const chapter = await chapterService.create(params3(req).storyId, req.user, req.body);
    sendCreated(res, "Chapter created", { chapter });
  }),
  /** PATCH /stories/:storyId/chapters/:id — update a chapter (author). */
  update: asyncHandler(async (req, res) => {
    const chapter = await chapterService.update(params3(req).id, req.user, req.body);
    sendSuccess(res, "Chapter updated", { chapter });
  }),
  /** POST /stories/:storyId/chapters/:id/publish — publish a chapter. */
  publish: asyncHandler(async (req, res) => {
    const chapter = await chapterService.publish(params3(req).id, req.user);
    sendSuccess(res, "Chapter published", { chapter });
  }),
  /** DELETE /stories/:storyId/chapters/:id — delete a chapter. */
  remove: asyncHandler(async (req, res) => {
    await chapterService.remove(params3(req).id, req.user);
    sendNoContent(res);
  })
};

// src/validators/chapter.ts
var import_zod14 = require("zod");
var storyIdParamsSchema3 = import_zod14.z.object({ storyId: uuidSchema });
var chapterIdParamsSchema = import_zod14.z.object({ id: uuidSchema });
var createChapterSchema = import_zod14.z.object({
  title: import_zod14.z.string().trim().min(1, "Title is required").max(255, "Title is too long"),
  content: import_zod14.z.string().min(1, "Content is required").max(2e5, "Chapter is too long")
});
var updateChapterSchema = import_zod14.z.object({
  title: import_zod14.z.string().trim().min(1).max(255).optional(),
  content: import_zod14.z.string().min(1).max(2e5).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});

// src/routes/v1/chapter.routes.ts
var router7 = (0, import_express7.Router)();
router7.get(
  "/stories/:storyId/chapters",
  validate(storyIdParamsSchema3, "params"),
  validate(paginationQuerySchema, "query"),
  chapterController.listPublic
);
router7.post(
  "/stories/:storyId/chapters",
  authenticate,
  validate(storyIdParamsSchema3, "params"),
  validate(createChapterSchema),
  chapterController.create
);
router7.get(
  "/stories/:storyId/chapters/mine",
  authenticate,
  validate(storyIdParamsSchema3, "params"),
  validate(paginationQuerySchema, "query"),
  chapterController.listMine
);
router7.get(
  "/stories/:storyId/chapters/:id",
  validate(storyIdParamsSchema3, "params"),
  validate(chapterIdParamsSchema, "params"),
  chapterController.get
);
router7.patch(
  "/stories/:storyId/chapters/:id",
  authenticate,
  validate(chapterIdParamsSchema, "params"),
  validate(updateChapterSchema),
  chapterController.update
);
router7.delete(
  "/stories/:storyId/chapters/:id",
  authenticate,
  validate(chapterIdParamsSchema, "params"),
  chapterController.remove
);
router7.post(
  "/stories/:storyId/chapters/:id/publish",
  authenticate,
  validate(chapterIdParamsSchema, "params"),
  chapterController.publish
);
var chapter_routes_default = router7;

// src/routes/v1/cms.routes.ts
var import_express8 = require("express");

// src/controllers/cms.controller.ts
var cmsController = {
  /** GET /cms/pages — published pages. */
  listPages: asyncHandler(async (_req, res) => {
    const items = await cmsService.listPublishedPages();
    sendSuccess(res, "CMS pages retrieved", { items });
  }),
  /** GET /cms/pages/:slug */
  getPage: asyncHandler(async (req, res) => {
    const page = await cmsService.getPublishedPage(req.params.slug);
    sendSuccess(res, "Page retrieved", { page });
  }),
  /** GET /cms/navigation */
  getNavigation: asyncHandler(async (_req, res) => {
    const navigation = await cmsService.getNavigation();
    sendSuccess(res, "Navigation retrieved", { navigation });
  }),
  /** GET /cms/settings — site settings (public display config). */
  getSettings: asyncHandler(async (_req, res) => {
    const settings = await cmsService.getSettings();
    sendSuccess(res, "CMS settings retrieved", settings);
  }),
  /** GET /cms/homepage */
  getHomepage: asyncHandler(async (_req, res) => {
    const homepage = await cmsService.getHomepage();
    sendSuccess(res, "Homepage retrieved", { homepage });
  })
};

// src/routes/v1/cms.routes.ts
var router8 = (0, import_express8.Router)();
router8.get("/pages", cmsController.listPages);
router8.get("/navigation", cmsController.getNavigation);
router8.get("/settings", cmsController.getSettings);
router8.get("/homepage", cmsController.getHomepage);
router8.get("/pages/:slug", validate(cmsPageParamsSchema, "params"), cmsController.getPage);
router8.get("/:slug", validate(cmsPageParamsSchema, "params"), cmsController.getPage);
var cms_routes_default = router8;

// src/routes/v1/comment.routes.ts
var import_express9 = require("express");

// src/services/comment.service.ts
function isOwnerOrModerator(row, actor) {
  return row.story?.authorId === actor.id || actor.roles.includes("MODERATOR") || actor.roles.includes("ADMIN");
}
var commentService = {
  /** Top-level comments for a story (public, paginated). */
  async listByStory(storyId, page, limit, viewer4) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await commentRepository.listByStory(story.id, page, limit);
    const withReplies = await Promise.all(
      items.map(async (c) => {
        const { items: replies } = await commentRepository.listReplies(c.id, 1, 50);
        return {
          ...c,
          isLiked: viewer4 ? await commentRepository.isLikedBy(c.id, viewer4.id) : false,
          replies: replies.map((r) => ({
            ...r,
            isLiked: false
          }))
        };
      })
    );
    return { items: withReplies, pagination: paginationMeta(page, limit, total) };
  },
  /** Replies nested under a comment (public, paginated). */
  async listReplies(commentId, page, limit) {
    const parent = await commentRepository.findById(commentId);
    if (!parent) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await commentRepository.listReplies(commentId, page, limit);
    return { items, pagination: paginationMeta(page, limit, total) };
  },
  /** Creates a top-level comment or a reply. */
  async create(storyId, actor, input) {
    const story = await storyRepository.findByIdentifier(storyId);
    if (!story) {
      throw new AppError("Story not found", HTTP_STATUS.NOT_FOUND);
    }
    let parentId = null;
    if (input.parentId) {
      const parent = await commentRepository.findById(input.parentId);
      if (!parent || parent.storyId !== story.id || parent.deletedAt) {
        throw new AppError("Parent comment not found in this story", HTTP_STATUS.NOT_FOUND);
      }
      parentId = parent.id;
    }
    const comment = await commentRepository.create({
      storyId: story.id,
      authorId: actor.id,
      content: input.content.trim(),
      parentId
    });
    await storyRepository.incrementCommentCount(story.id);
    appEvents.emit(COMMENT_EVENTS.CREATED, {
      storyId: story.id,
      authorId: actor.id,
      commentId: comment.id,
      parentId
    });
    if (story.author.id !== actor.id) {
      await notificationService.createNotification({
        recipientId: story.author.id,
        senderId: actor.id,
        type: "COMMENT",
        title: `New comment on "${story.title}"`,
        body: input.content.trim().slice(0, 200),
        data: { storyId: story.id, commentId: comment.id, parentId }
      });
    }
    return comment;
  },
  /** Updates a comment the actor owns. */
  async update(commentId, actor, content) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwnerOrModerator(existing, actor)) {
      throw new AppError("You can only edit your own comments", HTTP_STATUS.FORBIDDEN);
    }
    const updated = await commentRepository.updateContent(commentId, content.trim());
    appEvents.emit(COMMENT_EVENTS.UPDATED, { commentId, authorId: actor.id });
    return updated;
  },
  /** Soft-deletes a comment (owner or moderator). */
  async remove(commentId, actor) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    if (!isOwnerOrModerator(existing, actor)) {
      throw new AppError("You can only delete your own comments", HTTP_STATUS.FORBIDDEN);
    }
    await commentRepository.softDelete(commentId);
    await storyRepository.decrementCommentCount(existing.storyId);
    appEvents.emit(COMMENT_EVENTS.DELETED, { commentId, authorId: actor.id });
  },
  /** Idempotent like. */
  async like(commentId, actor) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    const result = await commentRepository.addLike(commentId, actor.id);
    appEvents.emit(COMMENT_EVENTS.LIKED, {
      commentId,
      storyId: existing.storyId,
      commentAuthorId: existing.story?.authorId ?? null,
      userId: actor.id
    });
    return result;
  },
  /** Idempotent unlike. */
  async unlike(commentId, actor) {
    const existing = await commentRepository.findById(commentId);
    if (!existing) {
      throw new AppError("Comment not found", HTTP_STATUS.NOT_FOUND);
    }
    return commentRepository.removeLike(commentId, actor.id);
  }
};

// src/controllers/comment.controller.ts
function params4(req) {
  return req.params;
}
function viewer3(req) {
  return req.user ?? null;
}
var commentController = {
  /** GET /stories/:storyId/comments — top-level comments (public). */
  list: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await commentService.listByStory(params4(req).storyId, page, limit, viewer3(req));
    sendSuccess(res, "Comments retrieved", result);
  }),
  /** POST /stories/:storyId/comments — create a comment or reply. */
  create: asyncHandler(async (req, res) => {
    const comment = await commentService.create(params4(req).storyId, req.user, req.body);
    sendCreated(res, "Comment created", { comment });
  }),
  /** GET /comments/:id/replies — replies to a comment (public). */
  replies: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await commentService.listReplies(params4(req).id, page, limit);
    sendSuccess(res, "Replies retrieved", result);
  }),
  /** PATCH /comments/:id — edit a comment (author or moderator). */
  update: asyncHandler(async (req, res) => {
    const comment = await commentService.update(params4(req).id, req.user, req.body.content);
    sendSuccess(res, "Comment updated", { comment });
  }),
  /** DELETE /comments/:id — soft-delete a comment. */
  remove: asyncHandler(async (req, res) => {
    await commentService.remove(params4(req).id, req.user);
    sendNoContent(res);
  }),
  /** POST /comments/:id/like — like a comment (idempotent). */
  like: asyncHandler(async (req, res) => {
    const result = await commentService.like(params4(req).id, req.user);
    sendSuccess(res, result.liked ? "Comment liked" : "Comment already liked", result);
  }),
  /** DELETE /comments/:id/like — unlike a comment (idempotent). */
  unlike: asyncHandler(async (req, res) => {
    const result = await commentService.unlike(params4(req).id, req.user);
    sendSuccess(res, result.liked ? "Comment unliked" : "Comment was not liked", result);
  }),
  /** POST /comments/:id/report — report a comment. */
  report: asyncHandler(async (req, res) => {
    const result = await reportService.createCommentReport({
      commentId: params4(req).id,
      reporterId: req.user.id,
      reason: req.body.reason,
      description: req.body.description
    });
    sendCreated(res, "Comment reported", result);
  })
};

// src/validators/comment.ts
var import_zod15 = require("zod");
var paginationQuerySchema2 = import_zod15.z.object({
  page: import_zod15.z.coerce.number().int().min(1).default(1),
  limit: import_zod15.z.coerce.number().int().min(1).max(50).default(20)
});
var commentIdParamsSchema2 = import_zod15.z.object({ id: uuidSchema });
var storyIdParamsSchema4 = import_zod15.z.object({ storyId: uuidSchema });
var createCommentSchema = import_zod15.z.object({
  content: import_zod15.z.string().trim().min(1, "Comment is required").max(5e3, "Comment is too long"),
  parentId: import_zod15.z.union([uuidSchema, import_zod15.z.literal("").transform(() => null), import_zod15.z.null()]).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var updateCommentSchema = import_zod15.z.object({
  content: import_zod15.z.string().trim().min(1, "Comment is required").max(5e3, "Comment is too long")
});
var reportSchema = import_zod15.z.object({
  reason: import_zod15.z.enum(["SPAM", "HARASSMENT", "HATE_SPEECH", "PLAGIARISM", "NSFW", "OTHER"], {
    error: "Please provide a valid report reason"
  }),
  description: import_zod15.z.string().trim().max(2e3).optional()
});

// src/routes/v1/comment.routes.ts
var router9 = (0, import_express9.Router)();
router9.get(
  "/stories/:storyId/comments",
  optionalAuth,
  validate(storyIdParamsSchema4, "params"),
  validate(paginationQuerySchema, "query"),
  commentController.list
);
router9.post(
  "/stories/:storyId/comments",
  authenticate,
  commentLimiter,
  validate(storyIdParamsSchema4, "params"),
  validate(createCommentSchema),
  commentController.create
);
router9.get(
  "/comments/:id/replies",
  validate(commentIdParamsSchema2, "params"),
  validate(paginationQuerySchema, "query"),
  commentController.replies
);
router9.patch(
  "/comments/:id",
  authenticate,
  validate(commentIdParamsSchema2, "params"),
  validate(updateCommentSchema),
  commentController.update
);
router9.delete(
  "/comments/:id",
  authenticate,
  validate(commentIdParamsSchema2, "params"),
  commentController.remove
);
router9.post(
  "/comments/:id/like",
  authenticate,
  validate(commentIdParamsSchema2, "params"),
  commentController.like
);
router9.delete(
  "/comments/:id/like",
  authenticate,
  validate(commentIdParamsSchema2, "params"),
  commentController.unlike
);
router9.post(
  "/comments/:id/report",
  authenticate,
  validate(commentIdParamsSchema2, "params"),
  validate(reportSchema),
  commentController.report
);
var comment_routes_default = router9;

// src/routes/v1/feed.routes.ts
var import_express10 = require("express");

// src/services/feed.service.ts
var feedService = {
  /** Ids of everyone the user follows. */
  async followingIds(userId) {
    return followService.followingIds(userId);
  },
  /** Stories from accounts the user follows, newest published first. */
  async forUser(userId, page, limit) {
    const followingIds = await followService.followingIds(userId);
    if (followingIds.length === 0) {
      return { items: [], followingCount: 0, pagination: paginationMeta(page, limit, 0) };
    }
    const result = await storyService.listFeed(followingIds, page, limit);
    return { ...result, followingCount: followingIds.length };
  },
  /** When the user follows no one, fall back to popular stories. */
  async fallback(page, limit) {
    const items = await storyService.listTrending(limit);
    return {
      items,
      followingCount: 0,
      pagination: { page, limit, total: items.length, totalPages: 1 }
    };
  }
};

// src/controllers/feed.controller.ts
var feedController = {
  /** GET /feed — stories from followed accounts (falls back to popular). */
  list: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const followingIds = await feedService.followingIds(req.user.id);
    const result = followingIds.length === 0 ? await feedService.fallback(page, limit) : await feedService.forUser(req.user.id, page, limit);
    sendSuccess(res, "Feed retrieved", result);
  })
};

// src/routes/v1/feed.routes.ts
var router10 = (0, import_express10.Router)();
router10.get("/", authenticate, validate(paginationQuerySchema, "query"), feedController.list);
var feed_routes_default = router10;

// src/routes/v1/follow.routes.ts
var import_express11 = require("express");

// src/controllers/follow.controller.ts
function paramId5(req) {
  return req.params.id;
}
var followController = {
  /** GET /users/:id/followers */
  followers: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await followService.listFollowers(paramId5(req), page, limit);
    sendSuccess(res, "Followers retrieved", result);
  }),
  /** GET /users/:id/following */
  following: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await followService.listFollowing(paramId5(req), page, limit);
    sendSuccess(res, "Following retrieved", result);
  }),
  /** GET /users/:id/follow — am I following this user? */
  status: asyncHandler(async (req, res) => {
    const isFollowing = await followService.isFollowing(paramId5(req), req.user);
    sendSuccess(res, "Follow status", { isFollowing });
  }),
  /** POST /users/:id/follow */
  follow: asyncHandler(async (req, res) => {
    const result = await followService.follow(paramId5(req), req.user);
    sendSuccess(res, "User followed", result);
  }),
  /** DELETE /users/:id/follow */
  unfollow: asyncHandler(async (req, res) => {
    const result = await followService.unfollow(paramId5(req), req.user);
    sendSuccess(res, "User unfollowed", result);
  }),
  /** GET /users/:id/follow-stats — counts + whether the viewer follows. */
  stats: asyncHandler(async (req, res) => {
    const result = await followService.getFollowStats(paramId5(req), req.user ?? null);
    sendSuccess(res, "Follow stats", result);
  })
};

// src/routes/v1/follow.routes.ts
var router11 = (0, import_express11.Router)();
router11.get(
  "/users/:id/followers",
  validate(followTargetParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  followController.followers
);
router11.get(
  "/users/:id/following",
  validate(followTargetParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  followController.following
);
router11.get(
  "/users/:id/follow",
  authenticate,
  validate(followTargetParamsSchema, "params"),
  followController.status
);
router11.post(
  "/users/:id/follow",
  authenticate,
  followLimiter,
  validate(followTargetParamsSchema, "params"),
  followController.follow
);
router11.delete(
  "/users/:id/follow",
  authenticate,
  followLimiter,
  validate(followTargetParamsSchema, "params"),
  followController.unfollow
);
router11.get(
  "/users/:id/follow-stats",
  optionalAuth,
  validate(followTargetParamsSchema, "params"),
  followController.stats
);
var follow_routes_default = router11;

// src/routes/v1/history.routes.ts
var import_express12 = require("express");

// src/validators/history.ts
var import_zod16 = require("zod");
var historyIdParamsSchema = import_zod16.z.object({ id: uuidSchema });
var historyStoryParamsSchema = import_zod16.z.object({ storyId: uuidSchema });

// src/validators/readingList.ts
var import_zod17 = require("zod");
var storyIdParamsSchema5 = import_zod17.z.object({ storyId: uuidSchema });
var listIdParamsSchema = import_zod17.z.object({ id: uuidSchema });
var listStoryParamsSchema = import_zod17.z.object({
  id: uuidSchema,
  storyId: uuidSchema
});
var createReadingListSchema = import_zod17.z.object({
  name: import_zod17.z.string().trim().min(1, "Name is required").max(160, "Name is too long"),
  description: import_zod17.z.union([import_zod17.z.literal("").transform(() => null), import_zod17.z.string().trim().max(2e3).optional()]).optional(),
  isPublic: import_zod17.z.boolean().default(false)
});
var updateReadingListSchema = import_zod17.z.object({
  name: import_zod17.z.string().trim().min(1).max(160).optional(),
  description: import_zod17.z.union([import_zod17.z.literal("").transform(() => null), import_zod17.z.string().trim().max(2e3).optional()]).optional(),
  isPublic: import_zod17.z.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var progressBodySchema = import_zod17.z.object({
  storyId: uuidSchema,
  progress: import_zod17.z.coerce.number().min(0).max(100)
});

// src/routes/v1/history.routes.ts
var router12 = (0, import_express12.Router)();
router12.get(
  "/",
  authenticate,
  validate(paginationQuerySchema, "query"),
  libraryController.history
);
router12.delete("/", authenticate, libraryController.clearHistory);
router12.post(
  "/progress",
  authenticate,
  validate(progressBodySchema),
  libraryController.progress
);
router12.delete("/:id", authenticate, validate(historyIdParamsSchema, "params"), libraryController.removeHistory);
var history_routes_default = router12;

// src/routes/v1/library.routes.ts
var import_express13 = require("express");
var router13 = (0, import_express13.Router)();
router13.get("/saved", authenticate, validate(paginationQuerySchema, "query"), libraryController.saved);
router13.get("/history", authenticate, validate(paginationQuerySchema, "query"), libraryController.history);
router13.delete("/history", authenticate, libraryController.clearHistory);
router13.delete(
  "/history/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  libraryController.removeHistory
);
router13.post(
  "/progress",
  authenticate,
  validate(progressBodySchema),
  libraryController.progress
);
router13.get("/lists", authenticate, libraryController.lists);
router13.post("/lists", authenticate, validate(createReadingListSchema), libraryController.createList);
router13.get("/lists/:id", validate(listIdParamsSchema, "params"), libraryController.getList);
router13.patch(
  "/lists/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  validate(updateReadingListSchema),
  libraryController.updateList
);
router13.delete(
  "/lists/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  libraryController.removeList
);
router13.post(
  "/lists/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.addToList
);
router13.delete(
  "/lists/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.removeFromList
);
var library_routes_default = router13;

// src/routes/v1/notification.routes.ts
var import_express14 = require("express");

// src/controllers/notification.controller.ts
function paramId6(req) {
  return req.params.id;
}
var notificationController = {
  /** GET /notifications — the caller's notifications. */
  list: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await notificationService.listMine(req.user.id, { page, limit });
    sendSuccess(res, "Notifications retrieved", result);
  }),
  /** GET /notifications/unread-count */
  unreadCount: asyncHandler(async (req, res) => {
    const count = await notificationService.unreadCount(req.user.id);
    sendSuccess(res, "Unread count", { count });
  }),
  /** POST /notifications/:id/read — mark one notification read. */
  markRead: asyncHandler(async (req, res) => {
    await notificationService.markRead(req.user.id, paramId6(req));
    sendSuccess(res, "Notification marked as read", {});
  }),
  /** POST /notifications/read-all — mark everything read. */
  markAllRead: asyncHandler(async (req, res) => {
    await notificationService.markAllRead(req.user.id);
    sendSuccess(res, "All notifications marked as read", {});
  }),
  /** DELETE /notifications/:id — delete one notification. */
  remove: asyncHandler(async (req, res) => {
    const result = await notificationService.remove(req.user.id, paramId6(req));
    if (result.count === 0) {
      sendNoContent(res);
      return;
    }
    sendNoContent(res);
  }),
  /** GET /notifications/preferences */
  getPreferences: asyncHandler(async (req, res) => {
    const preferences = await notificationService.getPreferences(req.user.id);
    sendSuccess(res, "Notification preferences", { preferences });
  }),
  /** PATCH /notifications/preferences */
  updatePreferences: asyncHandler(async (req, res) => {
    const preferences = await notificationService.updatePreferences(req.user.id, req.body);
    sendSuccess(res, "Notification preferences updated", { preferences });
  })
};

// src/validators/notification.ts
var import_zod18 = require("zod");
var notificationIdParamsSchema = import_zod18.z.object({ id: uuidSchema });
var updateNotificationPreferencesSchema = import_zod18.z.object({
  inAppEnabled: import_zod18.z.boolean().optional(),
  emailEnabled: import_zod18.z.boolean().optional(),
  pushEnabled: import_zod18.z.boolean().optional(),
  commentNotifs: import_zod18.z.boolean().optional(),
  likeNotifs: import_zod18.z.boolean().optional(),
  followNotifs: import_zod18.z.boolean().optional(),
  systemNotifs: import_zod18.z.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided",
  path: ["_"]
});
var storyIdParamsSchema6 = import_zod18.z.object({ storyId: uuidSchema });

// src/routes/v1/notification.routes.ts
var router14 = (0, import_express14.Router)();
router14.get(
  "/",
  authenticate,
  validate(paginationQuerySchema, "query"),
  notificationController.list
);
router14.get("/unread-count", authenticate, notificationController.unreadCount);
router14.post(
  "/:id/read",
  authenticate,
  validate(notificationIdParamsSchema, "params"),
  notificationController.markRead
);
router14.patch(
  "/:id/read",
  authenticate,
  validate(notificationIdParamsSchema, "params"),
  notificationController.markRead
);
router14.post("/read-all", authenticate, notificationController.markAllRead);
router14.patch("/read-all", authenticate, notificationController.markAllRead);
router14.delete(
  "/:id",
  authenticate,
  validate(notificationIdParamsSchema, "params"),
  notificationController.remove
);
router14.get("/preferences", authenticate, notificationController.getPreferences);
router14.patch(
  "/preferences",
  authenticate,
  validate(updateNotificationPreferencesSchema),
  notificationController.updatePreferences
);
var notification_routes_default = router14;

// src/routes/v1/readingList.routes.ts
var import_express15 = require("express");
var router15 = (0, import_express15.Router)();
router15.get("/", authenticate, libraryController.lists);
router15.post("/", authenticate, validate(createReadingListSchema), libraryController.createList);
router15.get("/:id", optionalAuth, validate(listIdParamsSchema, "params"), libraryController.getList);
router15.patch(
  "/:id",
  authenticate,
  validate(listIdParamsSchema, "params"),
  validate(updateReadingListSchema),
  libraryController.updateList
);
router15.delete("/:id", authenticate, validate(listIdParamsSchema, "params"), libraryController.removeList);
router15.post(
  "/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.addToList
);
router15.delete(
  "/:id/stories/:storyId",
  authenticate,
  validate(listStoryParamsSchema, "params"),
  libraryController.removeFromList
);
var readingList_routes_default = router15;

// src/routes/v1/report.routes.ts
var import_express16 = require("express");

// src/controllers/report.controller.ts
var reportController = {
  /** POST /reports — report a story or comment (generic). */
  create: asyncHandler(async (req, res) => {
    const { storyId, commentId, reason, description } = req.body;
    const result = await reportService.createGeneric({
      storyId: storyId ?? null,
      commentId: commentId ?? null,
      reporterId: req.user.id,
      reason,
      description
    });
    sendCreated(res, "Report submitted", result);
  }),
  /** GET /reports — list reports (MODERATOR/ADMIN). */
  list: asyncHandler(async (req, res) => {
    const result = await adminService.listReports(req.validatedQuery);
    sendSuccess(res, "Reports retrieved", result);
  })
};

// src/routes/v1/report.routes.ts
var router16 = (0, import_express16.Router)();
router16.post("/", authenticate, validate(createReportSchema), reportController.create);
router16.get(
  "/",
  authenticate,
  authorize(USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(listReportsQuerySchema, "query"),
  reportController.list
);
var report_routes_default = router16;

// src/routes/v1/search.routes.ts
var import_express17 = require("express");

// src/controllers/search.controller.ts
var searchController = {
  /** GET /search?q=&page=&limit=&type=stories */
  stories: asyncHandler(async (req, res) => {
    const { q, page, limit, category, subcategory, tag, author } = req.validatedQuery;
    const query = (q ?? "").trim();
    if (!query && !category && !subcategory && !tag && !author) {
      const result2 = await storyService.listLatest(page, limit);
      sendSuccess(res, "Search results", result2);
      return;
    }
    const meili = await searchService.searchStories(query, {
      page,
      limit,
      filters: Object.fromEntries(
        Object.entries({ authorUsername: author, category, subcategory, tag }).filter(
          ([, value]) => !!value
        )
      )
    });
    if (meili) {
      const ids = meili.hits.map((h) => h.id);
      const result2 = await storyService.listByIds(ids, page, limit, meili.total);
      sendSuccess(res, "Search results", result2);
      return;
    }
    const result = await storyService.listPublished({
      page,
      limit,
      search: query,
      category,
      subcategory,
      tag,
      author
    });
    sendSuccess(res, "Search results", result);
  }),
  /** GET /search/authors — search across author usernames / display names. */
  authors: asyncHandler(async (req, res) => {
    const { q, page, limit } = req.validatedQuery;
    const result = await userService.searchAuthors((q ?? "").trim(), page, limit);
    sendSuccess(res, "Author search results", result);
  }),
  /** GET /search/tags — tag name autocomplete. */
  tags: asyncHandler(async (req, res) => {
    const { q, limit } = req.validatedQuery;
    const items = await catalogService.searchTags(q ?? "", limit);
    sendSuccess(res, "Tag search results", { items });
  })
};

// src/validators/search.ts
var import_zod19 = require("zod");
var searchQuerySchema = paginationQuerySchema.extend({
  q: import_zod19.z.string().trim().max(200).optional(),
  category: import_zod19.z.string().trim().max(100).optional(),
  tag: import_zod19.z.string().trim().max(100).optional(),
  author: import_zod19.z.string().trim().max(100).optional()
});
var authorSearchQuerySchema = paginationQuerySchema.extend({
  q: import_zod19.z.string().trim().min(1, "A search term is required").max(100).optional()
});

// src/routes/v1/search.routes.ts
var router17 = (0, import_express17.Router)();
router17.get("/", validate(searchQuerySchema, "query"), searchController.stories);
router17.get("/stories", validate(searchQuerySchema, "query"), searchController.stories);
router17.get("/authors", validate(authorSearchQuerySchema, "query"), searchController.authors);
router17.get("/tags", validate(tagsQuerySchema, "query"), searchController.tags);
var search_routes_default = router17;

// src/routes/v1/story.routes.ts
var import_express18 = require("express");
var router18 = (0, import_express18.Router)();
router18.get("/", validate(listStoriesQuerySchema, "query"), storyController.list);
router18.post(
  "/",
  authenticate,
  storyPublishLimiter,
  authorize(USER_ROLES.AUTHOR, USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(createStorySchema),
  storyController.create
);
router18.get("/trending", validate(paginationQuerySchema, "query"), storyController.trending);
router18.get("/latest", validate(paginationQuerySchema, "query"), storyController.latest);
router18.get("/featured", validate(paginationQuerySchema, "query"), storyController.featured);
router18.get("/recommended", optionalAuth, validate(paginationQuerySchema, "query"), storyController.recommended);
router18.get("/mine", authenticate, validate(myStoriesQuerySchema, "query"), storyController.mine);
router18.get(
  "/:id",
  optionalAuth,
  validate(storyIdentifierSchema, "params"),
  storyController.get
);
router18.patch(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  validate(updateStorySchema),
  storyController.update
);
router18.delete(
  "/:id",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.remove
);
router18.post(
  "/:id/publish",
  authenticate,
  storyPublishLimiter,
  validate(storyIdentifierSchema, "params"),
  storyController.publish
);
router18.post(
  "/:id/submit",
  authenticate,
  storyPublishLimiter,
  validate(storyIdentifierSchema, "params"),
  storyController.submitForReview
);
router18.post(
  "/:id/unpublish",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unpublish
);
router18.post(
  "/:id/report",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  validate(reportSchema),
  storyController.report
);
router18.post(
  "/:id/like",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.like
);
router18.delete(
  "/:id/like",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unlike
);
router18.get(
  "/:id/likes",
  validate(storyIdentifierSchema, "params"),
  validate(paginationQuerySchema, "query"),
  storyController.likes
);
router18.post(
  "/:id/bookmark",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.bookmark
);
router18.delete(
  "/:id/bookmark",
  authenticate,
  validate(storyIdentifierSchema, "params"),
  storyController.unbookmark
);
router18.get(
  "/:id/recommended",
  validate(storyIdentifierSchema, "params"),
  validate(paginationQuerySchema, "query"),
  storyController.recommendedForStory
);
router18.post(
  "/:id/hide",
  authenticate,
  authorize(USER_ROLES.MODERATOR, USER_ROLES.ADMIN),
  validate(storyIdentifierSchema, "params"),
  validate(moderateStorySchema),
  storyController.moderate
);
var story_routes_default = router18;

// src/routes/v1/upload.routes.ts
var import_express19 = require("express");

// src/controllers/upload.controller.ts
function purposeFromPath(req) {
  if (req.path.includes("avatar")) return "PROFILE_IMAGE";
  if (req.path.includes("cover")) return "STORY_COVER";
  return "GENERIC";
}
var uploadController = {
  /** POST /uploads[/image|/avatar|/cover] — upload a single image. */
  image: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError("No file uploaded", HTTP_STATUS.BAD_REQUEST);
    }
    const media = await uploadService.store(
      {
        buffer: req.file.buffer,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      },
      req.user.id,
      { purpose: purposeFromPath(req) }
    );
    sendSuccess(res, "File uploaded", { media });
  }),
  /** DELETE /uploads/:id — soft-delete media (owner or admin). */
  remove: asyncHandler(async (req, res) => {
    const isAdmin = req.user.roles.includes(USER_ROLES.ADMIN);
    await uploadService.remove(req.params.id, req.user.id, isAdmin);
    sendSuccess(res, "Media deleted", {});
  })
};

// src/validators/media.ts
var import_zod20 = require("zod");
var mediaIdParamsSchema = import_zod20.z.object({ id: uuidSchema });

// src/routes/v1/upload.routes.ts
var router19 = (0, import_express19.Router)();
router19.post("/", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);
router19.post("/image", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);
router19.post("/avatar", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);
router19.post("/cover", authenticate, uploadLimiter, imageUpload.single("image"), uploadController.image);
router19.delete(
  "/:id",
  authenticate,
  validate(mediaIdParamsSchema, "params"),
  uploadController.remove
);
var upload_routes_default = router19;

// src/routes/v1/user.routes.ts
var import_express20 = require("express");

// src/controllers/user.controller.ts
var userController = {
  /** GET /users/me — the authenticated caller's own profile. */
  me: asyncHandler(async (req, res) => {
    const user = await userService.getMe(req.user.id);
    sendSuccess(res, "Current user", { user });
  }),
  /** PATCH /users/me — update the caller's own public profile. */
  updateMe: asyncHandler(async (req, res) => {
    const user = await userService.updateMe({ userId: req.user.id, ...req.body });
    sendSuccess(res, "Profile updated", { user });
  }),
  /** PATCH /users/me/password — change the caller's own password. */
  updatePasswordMe: asyncHandler(async (req, res) => {
    await userService.changeMyPassword(
      req.user.id,
      req.body.currentPassword,
      req.body.newPassword,
      req.user.sessionId
    );
    sendSuccess(res, "Password changed successfully", {});
  }),
  /** POST /users/me/profile-image — upload and attach the caller's profile image. */
  updateProfileImage: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError("No file uploaded", HTTP_STATUS.BAD_REQUEST);
    }
    const user = await userService.updateProfileImage(req.user.id, {
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });
    sendSuccess(res, "Profile image updated", { user });
  }),
  /** GET /users/:id — public profile by user id or username. */
  publicProfile: asyncHandler(async (req, res) => {
    const profile = await userService.getPublicProfile(req.params.id);
    sendSuccess(res, "User profile", { profile });
  }),
  /** GET /users/:id/stories — published stories by a user id or username. */
  stories: asyncHandler(async (req, res) => {
    const { page, limit } = req.validatedQuery;
    const result = await userService.listUserStories(
      req.params.id,
      page,
      limit
    );
    sendSuccess(res, "User stories", result);
  }),
  /** GET /users (ADMIN) — paginated, filterable user list. */
  list: asyncHandler(async (req, res) => {
    const result = await userService.listUsers(req.validatedQuery);
    sendSuccess(res, "Users retrieved", result);
  }),
  /** PATCH /users/:id (ADMIN) — roles / activation / verification. */
  update: asyncHandler(async (req, res) => {
    const user = await userService.updateUser({
      targetUserId: req.params.id,
      actorUserId: req.user.id,
      ...req.body
    });
    sendSuccess(res, "User updated", { user });
  }),
  /** DELETE /users/:id (ADMIN) — soft-delete and revoke all sessions. */
  remove: asyncHandler(async (req, res) => {
    await userService.softDeleteUser(req.params.id, req.user.id);
    sendNoContent(res);
  })
};

// src/routes/v1/user.routes.ts
var router20 = (0, import_express20.Router)();
router20.get("/me", authenticate, userController.me);
router20.get(
  "/me/stories",
  authenticate,
  validate(myStoriesQuerySchema, "query"),
  storyController.mine
);
router20.patch("/me", authenticate, validate(updateMeSchema), userController.updateMe);
router20.patch(
  "/me/password",
  authenticate,
  validate(passwordUpdateSchema),
  userController.updatePasswordMe
);
router20.post(
  "/me/profile-image",
  authenticate,
  uploadLimiter,
  imageUpload.single("image"),
  userController.updateProfileImage
);
router20.get(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(listUsersQuerySchema, "query"),
  userController.list
);
router20.get("/:id", validate(publicIdentifierParamsSchema, "params"), userController.publicProfile);
router20.get(
  "/:id/stories",
  validate(publicIdentifierParamsSchema, "params"),
  validate(paginationQuerySchema, "query"),
  userController.stories
);
router20.patch(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  validate(adminUpdateUserSchema),
  userController.update
);
router20.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(userIdParamsSchema, "params"),
  userController.remove
);
var user_routes_default = router20;

// src/routes/v1/writerApplication.routes.ts
var import_express21 = require("express");
var router21 = (0, import_express21.Router)();
router21.post("/", authenticate, validate(createWriterApplicationSchema), writerApplicationController.create);
router21.get("/me", authenticate, writerApplicationController.me);
var writerApplication_routes_default = router21;

// src/routes/index.ts
var router22 = (0, import_express22.Router)();
router22.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  sendSuccess(res, "OK", {
    status: "ok",
    uptime: process.uptime(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
router22.use("/auth", auth_routes_default);
router22.use("/users", user_routes_default);
router22.use("/stories", story_routes_default);
router22.use("/authors", author_routes_default);
router22.use("/chapters", chapter_routes_default);
router22.use("/comments", comment_routes_default);
router22.use("/follows", follow_routes_default);
router22.use("/categories", catalog_routes_default);
router22.use("/tags", catalog_routes_default);
router22.use(catalog_routes_default);
router22.use("/library", library_routes_default);
router22.use("/notifications", notification_routes_default);
router22.use("/feed", feed_routes_default);
router22.use("/search", search_routes_default);
router22.use("/cms", cms_routes_default);
router22.use("/pages", cms_routes_default);
router22.use("/uploads", upload_routes_default);
router22.use("/analytics", analytics_routes_default);
router22.use("/admin", admin_routes_default);
router22.use("/bookmarks", bookmark_routes_default);
router22.use("/history", history_routes_default);
router22.use("/reading-lists", readingList_routes_default);
router22.use("/reports", report_routes_default);
router22.use("/writer-applications", writerApplication_routes_default);
router22.use("/writer-requests", writerApplication_routes_default);
var routes_default = router22;

// src/app.ts
var app = (0, import_express23.default)();
var apiPrefix2 = `/api${env.API_VERSION ? `/${env.API_VERSION}` : ""}`;
app.disable("x-powered-by");
if (env.TRUST_PROXY) {
  app.set("trust proxy", 1);
}
app.use((0, import_helmet.default)());
app.use(
  (0, import_cors.default)({
    origin: corsOrigins.includes("*") ? true : corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use((0, import_compression.default)());
app.use(import_express23.default.json({ limit: "1mb" }));
app.use(import_express23.default.urlencoded({ extended: true, limit: "1mb" }));
app.use((0, import_cookie_parser.default)());
app.use(requestLogger);
app.use(generalLimiter);
app.use(`/${env.UPLOAD_DIR}`, import_express23.default.static(import_node_path2.default.resolve(process.cwd(), env.UPLOAD_DIR)));
app.get("/", (_req, res) => {
  sendSuccess(res, "Voices of Africa API", {
    name: "voices-of-africa-backend",
    version: "1.0.0",
    docs: `${apiPrefix2}/docs`,
    health: `${apiPrefix2}/health`
  });
});
app.use(apiPrefix2, routes_default);
app.use(`${apiPrefix2}/docs`, import_swagger_ui_express.default.serve, import_swagger_ui_express.default.setup(swaggerSpec));
app.use(notFound);
app.use(errorHandler);
var app_default = app;

// src/server.ts
var port = env.PORT;
async function bootstrap() {
  try {
    await connectDatabase();
    logger.info("Database connection established");
    validateEmailConfiguration();
    const server = app_default.listen(port, () => {
      logger.info(`API listening on http://localhost:${port}`);
      logger.info(`API docs: http://localhost:${port}/api/${env.API_VERSION}/docs`);
    });
    const shutdown = (signal) => {
      logger.info(`${signal} received \u2014 shutting down gracefully`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 1e4).unref();
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    logger.error("Failed to start server", {
      error: err instanceof Error ? err.message : err
    });
    process.exit(1);
  }
}
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", { reason });
});
process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception", { error: err.message, stack: err.stack });
  process.exit(1);
});
void bootstrap();
//# sourceMappingURL=server.js.map