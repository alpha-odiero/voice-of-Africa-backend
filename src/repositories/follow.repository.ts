import type { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

export interface ListFollowUsersResult {
  total: number;
  items: Array<{
    id: string;
    followedAt: Date;
    profile: {
      username: string;
      displayName: string | null;
      avatarMediaId: string | null;
      bio: string | null;
    } | null;
  }>;
}

/** Follow / followers / following for the self-relation join table. */
export const followRepository = {
  /** True when `followerId` already follows `followingId`. */
  isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return prisma.follow
      .findUnique({
        where: { followerId_followingId: { followerId, followingId } },
        select: { id: true },
      })
      .then(Boolean);
  },

  /** Creates a follow (idempotent; ignores duplicates). */
  async follow(followerId: string, followingId: string): Promise<boolean> {
    if (followerId === followingId) return false;
    await prisma.follow.upsert({
      where: { followerId_followingId: { followerId, followingId } },
      update: {},
      create: { followerId, followingId },
    });
    return true;
  },

  /** Removes a follow (idempotent). */
  async unfollow(followerId: string, followingId: string): Promise<boolean> {
    const result = await prisma.follow.deleteMany({
      where: { followerId, followingId },
    });
    return result.count > 0;
  },

  /** Count of followers for a user (the `followers` relation on User). */
  countFollowers(userId: string) {
    return prisma.follow.count({ where: { followingId: userId } });
  },

  countFollowing(userId: string) {
    return prisma.follow.count({ where: { followerId: userId } });
  },

  /** Paginated list of users following `userId`. */
  async listFollowers(userId: string, page: number, limit: number): Promise<ListFollowUsersResult> {
    const where: Prisma.FollowWhereInput = {
      followingId: userId,
      follower: { deletedAt: null },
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
                select: { username: true, displayName: true, avatarMediaId: true, bio: true },
              },
            },
          },
        },
      }),
    ]);
    return {
      total,
      items: items.map((f) => ({ ...f.follower, followedAt: f.createdAt })),
    };
  },

  /** Paginated list of users `userId` follows. */
  async listFollowing(userId: string, page: number, limit: number): Promise<ListFollowUsersResult> {
    const where: Prisma.FollowWhereInput = {
      followerId: userId,
      following: { deletedAt: null },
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
                select: { username: true, displayName: true, avatarMediaId: true, bio: true },
              },
            },
          },
        },
      }),
    ]);
    return {
      total,
      items: items.map((f) => ({ ...f.following, followedAt: f.createdAt })),
    };
  },

  /** Ids of every account the user follows (used by the feed). */
  listFollowingIds(userId: string): Promise<string[]> {
    return prisma.follow
      .findMany({ where: { followerId: userId }, select: { followingId: true } })
      .then((rows) => rows.map((r) => r.followingId));
  },
};
