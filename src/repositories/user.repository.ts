import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/database";

/** Fields safe to expose publicly (no password hash, no deletedAt). */
const publicSelect = {
  id: true,
  email: true,
  isEmailVerified: true,
  isActive: true,
  lastLoginAt: true,
  failedLoginAttempts: true,
  lockedUntil: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

const credentialsSelect = {
  ...publicSelect,
  passwordHash: true,
  deletedAt: true,
} satisfies Prisma.UserSelect;

/** Shape used by admin list/detail responses (includes email, excludes secrets). */
export const userItemSelect = {
  id: true,
  email: true,
  isEmailVerified: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
  userRoles: { select: { role: { select: { name: true } } } },
} satisfies Prisma.UserSelect;

export type UserItem = Prisma.UserGetPayload<{ select: typeof userItemSelect }>;

export interface UpdateProfileInput {
  username?: string;
  displayName?: string | null;
  bio?: string | null;
  websiteUrl?: string | null;
  location?: string | null;
  avatarMediaId?: string | null;
}

export interface ListUsersInput {
  page: number;
  limit: number;
  search?: string;
  role?: string;
  sortBy: "createdAt" | "lastLoginAt" | "email";
  sortOrder: "asc" | "desc";
}

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  username: string;
  displayName?: string;
  roleNames: string[];
}

export const userRepository = {
  /** Finds a user by email including the password hash (auth only). */
  findByEmailWithCredentials(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: credentialsSelect,
    });
  },

  findCredentialsById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { ...credentialsSelect, id: true, email: true },
    });
  },

  findById(id: string) {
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
            avatarMedia: { select: { url: true, format: true } },
          },
        },
        userRoles: { select: { role: { select: { name: true } } } },
      },
    });
  },

  /** Resolves a user by UUID or username (public shape). */
  findByIdentifier(identifier: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    return prisma.user.findFirst({
      where: isUuid ? { id: identifier } : { profile: { username: identifier } },
      select: {
        id: true,
        isActive: true,
        profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
        userRoles: { select: { role: { select: { name: true } } } },
      },
    });
  },

  /** Authors (users holding the AUTHOR role) with public data + published-story counts. */
  async listAuthors(page: number, limit: number) {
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
              authoredStories: { where: { deletedAt: null, status: "PUBLISHED", isHidden: false } },
            },
          },
        },
      }),
    ]);
    return { total, items };
  },

  /** Keyword search across author usernames and display names. */
  async searchAuthors(q: string, page: number, limit: number) {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      isActive: true,
      userRoles: { some: { role: { name: "AUTHOR" } } },
      OR: [
        { profile: { username: { contains: q } } },
        { profile: { displayName: { contains: q } } },
      ],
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
              authoredStories: { where: { deletedAt: null, status: "PUBLISHED", isHidden: false } },
            },
          },
        },
      }),
    ]);
    return { total, items };
  },

  findProfileByUsername(username: string) {
    return prisma.profile.findUnique({
      where: { username },
      select: { id: true, userId: true },
    });
  },

  /**
   * Creates a user with its profile and role assignments atomically.
   * Fails the whole transaction if any role name does not exist.
   *
   * Timeouts are generous because TiDB serverless can take several seconds
   * per statement while an idle cluster wakes up.
   */
  async createUserWithProfile(input: CreateUserInput) {
    return prisma.$transaction(
      async (tx) => {
        const roles = await tx.role.findMany({
          where: { name: { in: input.roleNames } },
          select: { id: true },
        });

        if (roles.length !== input.roleNames.length) {
          throw new Error("One or more roles do not exist");
        }

        const user = await tx.user.create({
          data: { email: input.email, passwordHash: input.passwordHash },
          select: { id: true },
        });

        await tx.profile.create({
          data: { userId: user.id, username: input.username, displayName: input.displayName },
        });

        await tx.userRole.createMany({
          data: roles.map((r) => ({ userId: user.id, roleId: r.id })),
        });

        return tx.user.findUniqueOrThrow({
          where: { id: user.id },
          select: {
            ...publicSelect,
            profile: { select: { username: true, displayName: true, avatarMediaId: true, bio: true } },
            userRoles: { select: { role: { select: { name: true } } } },
          },
        });
      },
      { maxWait: 30000, timeout: 90000 }
    );
  },

  updateLastLogin(id: string) {
    return prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date(), failedLoginAttempts: 0 },
    });
  },

  setFailedLoginAttempts(id: string, count: number) {
    return prisma.user.update({ where: { id }, data: { failedLoginAttempts: count } });
  },

  setLockedUntil(id: string, date: Date) {
    return prisma.user.update({ where: { id }, data: { lockedUntil: date } });
  },

  updatePassword(id: string, passwordHash: string) {
    return prisma.user.update({ where: { id }, data: { passwordHash } });
  },

  setEmailVerified(id: string) {
    return prisma.user.update({ where: { id }, data: { isEmailVerified: true } });
  },

  softDelete(id: string) {
    return prisma.user.update({ where: { id }, data: { deletedAt: new Date() } });
  },

  /** Self-service deletion — the user hides their own account (sessions revoked separately). */
  selfDelete(id: string) {
    return prisma.user.update({ where: { id }, data: { deletedAt: new Date() } });
  },

  // --- Module 2: profile + public + admin ----------------------------------

  /** Updates the authenticated user's own profile (username, bio, etc.). */
  updateProfile(userId: string, input: UpdateProfileInput) {
    const { username, displayName, bio, websiteUrl, location, avatarMediaId } = input;
    return prisma.profile.update({
      where: { userId },
      data: {
        ...(username !== undefined ? { username } : {}),
        ...(displayName !== undefined ? { displayName } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(websiteUrl !== undefined ? { websiteUrl } : {}),
        ...(location !== undefined ? { location } : {}),
        ...(avatarMediaId === undefined
          ? {}
          : avatarMediaId === null
            ? { avatarMedia: { disconnect: true } }
            : { avatarMedia: { connect: { id: avatarMediaId } } }),
      },
      select: { userId: true },
    });
  },

  /**
   * Looks up a public profile by user id (UUID) or username. Only returns
   * active, non-deleted accounts — deleted or deactivated users vanish.
   */
  findPublicByIdentity(identifier: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    const where = isUuid ? { userId: identifier } : { username: identifier };
    return prisma.profile.findFirst({
      where: {
        ...where,
        deletedAt: null,
        user: { deletedAt: null, isActive: true },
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
        user: { select: { userRoles: { select: { role: { select: { name: true } } } } } },
      },
    });
  },

  /** Paginated, filterable admin user list (search + role + sort). */
  async listUsers(input: ListUsersInput) {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(input.search
        ? {
            OR: [
              { email: { contains: input.search } },
              { profile: { username: { contains: input.search } } },
              { profile: { displayName: { contains: input.search } } },
            ],
          }
        : {}),
      ...(input.role ? { userRoles: { some: { role: { name: input.role } } } } : {}),
    };

    const orderBy: Prisma.UserOrderByWithRelationInput =
      input.sortBy === "lastLoginAt"
        ? { lastLoginAt: input.sortOrder }
        : input.sortBy === "email"
          ? { email: input.sortOrder }
          : { createdAt: input.sortOrder };

    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip: (input.page - 1) * input.limit,
        take: input.limit,
        orderBy,
        select: userItemSelect,
      }),
    ]);

    return { total, items };
  },

  /** Full admin view of a single user (used to return the result of an update). */
  findByIdForAdmin(id: string) {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: userItemSelect,
    });
  },

  /** Returns the current role names of a user (e.g. for the last-admin guard). */
  async getRoleNames(userId: string) {
    const rows = await prisma.userRole.findMany({
      where: { userId },
      select: { role: { select: { name: true } } },
    });
    return rows.map((r) => r.role.name);
  },

  /** True when every given role name exists in the roles table. */
  async roleNamesExist(names: string[]) {
    const found = await prisma.role.findMany({
      where: { name: { in: names } },
      select: { name: true },
    });
    return found.length === names.length;
  },

  /** Count of other active, non-deleted ADMIN users (excludes `userId`). */
  countActiveAdminsExcluding(userId: string) {
    return prisma.user.count({
      where: {
        id: { not: userId },
        deletedAt: null,
        isActive: true,
        userRoles: { some: { role: { name: "ADMIN" } } },
      },
    });
  },

  /** Active staff (ADMIN or MODERATOR) used for moderation notifications. */
  listStaff() {
    return prisma.user.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        userRoles: { some: { role: { name: { in: ["ADMIN", "MODERATOR"] } } } },
      },
      select: {
        id: true,
        email: true,
        profile: { select: { username: true, displayName: true } },
      },
    });
  },

  /** Replaces the user's full role set inside one transaction. */
  async setRoles(userId: string, roleNames: string[]) {
    return prisma.$transaction(
      async (tx) => {
        const roles = await tx.role.findMany({
          where: { name: { in: roleNames } },
          select: { id: true },
        });
        if (roles.length !== roleNames.length) {
          throw new Error("One or more roles do not exist");
        }
        await tx.userRole.deleteMany({ where: { userId } });
        await tx.userRole.createMany({
          data: roles.map((r) => ({ userId, roleId: r.id })),
        });
      },
      { maxWait: 30000, timeout: 90000 }
    );
  },

  /** Admin edits to account status (activation / email verification). */
  updateById(id: string, data: { isActive?: boolean; isEmailVerified?: boolean }) {
    return prisma.user.update({ where: { id }, data, select: userItemSelect });
  },

  /**
   * Changes the account email and immediately invalidates verification so the
   * user must re-verify the new address before it can be used for logins/email.
   */
  updateEmail(id: string, email: string) {
    return prisma.user.update({
      where: { id },
      data: { email, isEmailVerified: false },
      select: { id: true, email: true, isEmailVerified: true },
    });
  },
};
