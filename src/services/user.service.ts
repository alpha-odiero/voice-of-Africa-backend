import { Prisma } from "../../generated/prisma/client";
import { HTTP_STATUS, USER_ROLES } from "../constants";
import { USER_EVENTS, appEvents } from "../events";
import type {
  AdminUpdateUserInput,
  CurrentUser,
  IUserService,
  ListUsersQuery,
  PaginatedUsers,
  UpdateMeInput,
  UserListItem,
} from "../interfaces/user";
import type { PublicProfile } from "../types";
import { mediaRepository } from "../repositories/media.repository";
import { sessionRepository } from "../repositories/session.repository";
import { storyRepository } from "../repositories/story.repository";
import { userRepository } from "../repositories/user.repository";
import type { UserItem } from "../repositories/user.repository";
import { AppError } from "../utils/AppError";
import { auditService } from "./audit.service";
import { authService } from "./auth.service";
import { uploadService } from "./upload.service";

/** Maps a `/users/me` row (PublicUser shape + roles) to the API response. */
function toCurrentUser(
  user: Awaited<ReturnType<typeof userRepository.findById>>
): CurrentUser {
  if (!user) {
    throw new Error("Cannot map an empty user");
  }
  const profile = user.profile
    ? {
        username: user.profile.username,
        displayName: user.profile.displayName,
        avatarMediaId: user.profile.avatarMediaId,
        bio: user.profile.bio,
        name: user.profile.displayName ?? null,
        profileImage: user.profile.avatarMedia?.url ?? null,
      }
    : null;
  return {
    id: user.id,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile,
    roles: user.userRoles.map((ur) => ur.role.name),
  };
}

/** Maps an admin-list row to the API response (role names flattened). */
function toListItem(user: UserItem): UserListItem {
  return {
    id: user.id,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile: user.profile,
    roles: user.userRoles.map((ur) => ur.role.name),
  };
}

export class UserService implements IUserService {
  /** Current user (profile + roles) for the authenticated caller. */
  async getMe(userId: string): Promise<CurrentUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }
    return toCurrentUser(user);
  }

  /** Updates the caller's own public profile; username conflicts return 409. */
  async updateMe(input: UpdateMeInput): Promise<CurrentUser> {
    if (input.username) {
      const existing = await userRepository.findProfileByUsername(input.username);
      if (existing && existing.userId !== input.userId) {
        throw new AppError("This username is already taken", HTTP_STATUS.CONFLICT);
      }
    }

    const normalizedEmail = input.email?.trim().toLowerCase();
    const emailChanged = Boolean(normalizedEmail);
    if (normalizedEmail) {
      const existingEmail = await userRepository.findByEmailWithCredentials(normalizedEmail);
      if (existingEmail && existingEmail.id !== input.userId && !existingEmail.deletedAt) {
        throw new AppError("This email is already in use", HTTP_STATUS.CONFLICT);
      }
      if (!existingEmail || existingEmail.email !== normalizedEmail) {
        await userRepository.updateEmail(input.userId, normalizedEmail);
        // New address must be verified before it can be used to log in.
        await auditService.log({
          userId: input.userId,
          action: "USER_EMAIL_CHANGED",
          resourceType: "User",
          resourceId: input.userId,
          metadata: { email: normalizedEmail, verificationRequired: true },
        });
      }
    }

    // `name` is a convenience alias for `displayName`; explicit displayName wins.
    const displayName = input.displayName !== undefined ? input.displayName : input.name;
    const profileData = {
      username: input.username,
      ...(displayName !== undefined ? { displayName } : {}),
      bio: input.bio,
      websiteUrl: input.websiteUrl,
      location: input.location,
      avatarMediaId: input.avatarMediaId,
    };
    const hasProfileChanges = Object.values(profileData).some((v) => v !== undefined);

    if (hasProfileChanges) {
      try {
        await userRepository.updateProfile(input.userId, profileData);
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError) {
          if (err.code === "P2002") {
            throw new AppError("This username is already taken", HTTP_STATUS.CONFLICT);
          }
          if (err.code === "P2003") {
            throw new AppError("Avatar media does not exist", HTTP_STATUS.BAD_REQUEST);
          }
        }
        throw err;
      }
    }

    if (emailChanged || hasProfileChanges) {
      await auditService.log({
        userId: input.userId,
        action: "USER_PROFILE_UPDATED",
        resourceType: "User",
        resourceId: input.userId,
        metadata: {
          emailChanged,
          fields: Object.keys(input).filter((k) => k !== "userId"),
        },
      });
      appEvents.emit(USER_EVENTS.PROFILE_UPDATED, { userId: input.userId });
    }

    return this.getMe(input.userId);
  }

  /** Public profile by user id or username. Never leaks the email address. */
  async getPublicProfile(identifier: string): Promise<PublicProfile> {
    const profile = await userRepository.findPublicByIdentity(identifier);
    if (!profile) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    return {
      id: profile.userId,
      username: profile.username,
      displayName: profile.displayName,
      bio: profile.bio,
      websiteUrl: profile.websiteUrl,
      location: profile.location,
      avatarMediaId: profile.avatarMediaId,
      profileImage: profile.avatarMedia?.url ?? null,
      createdAt: profile.createdAt,
      roles: profile.user.userRoles.map((ur) => ur.role.name),
    };
  }

  /** Admin-only paginated user list. */
  async listUsers(query: ListUsersQuery): Promise<PaginatedUsers> {
    const { total, items } = await userRepository.listUsers(query);
    return {
      items: items.map(toListItem),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  /** Admin edits to a user: roles, activation status, email verification. */
  async updateUser(input: AdminUpdateUserInput): Promise<UserListItem> {
    const target = await userRepository.findCredentialsById(input.targetUserId);
    if (!target || target.deletedAt) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }

    // Self-protection: an admin can never lock themselves out.
    if (input.targetUserId === input.actorUserId) {
      if (input.isActive === false) {
        throw new AppError("You cannot deactivate your own account", HTTP_STATUS.BAD_REQUEST);
      }
      if (input.roles) {
        throw new AppError("You cannot change your own roles", HTTP_STATUS.BAD_REQUEST);
      }
    }

    if (input.roles) {
      const exist = await userRepository.roleNamesExist(input.roles);
      if (!exist) {
        throw new AppError("One or more roles do not exist", HTTP_STATUS.BAD_REQUEST);
      }

      const isRemovingAdmin =
        !input.roles.includes(USER_ROLES.ADMIN) &&
        (await userRepository.getRoleNames(input.targetUserId)).includes(USER_ROLES.ADMIN);
      if (isRemovingAdmin) {
        const remaining = await userRepository.countActiveAdminsExcluding(input.targetUserId);
        if (remaining < 1) {
          throw new AppError("Cannot remove the last administrator", HTTP_STATUS.BAD_REQUEST);
        }
      }

      await userRepository.setRoles(input.targetUserId, input.roles);
      appEvents.emit(USER_EVENTS.ROLES_CHANGED, {
        userId: input.targetUserId,
        roles: input.roles,
        actorUserId: input.actorUserId,
      });
    }

    if (input.isActive !== undefined || input.isEmailVerified !== undefined) {
      await userRepository.updateById(input.targetUserId, {
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.isEmailVerified !== undefined ? { isEmailVerified: input.isEmailVerified } : {}),
      });
      appEvents.emit(USER_EVENTS.STATUS_CHANGED, {
        userId: input.targetUserId,
        actorUserId: input.actorUserId,
        isActive: input.isActive,
        isEmailVerified: input.isEmailVerified,
      });
    }

    const updated = await userRepository.findByIdForAdmin(input.targetUserId);
    if (!updated) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }
    return toListItem(updated);
  }

  /** Admin soft-delete: account hidden, all sessions revoked immediately. */
  async softDeleteUser(targetUserId: string, actorUserId: string): Promise<void> {
    if (targetUserId === actorUserId) {
      throw new AppError("You cannot delete your own account", HTTP_STATUS.BAD_REQUEST);
    }

    const target = await userRepository.findCredentialsById(targetUserId);
    if (!target || target.deletedAt) {
      throw new AppError("User not found", HTTP_STATUS.NOT_FOUND);
    }

    const isAdmin = (await userRepository.getRoleNames(targetUserId)).includes(USER_ROLES.ADMIN);
    if (isAdmin) {
      const remaining = await userRepository.countActiveAdminsExcluding(targetUserId);
      if (remaining < 1) {
        throw new AppError("Cannot delete the last administrator", HTTP_STATUS.BAD_REQUEST);
      }
    }

    await userRepository.softDelete(targetUserId);
    await sessionRepository.revokeAllByUserId(targetUserId);
    appEvents.emit(USER_EVENTS.DELETED, { userId: targetUserId, actorUserId });
  }

  /**
   * Self-service account deletion: hides the account and revokes every session.
   * The caller's own account is the only target allowed here.
   */
  async selfDelete(userId: string): Promise<void> {
    const target = await userRepository.findCredentialsById(userId);
    if (!target || target.deletedAt) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }
    await userRepository.selfDelete(userId);
    await sessionRepository.revokeAllByUserId(userId);
    appEvents.emit(USER_EVENTS.DELETED, { userId, actorUserId: userId });
  }

  /** Updates only the avatar media reference on the caller's profile. */
  async updateAvatar(userId: string, avatarMediaId: string): Promise<CurrentUser> {
    try {
      await userRepository.updateProfile(userId, { avatarMediaId });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
        throw new AppError("Avatar media does not exist", HTTP_STATUS.BAD_REQUEST);
      }
      throw err;
    }
    appEvents.emit(USER_EVENTS.PROFILE_UPDATED, { userId });
    return this.getMe(userId);
  }

  /**
   * Uploads a new profile image, attaches it to the caller's profile and then
   * garbage-collects the previous avatar when the caller still owns it.
   */
  async updateProfileImage(
    userId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string; size: number }
  ): Promise<CurrentUser> {
    const current = await userRepository.findById(userId);
    const previousAvatarId = current?.profile?.avatarMediaId ?? null;

    const media = await uploadService.store(file, userId, { purpose: "PROFILE_IMAGE" });
    try {
      await userRepository.updateProfile(userId, { avatarMediaId: media.id });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
        throw new AppError("Profile image could not be attached", HTTP_STATUS.BAD_REQUEST);
      }
      throw err;
    }

    await auditService.log({
      userId,
      action: "USER_PROFILE_IMAGE_UPDATED",
      resourceType: "Media",
      resourceId: media.id,
      metadata: { format: media.format },
    });

    if (previousAvatarId && previousAvatarId !== media.id) {
      try {
        if (await mediaRepository.owns(previousAvatarId, userId)) {
          await uploadService.remove(previousAvatarId, userId, false);
        }
      } catch {
        // The old avatar is already gone — nothing to clean up.
      }
    }

    appEvents.emit(USER_EVENTS.PROFILE_UPDATED, { userId });
    return this.getMe(userId);
  }

  /** Changes the caller's own password (delegates to AuthService) and audits it. */
  async changeMyPassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    currentSessionId: string | null
  ): Promise<void> {
    await authService.changePassword({ userId, currentPassword, newPassword, currentSessionId });
    await auditService.log({
      userId,
      action: "USER_PASSWORD_CHANGED",
      resourceType: "User",
      resourceId: userId,
    });
  }

  /** Published stories by a user id or username (public). */
  async listUserStories(identifier: string, page: number, limit: number) {
    const { total, items } = await storyRepository.listByUserIdentifier(identifier, page, limit);
    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /** Public list of authors (users with the AUTHOR role). */
  async listAuthors(page: number, limit: number) {
    const { total, items } = await userRepository.listAuthors(page, limit);
    return {
      items: items.map((u) => ({
        id: u.id,
        username: u.profile?.username ?? null,
        displayName: u.profile?.displayName ?? null,
        avatarMediaId: u.profile?.avatarMediaId ?? null,
        bio: u.profile?.bio ?? null,
        publishedStoryCount: u._count.authoredStories,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /** Keyword search across authors (username / display name). */
  async searchAuthors(q: string, page: number, limit: number) {
    const { total, items } = await userRepository.searchAuthors(q, page, limit);
    return {
      items: items.map((u) => ({
        id: u.id,
        username: u.profile?.username ?? null,
        displayName: u.profile?.displayName ?? null,
        avatarMediaId: u.profile?.avatarMediaId ?? null,
        bio: u.profile?.bio ?? null,
        publishedStoryCount: u._count.authoredStories,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const userService: IUserService = new UserService();
