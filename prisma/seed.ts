/**
 * Database seeder.
 *
 * Upserts the four roles and creates demo accounts for local development:
 *   author@voicesofafrica.example / Author@123  (USER + AUTHOR)
 *   user@voicesofafrica.example   / User@123    (USER)
 *
 * No administrator is seeded with a hardcoded password. The platform admin is
 * bootstrapped exclusively from environment variables (ADMIN_EMAIL +
 * ADMIN_PASSWORD) so credentials never end up in the repository.
 *
 * Run with: npm run prisma:seed
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../generated/prisma/client";

const url = new URL(process.env.DATABASE_URL!);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 4000),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, ""),
  connectionLimit: 5,
  connectTimeout: 30000,
  ssl: true,
});

const prisma = new PrismaClient({ adapter });

const ROLES = ["USER", "AUTHOR", "MODERATOR", "ADMIN"] as const;

const ROLE_DESCRIPTIONS: Record<string, string> = {
  USER: "Default reader account",
  AUTHOR: "Can create and publish stories",
  MODERATOR: "Can review reports and moderate content",
  ADMIN: "Full platform access",
};

const DEMO_USERS: Array<{
  email: string;
  username: string;
  password: string;
  displayName: string;
  roles: string[];
  verified: boolean;
}> = [
  {
    email: "author@voicesofafrica.example",
    username: "author",
    password: "Author@123",
    displayName: "Demo Author",
    roles: ["USER", "AUTHOR"],
    verified: true,
  },
  {
    email: "user@voicesofafrica.example",
    username: "user",
    password: "User@123",
    displayName: "Demo Reader",
    roles: ["USER"],
    verified: true,
  },
];

/**
 * The canonical category/subcategory rows. Ids are stable (`cat-*`, `sub-*`)
 * and match the `data/categories.json` fixture the frontend validates against.
 */
const CATEGORIES: Array<{ id: string; name: string; slug: string; description: string; icon: string }> = [
  { id: "cat-folklore", name: "Folklore", slug: "folklore", description: "Tales passed down through generations — fables, tricksters, proverbs, and oral storytelling traditions.", icon: "scroll-text" },
  { id: "cat-myths-legends", name: "Myths & Legends", slug: "myths-legends", description: "Creation myths, legendary heroes, and epic sagas that explain the world and our place in it.", icon: "sparkles" },
  { id: "cat-history", name: "History", slug: "history", description: "True stories from the past — kingdoms, empires, resistance, and the people who shaped Africa.", icon: "landmark" },
  { id: "cat-culture-traditions", name: "Culture & Traditions", slug: "culture-traditions", description: "Rituals, ceremonies, food, fashion, music, and the everyday traditions that define communities.", icon: "palette" },
  { id: "cat-romance", name: "Romance", slug: "romance", description: "Love stories in all their forms — first meetings, long separations, and everything in between.", icon: "heart" },
  { id: "cat-horror-mystery", name: "Horror & Mystery", slug: "horror-mystery", description: "Hauntings, unsolved puzzles, and spine-tingling tales that keep you awake long after dark.", icon: "moon" },
  { id: "cat-comedy", name: "Comedy", slug: "comedy", description: "Humour, satire, and witty observations about family, work, and modern African life.", icon: "laugh" },
  { id: "cat-adventure", name: "Adventure", slug: "adventure", description: "Journeys across mountains, deserts, rivers, and cities — quests real and imagined.", icon: "compass" },
  { id: "cat-fantasy", name: "Fantasy", slug: "fantasy", description: "Imagined worlds, magic systems, and speculative fiction rooted in African imagination.", icon: "feather" },
  { id: "cat-inspirational", name: "Inspirational", slug: "inspirational", description: "Stories of courage, resilience, and hope that encourage us to keep going.", icon: "sun" },
  { id: "cat-childrens-stories", name: "Children's Stories", slug: "childrens-stories", description: "Delightful tales for young readers — playful, moral, and full of wonder.", icon: "toy-brick" },
  { id: "cat-educational", name: "Educational", slug: "educational", description: "Informative stories that teach science, nature, history, and how the world works.", icon: "graduation-cap" },
  { id: "cat-life-stories", name: "Life Stories", slug: "life-stories", description: "Personal essays, memoirs, and intimate reflections on lived experience.", icon: "book-open" },
  { id: "cat-modern-africa", name: "Modern Africa", slug: "modern-africa", description: "Contemporary life across the continent — cities, culture, politics, and daily hustle.", icon: "globe" },
  { id: "cat-spirituality", name: "Spirituality", slug: "spirituality", description: "Faith, ritual, ancestral wisdom, and the search for meaning beyond the visible.", icon: "flower-2" },
  { id: "cat-technology", name: "Technology", slug: "technology", description: "Innovation and the digital world — from mobile money to artificial intelligence.", icon: "cpu" },
];

const SUBCATEGORIES: Array<{ id: string; categoryId: string; name: string; slug: string; description: string; icon: string }> = [
  { id: "sub-artificial-intelligence", categoryId: "cat-technology", name: "Artificial Intelligence", slug: "artificial-intelligence", description: "Machine learning, large language models, and the promise and peril of AI.", icon: "bot" },
  { id: "sub-software-programming", categoryId: "cat-technology", name: "Software & Programming", slug: "software-programming", description: "Building software, writing code, and the craft of engineering.", icon: "code-2" },
  { id: "sub-cybersecurity", categoryId: "cat-technology", name: "Cybersecurity", slug: "cybersecurity", description: "Hackers, data protection, and the fight to keep digital systems safe.", icon: "shield-check" },
  { id: "sub-startups-innovation", categoryId: "cat-technology", name: "Startups & Innovation", slug: "startups-innovation", description: "Founders, venture capital, and bold new ideas across the continent.", icon: "rocket" },
  { id: "sub-mobile-technology", categoryId: "cat-technology", name: "Mobile Technology", slug: "mobile-technology", description: "Smartphones, feature phones, mobile money, and apps for every pocket.", icon: "smartphone" },
  { id: "sub-internet-digital-life", categoryId: "cat-technology", name: "Internet & Digital Life", slug: "internet-digital-life", description: "Online culture, social media, connectivity, and life in the digital age.", icon: "wifi" },
  { id: "sub-tech-careers", categoryId: "cat-technology", name: "Tech Careers", slug: "tech-careers", description: "Working in tech — jobs, skills, and building a career from anywhere.", icon: "briefcase" },
  { id: "sub-african-tech-companies", categoryId: "cat-technology", name: "African Tech Companies", slug: "african-tech-companies", description: "The startups, companies, and unicorns built by African founders and engineers.", icon: "building-2" },
  { id: "sub-inventions-discoveries", categoryId: "cat-technology", name: "Inventions & Discoveries", slug: "inventions-discoveries", description: "Breakthroughs and bright ideas that change how people live and work.", icon: "lightbulb" },
  { id: "sub-technology-education", categoryId: "cat-technology", name: "Technology Education", slug: "technology-education", description: "Learning to code, teaching digital skills, and bridging the tech divide.", icon: "presentation" },
  { id: "sub-technology-society", categoryId: "cat-technology", name: "Technology & Society", slug: "technology-society", description: "How technology shapes culture, jobs, privacy, and everyday life.", icon: "users" },
  { id: "sub-emerging-technology", categoryId: "cat-technology", name: "Emerging Technology", slug: "emerging-technology", description: "Frontier tech — robotics, drones, satellites, biotech, and what comes next.", icon: "trending-up" },
];

const TAGS: Array<{ name: string; slug: string }> = [
  { name: "African Stories", slug: "african-stories" },
  { name: "Short Story", slug: "short-story" },
  { name: "Series", slug: "series" },
  { name: "Adventure", slug: "adventure" },
  { name: "Drama", slug: "drama" },
  { name: "Mystery", slug: "mystery" },
];

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "story"
  );
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).length;
}

/**
 * Creates a verified account with the given roles, or repairs an existing one
 * (verification flag, profile, missing roles) so the seed stays idempotent.
 */
async function ensureAccount(input: {
  email: string;
  username: string;
  password: string;
  displayName: string;
  roles: string[];
  verified: boolean;
}): Promise<void> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, isEmailVerified: true },
  });

  if (!existing) {
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: { email: input.email, passwordHash, isEmailVerified: input.verified },
      select: { id: true },
    });
    const usernameTaken = await prisma.profile.findUnique({
      where: { username: input.username },
      select: { id: true },
    });
    await prisma.profile.create({
      data: {
        userId: user.id,
        username: usernameTaken ? `${input.username}-seed` : input.username,
        displayName: input.displayName,
      },
    });
    const roles = await prisma.role.findMany({
      where: { name: { in: input.roles } },
      select: { id: true },
    });
    await prisma.userRole.createMany({
      data: roles.map((r) => ({ userId: user.id, roleId: r.id })),
    });
    console.log(`✔ Created user ${input.email}`);
    return;
  }

  // Repair a pre-existing account so the seed is idempotent.
  if (!existing.isEmailVerified && input.verified) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { isEmailVerified: true },
    });
  }
  const profile = await prisma.profile.findUnique({
    where: { userId: existing.id },
    select: { id: true },
  });
  if (!profile) {
    const usernameTaken = await prisma.profile.findUnique({
      where: { username: input.username },
      select: { id: true },
    });
    await prisma.profile.create({
      data: {
        userId: existing.id,
        username: usernameTaken ? `${input.username}-seed` : input.username,
        displayName: input.displayName,
      },
    });
  }
  const roles = await prisma.role.findMany({
    where: { name: { in: input.roles } },
    select: { id: true },
  });
  const held = await prisma.userRole.findMany({
    where: { userId: existing.id },
    select: { roleId: true },
  });
  const heldIds = new Set(held.map((r) => r.roleId));
  const missing = roles.filter((r) => !heldIds.has(r.id));
  if (missing.length > 0) {
    await prisma.userRole.createMany({
      data: missing.map((r) => ({ userId: existing.id, roleId: r.id })),
    });
    console.log(`✔ Repaired roles for ${input.email}: ${missing.map((r) => r.id).join(", ")}`);
  }
  console.log(`• Existing user ${input.email}`);
}

async function main(): Promise<void> {
  // Roles
  for (const roleName of ROLES) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: { description: ROLE_DESCRIPTIONS[roleName] },
      create: { name: roleName, description: ROLE_DESCRIPTIONS[roleName] },
    });
    console.log(`✔ Role: ${roleName}`);
  }

  // Demo users
  for (const demo of DEMO_USERS) {
    await ensureAccount(demo);
  }

  // Env-configured platform admin (ADMIN_EMAIL + ADMIN_PASSWORD).
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    await ensureAccount({
      email: adminEmail,
      username: "admin",
      password: adminPassword,
      displayName: "Platform Admin",
      roles: ["USER", "AUTHOR", "MODERATOR", "ADMIN"],
      verified: true,
    });
  } else if (adminEmail && !adminPassword) {
    console.log("⚠ ADMIN_EMAIL is set but ADMIN_PASSWORD is missing — skipping admin bootstrap.");
  }

  // Categories (upserted by stable id — matches the frontend fixture).
  for (const cat of CATEGORIES) {
    const { id, ...rest } = cat;
    await prisma.category.upsert({
      where: { id },
      update: { ...rest },
      create: { id, ...rest },
    });
    console.log(`✔ Category: ${cat.name}`);
  }

  // Subcategories.
  for (const sub of SUBCATEGORIES) {
    const { id, ...rest } = sub;
    await prisma.subcategory.upsert({
      where: { id },
      update: { ...rest },
      create: { id, ...rest },
    });
    console.log(`✔ Subcategory: ${sub.name}`);
  }

  // Tags
  for (const tag of TAGS) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: { name: tag.name },
      create: tag,
    });
    console.log(`✔ Tag: ${tag.name}`);
  }

  // Sample story for the demo author (idempotent via unique slug).
  const authorUser = await prisma.user.findUnique({
    where: { email: "author@voicesofafrica.example" },
    select: { id: true },
  });
  if (authorUser) {
    const storyTitle = "The Drum That Learned to Sing";
    const storySlug = slugify(storyTitle);
    const storyContent =
      "<p>In a village at the edge of the savannah, a drum sat silent for years.</p>" +
      "<p>One night, the wind moved through its leather and it remembered a rhythm older than memory.</p>";
    const existingStory = await prisma.story.findUnique({ where: { slug: storySlug } });
    if (!existingStory) {
      const category = await prisma.category.findUnique({
        where: { slug: "folklore" },
        select: { id: true },
      });
      const tags = await prisma.tag.findMany({ where: { slug: { in: ["african-stories", "short-story"] } }, select: { id: true } });
      await prisma.story.create({
        data: {
          authorId: authorUser.id,
          createdBy: authorUser.id,
          title: storyTitle,
          slug: storySlug,
          content: storyContent,
          plainTextContent: storyContent.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
          excerpt: "A drum remembers an older rhythm.",
          status: "PUBLISHED",
          publishedAt: new Date(),
          readingTimeMinutes: Math.max(1, Math.round(wordCount(storyContent) / 200)),
          wordCount: wordCount(storyContent),
          categoryId: category?.id ?? null,
          categories: category ? { connect: [{ id: category.id }] } : undefined,
          tags: { connect: tags },
        },
      });
      console.log(`✔ Sample story: ${storyTitle}`);
    } else {
      console.log(`• Existing story ${storyTitle}`);
    }
  }

  console.log("Seeding complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
