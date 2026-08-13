import { HTTP_STATUS } from "../constants";
import { catalogRepository } from "../repositories/catalog.repository";
import { storyRepository } from "../repositories/story.repository";
import { AppError } from "../utils/AppError";
import { paginationMeta } from "../utils/pagination";
import { slugify } from "../utils/slug";

type CategoryInput = {
  name: string;
  slug?: string;
  description?: string | null;
  icon?: string | null;
  parentId?: string | null;
};

type UpdateCategoryInput = Partial<Omit<CategoryInput, "name">> & { name?: string };

/** Maps a repository category row (with subcategories) to the API shape. */
function toCategorySummary(c: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  _count: { storiesByCategory: number };
  subcategories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    icon: string | null;
    _count: { stories: number };
  }>;
}) {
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
      storyCount: s._count.stories,
    })),
  };
}

function toSubcategorySummary(s: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  parentId?: string | null;
  _count?: { stories: number };
}) {
  return {
    id: s.id,
    name: s.name,
    slug: s.slug,
    description: s.description,
    icon: s.icon,
    parentId: s.parentId ?? null,
    storyCount: s._count?.stories ?? 0,
  };
}

/** Maps a Prisma unique-constraint error into a 409. */
function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { code?: string }).code === "P2002"
  );
}

export const catalogService = {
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
      storyCount: t._count.stories,
    }));
  },

  /** Published stories in a category, by slug or id. */
  async categoryStories(identifier: string, page: number, limit: number) {
    const category = await catalogRepository.findCategoryByIdentifier(identifier);
    if (!category) {
      throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listByCategory(category.id, page, limit);
    return {
      category: toCategorySummary(category),
      items,
      pagination: paginationMeta(page, limit, total),
    };
  },

  /** Published stories in a subcategory, scoped by its parent category slug. */
  async subcategoryStories(categorySlug: string, subcategorySlug: string, page: number, limit: number) {
    const subcategory = await catalogRepository.findSubcategoryByParentAndSlug(categorySlug, subcategorySlug);
    if (!subcategory) {
      throw new AppError("Subcategory not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listBySubcategory(subcategory.id, page, limit);
    return {
      category: toSubcategorySummary(subcategory),
      parent: { id: subcategory.category.id, name: subcategory.category.name, slug: subcategory.category.slug },
      items,
      pagination: paginationMeta(page, limit, total),
    };
  },

  /** Published stories with a tag, by slug or id. */
  async tagStories(identifier: string, page: number, limit: number) {
    const tag = await catalogRepository.findTagByIdentifier(identifier);
    if (!tag) {
      throw new AppError("Tag not found", HTTP_STATUS.NOT_FOUND);
    }
    const { total, items } = await storyRepository.listByTag(tag.id, page, limit);
    return { tag, items, pagination: paginationMeta(page, limit, total) };
  },

  async searchTags(query: string, limit = 20) {
    const items = await catalogRepository.searchTags(query, limit);
    return items.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      storyCount: t._count.stories,
    }));
  },

  // --- admin CRUD ---------------------------------------------------------

  /** Creates a top-level category, or a subcategory when `parentId` is set. */
  async createCategory(input: CategoryInput) {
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
          icon: input.icon,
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
        icon: input.icon,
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
  async updateCategory(identifier: string, input: UpdateCategoryInput) {
    const subcategory = await catalogRepository.findSubcategoryByIdentifier(identifier);
    const category = subcategory ? null : await catalogRepository.findCategoryByIdentifier(identifier);
    if (!subcategory && !category) {
      throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
    }

    if (subcategory) {
      const data: {
        categoryId?: string;
        name?: string;
        slug?: string;
        description?: string | null;
        icon?: string | null;
      } = {};
      if (input.name !== undefined) data.name = input.name;
      if (input.slug !== undefined) data.slug = slugify(input.slug);
      if (input.description !== undefined) data.description = input.description;
      if (input.icon !== undefined) data.icon = input.icon;
      if (input.parentId) {
        const parent = await catalogRepository.findCategoryByIdentifier(input.parentId);
        if (!parent) {
          throw new AppError("Parent category not found", HTTP_STATUS.NOT_FOUND);
        }
        data.categoryId = parent.id;
      }
      const parentId = data.categoryId ?? subcategory.categoryId;
      if (data.slug && data.slug !== subcategory.slug && (await catalogRepository.subcategorySlugExists(parentId, data.slug))) {
        throw new AppError("Subcategory slug already exists in this category", HTTP_STATUS.CONFLICT);
      }
      try {
        return await catalogRepository.updateSubcategory(subcategory.id, data);
      } catch (err) {
        if (isUniqueViolation(err)) {
          throw new AppError("A subcategory with this name already exists", HTTP_STATUS.CONFLICT);
        }
        throw err;
      }
    }

    // Top-level category.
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
          icon: input.icon ?? category.icon,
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
    const data: { name?: string; slug?: string; description?: string | null; icon?: string | null } = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.slug !== undefined) data.slug = slugify(input.slug);
    if (input.description !== undefined) data.description = input.description;
    if (input.icon !== undefined) data.icon = input.icon;
    if (data.slug && data.slug !== category.slug && (await catalogRepository.categorySlugExists(data.slug))) {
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
  async removeCategory(identifier: string) {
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

  async createTag(input: { name: string; slug?: string }) {
    const slug = input.slug ? slugify(input.slug) : slugify(input.name);
    if (!slug) {
      throw new AppError("A valid slug could not be derived from the name", HTTP_STATUS.BAD_REQUEST);
    }
    if (await catalogRepository.tagSlugExists(slug)) {
      throw new AppError("Tag slug already exists", HTTP_STATUS.CONFLICT);
    }
    return catalogRepository.createTag({ name: input.name, slug });
  },

  async updateTag(identifier: string, input: { name?: string; slug?: string }) {
    const tag = await catalogRepository.findTagByIdentifier(identifier);
    if (!tag) {
      throw new AppError("Tag not found", HTTP_STATUS.NOT_FOUND);
    }
    const data: { name?: string; slug?: string } = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.slug !== undefined) data.slug = slugify(input.slug);
    return catalogRepository.updateTag(tag.id, data);
  },

  async removeTag(identifier: string) {
    const tag = await catalogRepository.findTagByIdentifier(identifier);
    if (!tag) {
      throw new AppError("Tag not found", HTTP_STATUS.NOT_FOUND);
    }
    try {
      await catalogRepository.removeTag(tag.id);
    } catch {
      throw new AppError("Tag is in use and cannot be deleted", HTTP_STATUS.CONFLICT);
    }
  },
};
