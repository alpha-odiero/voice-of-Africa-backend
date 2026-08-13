import type { PublicUser } from "../types";

export interface RegisterInput {
  email: string;
  username: string;
  displayName?: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export interface ChangePasswordInput {
  userId: string;
  currentPassword: string;
  newPassword: string;
  currentSessionId: string | null;
}

/** Request context (IP + user agent) recorded on sessions. */
export interface RequestMeta {
  ipAddress?: string;
  userAgent?: string;
}

export interface AuthResult {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
}

/** Contract implemented by AuthService — used for testing and DI later. */
export interface IAuthService {
  register(
    input: RegisterInput,
    meta?: RequestMeta
  ): Promise<{ user: PublicUser; verificationEmailSent: boolean }>;
  login(input: LoginInput, meta?: RequestMeta): Promise<AuthResult>;
  refresh(refreshToken: string, meta?: RequestMeta): Promise<AuthResult>;
  logout(refreshToken: string | undefined): Promise<void>;
  verifyEmail(token: string): Promise<{ email: string }>;
  resendVerification(email: string): Promise<void>;
  forgotPassword(email: string): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<void>;
  changePassword(input: ChangePasswordInput): Promise<void>;
}
