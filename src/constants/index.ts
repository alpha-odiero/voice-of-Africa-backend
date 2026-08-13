/** Shared application constants. */

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  PAYLOAD_TOO_LARGE: 413,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  SERVICE_UNAVAILABLE: 503,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const USER_ROLES = {
  USER: "USER",
  AUTHOR: "AUTHOR",
  MODERATOR: "MODERATOR",
  ADMIN: "ADMIN",
} as const;

export type UserRoleName = (typeof USER_ROLES)[keyof typeof USER_ROLES];

/** Default role assigned to every newly registered account. */
export const DEFAULT_ROLE: UserRoleName = USER_ROLES.USER;

/** Account lockout policy after repeated failed logins. */
export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const ACCOUNT_LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

/** Access-token claim name used to carry the current session id. */
export const SESSION_ID_CLAIM = "sid";
