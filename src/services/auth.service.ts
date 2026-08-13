import { env } from "../config/env";
import { logger } from "../config/logger";
import {
  ACCOUNT_LOCK_DURATION_MS,
  DEFAULT_ROLE,
  HTTP_STATUS,
  MAX_FAILED_LOGIN_ATTEMPTS,
} from "../constants";
import { AUTH_EVENTS, appEvents } from "../events";
import type {
  AuthResult,
  ChangePasswordInput,
  IAuthService,
  LoginInput,
  RegisterInput,
  RequestMeta,
  ResetPasswordInput,
} from "../interfaces/auth";
import { emailVerificationRepository } from "../repositories/email-verification.repository";
import { passwordResetRepository } from "../repositories/password-reset.repository";
import { sessionRepository } from "../repositories/session.repository";
import { userRepository } from "../repositories/user.repository";
import type { PublicUser } from "../types";
import { AppError } from "../utils/AppError";
import { randomToken, sha256 } from "../utils/crypto";
import { comparePassword, hashPassword } from "../utils/password";
import { signAccessToken } from "../utils/token";
import { emailService } from "./email.service";

/**
 * Maps a repository row (which may or may not include `profile`) to the
 * public user shape. Never leaks the password hash.
 */
function toPublicUser(user: Record<string, unknown>): PublicUser {
  return {
    id: user.id as string,
    email: user.email as string,
    isEmailVerified: user.isEmailVerified as boolean,
    isActive: user.isActive as boolean,
    lastLoginAt: (user.lastLoginAt as Date | null) ?? null,
    createdAt: user.createdAt as Date,
    updatedAt: user.updatedAt as Date,
    profile: (user.profile as PublicUser["profile"]) ?? null,
  };
}

export interface RegisterResult {
  user: PublicUser;
  /** False when the account was created but the verification email failed. */
  verificationEmailSent: boolean;
}

export class AuthService implements IAuthService {
  /**
   * Registers a new account atomically (user + profile + USER role), then
   * issues a single-use email-verification token and sends the verification
   * email. If the email fails the account still exists and `verificationEmailSent`
   * is false so the caller can surface a recovery path (resend verification).
   */
  async register(
    input: RegisterInput,
    _meta?: RequestMeta
  ): Promise<RegisterResult> {
    const email = input.email.trim().toLowerCase();

    const existingUser = await userRepository.findByEmailWithCredentials(email);
    if (existingUser) {
      throw new AppError("An account with this email already exists", HTTP_STATUS.CONFLICT);
    }

    const existingProfile = await userRepository.findProfileByUsername(input.username);
    if (existingProfile) {
      throw new AppError("This username is already taken", HTTP_STATUS.CONFLICT);
    }

    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.createUserWithProfile({
      email,
      passwordHash,
      username: input.username,
      displayName: input.displayName,
      roleNames: [DEFAULT_ROLE],
    });

    const verificationEmailSent = await this.issueVerificationToken(user.id, email);
    appEvents.emit(AUTH_EVENTS.REGISTERED, { userId: user.id });

    return { user: toPublicUser(user), verificationEmailSent };
  }

  /** Authenticates credentials and creates a long-lived session (refresh token). */
  async login(input: LoginInput, meta?: RequestMeta): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();
    const user = await userRepository.findByEmailWithCredentials(email);
    const now = Date.now();

    if (!user || user.deletedAt) {
      throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED, undefined, false);
    }
    if (!user.isActive) {
      throw new AppError("Account is deactivated", HTTP_STATUS.FORBIDDEN, undefined, false);
    }
    if (user.lockedUntil && user.lockedUntil.getTime() > now) {
      throw new AppError(
        "Account temporarily locked due to too many failed attempts. Try again later.",
        HTTP_STATUS.TOO_MANY_REQUESTS,
        undefined,
        false
      );
    }

    const valid = await comparePassword(input.password, user.passwordHash);
    if (!valid) {
      await this.registerFailedAttempt(user);
      appEvents.emit(AUTH_EVENTS.LOGIN_FAILED, { userId: user.id });
      throw new AppError("Invalid email or password", HTTP_STATUS.UNAUTHORIZED, undefined, false);
    }

    await userRepository.updateLastLogin(user.id);
    const auth = await this.createSession(user.id, user.email, meta);
    appEvents.emit(AUTH_EVENTS.LOGIN_SUCCESS, { userId: user.id, sessionId: auth.sessionId });

    const publicUser = await this.loadPublicUser(user.id);
    return { user: publicUser, accessToken: auth.accessToken, refreshToken: auth.refreshToken };
  }

  /** Rotates a refresh token and returns a fresh token pair. */
  async refresh(refreshToken: string, meta?: RequestMeta): Promise<AuthResult> {
    if (!refreshToken) {
      throw new AppError("Refresh token is required", HTTP_STATUS.UNAUTHORIZED, undefined, false);
    }

    const session = await sessionRepository.findActiveByTokenHash(sha256(refreshToken));
    if (!session) {
      throw new AppError("Invalid refresh token", HTTP_STATUS.UNAUTHORIZED, undefined, false);
    }

    if (session.expiresAt.getTime() < Date.now()) {
      await sessionRepository.revokeById(session.id);
      throw new AppError("Refresh token has expired", HTTP_STATUS.UNAUTHORIZED, undefined, false);
    }

    const user = session.user;
    if (!user || user.deletedAt) {
      throw new AppError("Account no longer exists", HTTP_STATUS.UNAUTHORIZED, undefined, false);
    }
    if (!user.isActive) {
      throw new AppError("Account is deactivated", HTTP_STATUS.FORBIDDEN, undefined, false);
    }

    // Rotate: the presented token is revoked and a new one is issued.
    await sessionRepository.revokeById(session.id);
    const next = await this.createSession(user.id, user.email, meta);
    appEvents.emit(AUTH_EVENTS.REFRESHED, { userId: user.id, sessionId: next.sessionId });

    const publicUser = await this.loadPublicUser(user.id);
    return { user: publicUser, accessToken: next.accessToken, refreshToken: next.refreshToken };
  }

  /** Revokes the session behind the given refresh token. */
  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    const session = await sessionRepository.findActiveByTokenHash(sha256(refreshToken));
    if (session) {
      await sessionRepository.revokeById(session.id);
      appEvents.emit(AUTH_EVENTS.LOGOUT, { userId: session.userId, sessionId: session.id });
    }
  }

  /** Confirms the user's email using a single-use verification token. */
  async verifyEmail(token: string): Promise<{ email: string }> {
    const record = await emailVerificationRepository.findValidByTokenHash(sha256(token));
    if (!record) {
      logger.warn("Email verification rejected: token missing, expired or already used");
      throw new AppError("Invalid or expired verification token", HTTP_STATUS.BAD_REQUEST, undefined, false);
    }

    await emailVerificationRepository.markConsumed(record.id);
    await userRepository.setEmailVerified(record.userId);
    appEvents.emit(AUTH_EVENTS.EMAIL_VERIFIED, { userId: record.userId });

    const user = await userRepository.findById(record.userId);
    return { email: user?.email ?? "" };
  }

  /** Emails a reset link if the account exists (identical response either way). */
  async forgotPassword(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const user = await userRepository.findByEmailWithCredentials(normalized);
    if (!user) return; // never reveal whether the email exists

    const token = randomToken(48);
    const expiresAt = new Date(
      Date.now() + env.PASSWORD_RESET_TOKEN_EXPIRES_MINUTES * 60 * 1000
    );
    await passwordResetRepository.create({
      userId: user.id,
      tokenHash: sha256(token),
      expiresAt,
    });

    appEvents.emit(AUTH_EVENTS.PASSWORD_RESET_REQUESTED, { userId: user.id });
    const sent = await emailService.sendPasswordResetEmail(normalized, token, user.id);
    if (!sent) {
      logger.error("Failed to send password-reset email", { userId: user.id });
    }
  }

  /** Re-sends a verification email to an unverified account (identical response either way). */
  async resendVerification(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const user = await userRepository.findByEmailWithCredentials(normalized);
    if (!user || user.deletedAt) return; // never reveal whether the email exists
    if (user.isEmailVerified) return;

    await this.issueVerificationToken(user.id, normalized);
  }

  /** Sets a new password and revokes every session (single-use token). */
  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const record = await passwordResetRepository.findValidByTokenHash(sha256(input.token));
    if (!record) {
      throw new AppError("Invalid or expired reset token", HTTP_STATUS.BAD_REQUEST, undefined, false);
    }

    await passwordResetRepository.markConsumed(record.id);
    await userRepository.updatePassword(record.userId, await hashPassword(input.password));
    await sessionRepository.revokeAllByUserId(record.userId);
    appEvents.emit(AUTH_EVENTS.PASSWORD_RESET, { userId: record.userId });
  }

  /** Changes the password for the authenticated user; revokes all other sessions. */
  async changePassword(input: ChangePasswordInput): Promise<void> {
    const user = await userRepository.findCredentialsById(input.userId);
    if (!user) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }

    const valid = await comparePassword(input.currentPassword, user.passwordHash);
    if (!valid) {
      throw new AppError("Current password is incorrect", HTTP_STATUS.BAD_REQUEST);
    }

    await userRepository.updatePassword(user.id, await hashPassword(input.newPassword));
    await sessionRepository.revokeByUserIdExcept(user.id, input.currentSessionId ?? undefined);
    appEvents.emit(AUTH_EVENTS.PASSWORD_CHANGED, { userId: user.id });
  }

  // --- private helpers -------------------------------------------------

  private async registerFailedAttempt(user: {
    id: string;
    failedLoginAttempts: number;
  }): Promise<void> {
    const attempts = user.failedLoginAttempts + 1;
    if (attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      await userRepository.setLockedUntil(
        user.id,
        new Date(Date.now() + ACCOUNT_LOCK_DURATION_MS)
      );
      await userRepository.setFailedLoginAttempts(user.id, 0);
    } else {
      await userRepository.setFailedLoginAttempts(user.id, attempts);
    }
  }

  private async createSession(
    userId: string,
    email: string,
    meta?: RequestMeta
  ): Promise<{ refreshToken: string; accessToken: string; sessionId: string }> {
    const refreshToken = randomToken(64);
    const session = await sessionRepository.create({
      userId,
      refreshTokenHash: sha256(refreshToken),
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000),
    });

    const accessToken = signAccessToken({ sub: userId, email, sid: session.id });
    return { refreshToken, accessToken, sessionId: session.id };
  }

  /**
   * Issues a single-use verification token (hashing it at rest) and emails it.
   * Any previous unused token for the user is invalidated first, so only the
   * latest token can ever verify the account. Returns whether the email send
   * was accepted by the provider; send failures are logged but not rethrown so
   * registration is never lost.
   */
  private async issueVerificationToken(userId: string, email: string): Promise<boolean> {
    const token = randomToken(48);
    const expiresAt = new Date(
      Date.now() + env.EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES * 60 * 1000
    );
    await emailVerificationRepository.invalidatePendingForUser(userId);
    await emailVerificationRepository.create({
      userId,
      tokenHash: sha256(token),
      expiresAt,
    });

    const sent = await emailService.sendVerificationEmail(email, token, userId);
    if (sent) {
      logger.info("Verification email sent", {
        userId,
        expiresInMinutes: env.EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES,
      });
    } else {
      logger.error("Failed to send verification email", { userId, email });
    }
    return sent;
  }

  private async loadPublicUser(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError("Account not found", HTTP_STATUS.NOT_FOUND);
    }
    return toPublicUser(user);
  }
}

export const authService: IAuthService = new AuthService();
