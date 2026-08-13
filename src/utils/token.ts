import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { SESSION_ID_CLAIM } from "../constants";

const ISSUER = "voices-of-africa-api";
const AUDIENCE = "voices-of-africa";

export interface AccessTokenPayload {
  sub: string; // user id
  email: string;
  [SESSION_ID_CLAIM]: string; // session id (refresh-token row)
  type: "access";
}

/** Signs a short-lived JWT access token. */
export function signAccessToken(payload: {
  sub: string;
  email: string;
  [SESSION_ID_CLAIM]: string;
}): string {
  return jwt.sign(
    { ...payload, type: "access" },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions["expiresIn"],
      issuer: ISSUER,
      audience: AUDIENCE,
    }
  );
}

/** Verifies an access token; returns the decoded payload or throws. */
export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
    issuer: ISSUER,
    audience: AUDIENCE,
  }) as AccessTokenPayload;
}
