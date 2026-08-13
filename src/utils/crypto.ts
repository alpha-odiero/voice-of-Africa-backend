import { createHash, randomBytes } from "crypto";

/** SHA-256 hex digest — used to store opaque tokens at rest. */
export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Cryptographically secure random token (hex). */
export function randomToken(bytes: number = 48): string {
  return randomBytes(bytes).toString("hex");
}
