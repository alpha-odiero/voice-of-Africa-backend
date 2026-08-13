import { env } from "../config/env";

export const REFRESH_COOKIE_NAME = "refreshToken";

/**
 * Refresh tokens travel in an HTTP-only cookie.
 * `path` is scoped to the auth router so the cookie is never sent to other routes.
 */
export function refreshCookieOptions(): {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
} {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax",
    path: `/api${env.API_VERSION ? `/${env.API_VERSION}` : ""}/auth`,
    maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  };
}
