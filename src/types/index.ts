import type { ProfileModel, UserModel } from "../../generated/prisma/models";

/** Public shape of a user — password hashes and other secrets are never exposed. */
export type PublicUser = Pick<
  UserModel,
  "id" | "email" | "isEmailVerified" | "isActive" | "lastLoginAt" | "createdAt" | "updatedAt"
> & {
  profile: Pick<ProfileModel, "username" | "displayName" | "avatarMediaId" | "bio"> | null;
};

/**
 * Profile enriched for the account owner (GET /users/me) with a ready-to-use
 * image URL and a `name` convenience field. Never exposes secrets.
 */
export type ProfileWithImage = Pick<
  ProfileModel,
  "username" | "displayName" | "avatarMediaId" | "bio"
> & {
  profileImage: string | null;
  name: string | null;
};

/**
 * Publicly visible profile served by GET /users/:id — intentionally omits the
 * email address and any account-management fields so strangers cannot scrape them.
 */
export interface PublicProfile {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  websiteUrl: string | null;
  location: string | null;
  avatarMediaId: string | null;
  profileImage: string | null;
  createdAt: Date;
  roles: string[];
}

/** Identity attached to `req.user` by the `authenticate` middleware. */
export interface AuthenticatedUser {
  id: string;
  email: string;
  roles: string[];
  sessionId: string | null;
}

/** Standard API response envelope. */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors: Array<{ field?: string; message: string }>;
}
