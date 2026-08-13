import { Router } from "express";
import { prisma } from "../config/database";
import { sendSuccess } from "../utils/ApiResponse";
import adminRoutes from "./v1/admin.routes";
import analyticsRoutes from "./v1/analytics.routes";
import authRoutes from "./v1/auth.routes";
import authorRoutes from "./v1/author.routes";
import catalogRoutes from "./v1/catalog.routes";
import bookmarkRoutes from "./v1/bookmark.routes";
import chapterRoutes from "./v1/chapter.routes";
import cmsRoutes from "./v1/cms.routes";
import commentRoutes from "./v1/comment.routes";
import feedRoutes from "./v1/feed.routes";
import followRoutes from "./v1/follow.routes";
import historyRoutes from "./v1/history.routes";
import libraryRoutes from "./v1/library.routes";
import notificationRoutes from "./v1/notification.routes";
import readingListRoutes from "./v1/readingList.routes";
import reportRoutes from "./v1/report.routes";
import searchRoutes from "./v1/search.routes";
import storyRoutes from "./v1/story.routes";
import uploadRoutes from "./v1/upload.routes";
import userRoutes from "./v1/user.routes";
import writerApplicationRoutes from "./v1/writerApplication.routes";

const router = Router();

/** Combined liveness + readiness probe. Returns 500 via the error handler if the DB is down. */
router.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  sendSuccess(res, "OK", {
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/stories", storyRoutes);
router.use("/authors", authorRoutes);
router.use("/chapters", chapterRoutes);
router.use("/comments", commentRoutes);
router.use("/follows", followRoutes);
// Catalog defines /categories and /tags paths itself. The legacy prefixed
// mounts come FIRST so the old double-prefixed URLs resolve to the list
// endpoints (/categories/categories -> internal /categories -> list), then the
// bare mount serves the canonical URLs (/categories, /tags, /categories/:id):
//   - /api/v1/categories, /api/v1/tags                  (canonical, previously 404)
//   - /api/v1/categories/categories, /api/v1/tags/tags  (legacy aliases, still work)
router.use("/categories", catalogRoutes);
router.use("/tags", catalogRoutes);
router.use(catalogRoutes);
router.use("/library", libraryRoutes);
router.use("/notifications", notificationRoutes);
router.use("/feed", feedRoutes);
router.use("/search", searchRoutes);
// Public CMS is mounted at both /cms (canonical) and /pages (legacy /pages/:slug).
router.use("/cms", cmsRoutes);
router.use("/pages", cmsRoutes);
router.use("/uploads", uploadRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/admin", adminRoutes);
// Feature-group aliases matching the public API spec.
router.use("/bookmarks", bookmarkRoutes);
router.use("/history", historyRoutes);
router.use("/reading-lists", readingListRoutes);
router.use("/reports", reportRoutes);
// Writer applications (canonical + legacy alias).
router.use("/writer-applications", writerApplicationRoutes);
router.use("/writer-requests", writerApplicationRoutes);

export default router;
