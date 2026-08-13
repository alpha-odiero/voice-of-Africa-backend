import { z } from "zod";
import { emailSchema, usernameSchema, uuidSchema } from "./common";

/** Path param for admin routes — a strict UUID user id. */
export const userIdParamsSchema = z.object({ id: uuidSchema });

/** Path param for the public profile route — a UUID or a username. */
export const publicIdentifierParamsSchema = z.object({
  id: z.string().min(1, "Identifier is required").max(50, "Identifier is too long"),
});

/** Trims a text field; empty string means "clear the field" → null. */
function nullableText(max: number, message: string) {
  return z
    .union([
      z.literal("").transform(() => null),
      z.string().trim().max(max, message).transform((v) => v || null),
    ])
    .optional();
}

export const updateMeSchema = z
  .object({
    email: emailSchema.optional(),
    username: usernameSchema.optional(),
    /** Convenience alias for `displayName`. */
    name: nullableText(120, "Display name must be at most 120 characters"),
    displayName: nullableText(120, "Display name must be at most 120 characters"),
    bio: nullableText(2000, "Bio must be at most 2000 characters"),
    websiteUrl: z
      .union([
        z.literal("").transform(() => null),
        z.url("Please provide a valid URL").max(2048),
      ])
      .optional(),
    location: nullableText(160, "Location must be at most 160 characters"),
    avatarMediaId: uuidSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be at least 1").default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must be at most 100")
    .default(20),
  search: z.string().trim().max(100, "Search term is too long").optional(),
  role: z.enum(["USER", "AUTHOR", "MODERATOR", "ADMIN"]).optional(),
  sortBy: z.enum(["createdAt", "lastLoginAt", "email"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const adminUpdateUserSchema = z
  .object({
    isActive: z.boolean().optional(),
    isEmailVerified: z.boolean().optional(),
    roles: z
      .array(z.enum(["USER", "AUTHOR", "MODERATOR", "ADMIN"]))
      .min(1, "At least one role is required")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
    path: ["_"],
  });
