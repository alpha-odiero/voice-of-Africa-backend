import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { searchService } from "../src/services/search.service";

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

// KEEP_ID must be provided via environment to avoid accidental deletes.
// Example: KEEP_ID=4dd3ebe9-a9bd-40ae-8169-bc3773f07fa3 CONFIRM_DELETE=true node ./dist/scripts/tmp-remove-duplicate-btw.js
const KEEP_ID = process.env.KEEP_ID ?? "";
const CONFIRM_DELETE = (process.env.CONFIRM_DELETE ?? "false").toLowerCase() === "true";

async function main() {
  const matches = await prisma.story.findMany({
    where: { title: "Between Two Worlds", deletedAt: null },
    select: { id: true, slug: true, status: true },
    orderBy: { createdAt: "asc" },
  });
  console.log("Active 'Between Two Worlds' copies:", matches.length);

  if (!KEEP_ID) {
    console.log("No KEEP_ID provided. Listing matches only and aborting to avoid accidental deletion.");
    console.log("Matches (keep one of these by setting KEEP_ID):");
    for (const m of matches) console.log("  -", JSON.stringify(m));
    return;
  }

  const keep = matches.find((m) => m.id === KEEP_ID);
  if (!keep) {
    throw new Error(`Keep-copy ${KEEP_ID} is not among the active matches — aborting`);
  }
  console.log("Keeping:", JSON.stringify(keep));

  const toDelete = matches.filter((m) => m.id !== KEEP_ID);
  console.log("Duplicates identified for soft-delete (will DELETE only if CONFIRM_DELETE=true):");
  for (const m of toDelete) console.log("  -", JSON.stringify(m));

  if (!CONFIRM_DELETE) {
    console.log("CONFIRM_DELETE not set to true. Aborting before making any changes.");
    return;
  }

  const now = new Date();
  for (const m of toDelete) {
    await prisma.story.update({
      where: { id: m.id },
      data: { deletedAt: now },
    });
    await searchService.deleteStory(m.id);
    console.log(`Soft-deleted ${m.id}`);
  }

  const remaining = await prisma.story.findMany({
    where: { title: "Between Two Worlds", deletedAt: null },
    select: { id: true, slug: true, status: true },
  });
  console.log("Remaining active copies:", remaining.length);
  for (const r of remaining) console.log("  -", JSON.stringify(r));

  const totalBtw = await prisma.story.count({ where: { title: "Between Two Worlds" } });
  const allStories = await prisma.story.count({ where: { deletedAt: null } });
  console.log(`Total 'Between Two Worlds' rows (incl. deleted): ${totalBtw}`);
  console.log(`Total active stories in DB: ${allStories}`);
}

main().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
