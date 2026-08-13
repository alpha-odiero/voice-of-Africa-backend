import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const u = new URL(process.env.DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: u.hostname,
  port: Number(u.port || 4000),
  user: decodeURIComponent(u.username),
  password: decodeURIComponent(u.password),
  database: u.pathname.replace(/^\//, ""),
  connectionLimit: 5,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const rows = await prisma.story.findMany({
    where: { title: { contains: "Between Two Worlds" } },
    orderBy: { createdAt: "asc" },
    include: {
      author: { select: { id: true, email: true, profile: { select: { username: true, displayName: true } } } },
      cover: { select: { id: true, url: true, publicId: true, type: true } },
      category: { select: { id: true, name: true, slug: true } },
      subcategory: { select: { id: true, name: true, slug: true } },
      categories: { select: { id: true, name: true, slug: true } },
      tags: { select: { id: true, name: true, slug: true } },
      chapters: { select: { id: true, title: true, status: true, order: true, publishedAt: true } },
      _count: {
        select: {
          comments: true,
          storyLikes: true,
          bookmarks: true,
          readingHistory: true,
          readingListItems: true,
          reports: true,
          moderationActions: true,
        },
      },
    },
  });

  console.log("TOTAL MATCHES:", rows.length);
  for (const s of rows) {
    console.log("==========================");
    console.log(JSON.stringify(
      {
        id: s.id,
        slug: s.slug,
        title: s.title,
        subtitle: s.subtitle,
        status: s.status,
        visibility: s.visibility,
        isHidden: s.isHidden,
        featured: s.featured,
        publishedAt: s.publishedAt,
        approvedAt: s.approvedAt,
        submittedAt: s.submittedAt,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        deletedAt: s.deletedAt,
        coverMediaId: s.coverMediaId,
        categoryId: s.categoryId,
        subcategoryId: s.subcategoryId,
        authorId: s.authorId,
        createdBy: s.createdBy,
        wordCount: s.wordCount,
        viewCount: s.viewCount,
        likeCount: s.likeCount,
        bookmarkCount: s.bookmarkCount,
        commentCount: s.commentCount,
        author: s.author?.profile?.username ?? s.author?.email,
        cover: s.cover,
        category: s.category,
        subcategory: s.subcategory,
        categories: s.categories,
        tags: s.tags,
        chapterCount: s.chapters.length,
        count: s._count,
        excerpt: s.excerpt,
        contentLength: s.content.length,
        contentPreview: s.content.slice(0, 400),
      },
      null,
      2
    ));
  }

  const allTitles = await prisma.story.findMany({
    where: { deletedAt: null },
    select: { id: true, title: true, slug: true, status: true, publishedAt: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  console.log("\n==== ALL STORIES (non-deleted) ====");
  for (const s of allTitles) {
    console.log(JSON.stringify(s));
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
