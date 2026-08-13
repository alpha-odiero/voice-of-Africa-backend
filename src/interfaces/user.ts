import type { ProfileModel } from "../../generated/prisma/models";
import type { ProfileWithImage, PublicProfile, PublicUser } from "../types";

/** Response shape of GET /users/me — the public user plus current role names. */
export interface CurrentUser extends Omit<PublicUser, "profile"> {
  profile: ProfileWithImage | null;
  roles: string[];
}

/** One row returned by the admin user list / admin user update. */
export interface UserListItem {
  id: string;
  email: string;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  profile: Pick<ProfileModel, "username" | "displayName" | "avatarMediaId" | "bio"> | null;
  roles: string[];
}

export interface PaginatedUsers {
  items: UserListItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface UpdateMeInput {
  userId: string;
  email?: string;
  username?: string;
  /** Alias for `displayName` accepted for convenience (maps to the same column). */
  name?: string | null;
  displayName?: string | null;
  bio?: string | null;
  websiteUrl?: string | null;
  location?: string | null;
  avatarMediaId?: string | null;
}

export interface ListUsersQuery {
  page: number;
  limit: number;
  search?: string;
  role?: string;
  sortBy: "createdAt" | "lastLoginAt" | "email";
  sortOrder: "asc" | "desc";
}

export interface AdminUpdateUserInput {
  targetUserId: string;
  actorUserId: string;
  isActive?: boolean;
  isEmailVerified?: boolean;
  roles?: string[];
}

/** Contract implemented by UserService — used for testing and DI later. */
export interface IUserService {
  getMe(userId: string): Promise<CurrentUser>;
  updateMe(input: UpdateMeInput): Promise<CurrentUser>;
  getPublicProfile(identifier: string): Promise<PublicProfile>;
  listUsers(query: ListUsersQuery): Promise<PaginatedUsers>;
  updateUser(input: AdminUpdateUserInput): Promise<UserListItem>;
  softDeleteUser(targetUserId: string, actorUserId: string): Promise<void>;
  selfDelete(userId: string): Promise<void>;
  updateAvatar(userId: string, avatarMediaId: string): Promise<CurrentUser>;
  updateProfileImage(userId: string, file: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
  }): Promise<CurrentUser>;
  changeMyPassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    currentSessionId: string | null
  ): Promise<void>;
  listUserStories(
    identifier: string,
    page: number,
    limit: number
  ): Promise<{ items: unknown[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>;
  listAuthors(
    page: number,
    limit: number
  ): Promise<{ items: unknown[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>;
  searchAuthors(
    q: string,
    page: number,
    limit: number
  ): Promise<{ items: unknown[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>;
}
