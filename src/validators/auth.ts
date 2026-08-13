import { z } from "zod";
import { emailSchema, passwordSchema, usernameSchema } from "./common";

/** Ensures `password` and `confirmPassword` match (Zod 4 `refine`). */
function withPasswordConfirmation<T extends z.ZodTypeAny>(schema: T) {
  return schema.refine(
    (data) => (data as { password: string; confirmPassword: string }).password
      === (data as { password: string; confirmPassword: string }).confirmPassword,
    { message: "Passwords do not match", path: ["confirmPassword"] }
  );
}

export const registerSchema = withPasswordConfirmation(
  z.object({
    email: emailSchema,
    username: usernameSchema,
    displayName: z.string().min(1, "Display name is required").max(120).optional(),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = withPasswordConfirmation(
  z.object({
    token: z.string().min(1, "Token is required"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
);

export const changePasswordSchema = withPasswordConfirmation(
  z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
);

/** Accepts an optional email so unauthenticated clients can re-request a link. */
export const resendVerificationSchema = z.object({
  email: emailSchema.optional(),
});

/** Frontend alias PATCH /auth/password (and /users/me/password) uses `newPassword`. */
export const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
