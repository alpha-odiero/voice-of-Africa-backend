import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface CreateFeaturedAuthorInput {
  authorId: string;
  featuredBy: string;
  reason?: string | null;
  startsAt?: Date;
  endsAt?: Date | null;
}

export interface ListFeaturedAuthorsQuery {
  page: number;
  limit: number;
  isActive?: boolean;
  search?: string;
}

const authorProfileSelect = {
  author: {
    select: {
      id: true,
      profile: {
        select: {
          username: true,
          displayName: true,
          bio: true,
          avatarMediaId: true,
        },
      },
      _count: {
        select: {
          authoredStories: {
            where: { deletedAt: null, status: "PUBLISHED", isHidden: false },
          },
        },
      },
    },
  },
  curator: {
    select: { id: true, profile: { select: { username: true, displayName: true } } },
  },
} satisfies Prisma.FeaturedAuthorInclude;

export const featuredAuthorRepository = {
  create(input: CreateFeaturedAuthorInput) {
    return prisma.featuredAuthor.create({
      data: {
        authorId: input.authorId,
        featuredBy: input.featuredBy,
        reason: input.reason ?? null,
        startsAt: input.startsAt ?? new Date(),
        endsAt: input.endsAt ?? null,
        isActive: true,
      },
    });
  },

  /** The active curation row for an author, if any. */
  findActiveByAuthor(authorId: string) {
    return prisma.featuredAuthor.findFirst({
      where: { authorId, isActive: true },
      orderBy: { createdAt: "desc" },
    });
  },

  /** Authors currently featured on discovery pages. */
  listActive(limit: number) {
    return prisma.featuredAuthor.findMany({
      where: {
        isActive: true,
        OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }],
      },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
      include: authorProfileSelect,
    });
  },

  /** Admin list with optional filters. */
  async list(query: ListFeaturedAuthorsQuery) {
    const where: Prisma.FeaturedAuthorWhereInput = {
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.search
        ? {
            OR: [
              { author: { profile: { username: { contains: query.search } } } },
              { author: { profile: { displayName: { contains: query.search } } } },
            ],
          }
        : {}),
    };
    const [total, items] = await Promise.all([
      prisma.featuredAuthor.count({ where }),
      prisma.featuredAuthor.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        include: authorProfileSelect,
      }),
    ]);
    return { total, items };
  },

  async findById(id: string) {
    return prisma.featuredAuthor.findUnique({ where: { id }, include: authorProfileSelect });
  },

  /** Deactivates every active curation row for the author (used before re-featuring). */
  deactivateByAuthor(authorId: string) {
    return prisma.featuredAuthor.updateMany({
      where: { authorId, isActive: true },
      data: { isActive: false, updatedAt: new Date() },
    });
  },

  /** Deactivates a single curation row (admin toggle). */
  deactivate(id: string) {
    return prisma.featuredAuthor.update({
      where: { id },
      data: { isActive: false },
    });
  },
};
