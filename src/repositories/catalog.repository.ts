import { prisma } from "../config/database";

/** Lookup + listing for categories, subcategories and tags (the "catalog"). */
export const catalogRepository = {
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
            _count: { select: { stories: true } },
          },
        },
      },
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
        _count: { select: { stories: true } },
      },
    });
  },

  /** Returns existing category ids for the given ids (missing ones dropped). */
  async filterExistingCategories(ids: string[]): Promise<string[]> {
    if (ids.length === 0) return [];
    const rows = await prisma.category.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
    return rows.map((r) => r.id);
  },

  async filterExistingTags(ids: string[]): Promise<string[]> {
    if (ids.length === 0) return [];
    const rows = await prisma.tag.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
    return rows.map((r) => r.id);
  },

  categorySlugExists(slug: string): Promise<boolean> {
    return prisma.category.findUnique({ where: { slug }, select: { id: true } }).then(Boolean);
  },

  tagSlugExists(slug: string): Promise<boolean> {
    return prisma.tag.findUnique({ where: { slug }, select: { id: true } }).then(Boolean);
  },

  // --- categories (admin CRUD) ------------------------------------------

  findCategoryByIdentifier(identifier: string) {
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
            _count: { select: { stories: true } },
          },
        },
      },
    });
  },

  createCategory(data: { name: string; slug: string; description?: string | null; icon?: string | null }) {
    return prisma.category.create({ data });
  },

  updateCategory(id: string, data: { name?: string; slug?: string; description?: string | null; icon?: string | null }) {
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
        _count: { select: { storiesByCategory: true } },
      },
    });
  },

  removeCategory(id: string) {
    return prisma.category.delete({ where: { id } });
  },

  // --- subcategories (admin CRUD) ---------------------------------------

  /** Finds a subcategory by its slug scoped to a parent category slug. */
  findSubcategoryByParentAndSlug(categorySlug: string, subcategorySlug: string) {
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
        _count: { select: { stories: true } },
      },
    });
  },

  /** Finds a subcategory by UUID id or its (globally unique) slug. */
  findSubcategoryByIdentifier(identifier: string) {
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
        _count: { select: { stories: true } },
      },
    });
  },

  findCategoryById(id: string) {
    return prisma.category.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true },
    });
  },

  findSubcategoryById(id: string) {
    return prisma.subcategory.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true, categoryId: true },
    });
  },

  subcategorySlugExists(categoryId: string, slug: string): Promise<boolean> {
    return prisma.subcategory
      .findFirst({ where: { categoryId, slug }, select: { id: true } })
      .then(Boolean);
  },

  createSubcategory(data: {
    id?: string;
    categoryId: string;
    name: string;
    slug: string;
    description?: string | null;
    icon?: string | null;
  }) {
    return prisma.subcategory.create({ data });
  },

  updateSubcategory(
    id: string,
    data: {
      categoryId?: string;
      name?: string;
      slug?: string;
      description?: string | null;
      icon?: string | null;
    }
  ) {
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
        _count: { select: { stories: true } },
      },
    });
  },

  removeSubcategory(id: string) {
    return prisma.subcategory.delete({ where: { id } });
  },

  // --- tags (admin CRUD) ------------------------------------------------

  findTagByIdentifier(identifier: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.tag.findFirst({
      where: isUuid ? { id: identifier } : { slug: identifier },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { stories: true } },
      },
    });
  },

  createTag(data: { name: string; slug: string }) {
    return prisma.tag.create({ data });
  },

  updateTag(id: string, data: { name?: string; slug?: string }) {
    return prisma.tag.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        slug: true,
        updatedAt: true,
        _count: { select: { stories: true } },
      },
    });
  },

  removeTag(id: string) {
    return prisma.tag.delete({ where: { id } });
  },

  searchTags(query: string, limit = 20) {
    return prisma.tag.findMany({
      where: { name: { contains: query } },
      orderBy: { name: "asc" },
      take: limit,
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { stories: true } },
      },
    });
  },
};
