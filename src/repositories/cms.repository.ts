import { prisma } from "../config/database";

/** Well-known CMS keys stored in the `SystemSetting` key/value table. */
export const CMS_SETTING_KEYS = {
  NAVIGATION: "cms.navigation",
  SETTINGS: "cms.settings",
  HOMEPAGE: "cms.homepage",
} as const;

export const cmsRepository = {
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
        updatedAt: true,
      },
    });
  },

  findBySlug(slug: string, onlyPublished = false) {
    return prisma.cmsPage.findFirst({
      where: { slug, ...(onlyPublished ? { published: true } : {}) },
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        published: true,
        updatedAt: true,
      },
    });
  },

  updatePage(slug: string, data: { title?: string; content?: string; published?: boolean }, updatedBy: string) {
    return prisma.cmsPage.update({
      where: { slug },
      data: { ...data, updatedBy },
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        published: true,
        updatedAt: true,
      },
    });
  },

  /** Returns the parsed JSON value of a CMS setting (or null). */
  async getSetting(key: string): Promise<unknown> {
    const row = await prisma.systemSetting.findUnique({ where: { key } });
    if (!row) return null;
    try {
      return JSON.parse(row.value);
    } catch {
      return null;
    }
  },

  /** Stores a JSON value under a CMS setting key. */
  async setSetting(key: string, value: unknown, updatedBy: string): Promise<void> {
    await prisma.systemSetting.upsert({
      where: { key },
      update: { value: JSON.stringify(value), updatedBy },
      create: { key, value: JSON.stringify(value), updatedBy },
    });
  },
};
