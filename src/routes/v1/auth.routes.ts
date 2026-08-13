import { Router } from "express";
import { authController } from "../../controllers/auth.controller";
import { authenticate } from "../../middleware/authenticate";
import {
  authLimiter,
  forgotPasswordLimiter,
  loginLimiter,
  passwordResetLimiter,
  registrationLimiter,
  resendVerificationLimiter,
  verifyEmailLimiter,
} from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../../validators/auth";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Registration, authentication and account security
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new account
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, username, password, confirmPassword]
 *             properties:
 *               email: { type: string, example: author@example.com }
 *               username: { type: string, example: jane_doe }
 *               displayName: { type: string, example: Jane Doe }
 *               password: { type: string, example: Str0ngPass! }
 *               confirmPassword: { type: string, example: Str0ngPass! }
 *     responses:
 *       '201': { description: Account created (verification email sent) }
 *       '409': { description: Email or username already taken }
 */
router.post("/register", registrationLimiter, validate(registerSchema), authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in and receive tokens
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       '200':
 *         description: Login successful (accessToken in body, refreshToken in httpOnly cookie)
 *       '401': { description: Invalid credentials }
 *       '429': { description: Account temporarily locked }
 */
router.post("/login", loginLimiter, validate(loginSchema), authController.login);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Revoke the current session
 *     tags: [Auth]
 *     responses:
 *       '204': { description: Revoked and cookie cleared }
 */
router.post("/logout", authController.logout);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Rotate the refresh token (reads httpOnly cookie)
 *     tags: [Auth]
 *     responses:
 *       '200': { description: New token pair issued }
 *       '401': { description: Invalid/expired refresh token }
 */
router.post("/refresh", authLimiter, authController.refresh);

/**
 * @swagger
 * /auth/verify-email:
 *   post:
 *     summary: Confirm an email address with a single-use token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token: { type: string }
 *     responses:
 *       '200': { description: Email verified }
 *       '400': { description: Invalid or expired token }
 */
router.post("/verify-email", verifyEmailLimiter, validate(verifyEmailSchema), authController.verifyEmail);

/**
 * @swagger
 * /auth/resend-verification:
 *   post:
 *     summary: Re-send the email-verification link (no user enumeration)
 *     tags: [Auth]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *     responses:
 *       '200': { description: Sent if the account exists and is unverified }
 */
router.post(
  "/resend-verification",
  resendVerificationLimiter,
  validate(resendVerificationSchema),
  authController.resendVerification
);

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Request a password-reset email (no user enumeration)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string }
 *     responses:
 *       '200': { description: Reset link sent if the account exists }
 */
router.post("/forgot-password", forgotPasswordLimiter, validate(forgotPasswordSchema), authController.forgotPassword);

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Set a new password with a single-use reset token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password, confirmPassword]
 *             properties:
 *               token: { type: string }
 *               password: { type: string }
 *               confirmPassword: { type: string }
 *     responses:
 *       '200': { description: Password reset and all sessions revoked }
 *       '400': { description: Invalid or expired token }
 */
router.post("/reset-password", passwordResetLimiter, validate(resetPasswordSchema), authController.resetPassword);

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     summary: Change the authenticated user's password
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, password, confirmPassword]
 *             properties:
 *               currentPassword: { type: string }
 *               password: { type: string }
 *               confirmPassword: { type: string }
 *     responses:
 *       '200': { description: Password changed, other sessions revoked }
 *       '400': { description: Current password incorrect }
 */
router.post("/change-password", authenticate, authLimiter, validate(changePasswordSchema), authController.changePassword);

export default router;
