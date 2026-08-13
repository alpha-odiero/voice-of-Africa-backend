import type { Request, Response } from "express";
import { HTTP_STATUS } from "../constants";
import { authService } from "../services/auth.service";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "../utils/cookie";
import { sendCreated, sendNoContent, sendSuccess } from "../utils/ApiResponse";

/**
 * Thin HTTP layer. All business logic lives in AuthService; controllers only
 * translate requests/responses (including refresh-token cookies).
 */
export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const { user, verificationEmailSent } = await authService.register(req.body);
    const message = verificationEmailSent
      ? "Account created. Please verify your email."
      : "Account created, but the verification email could not be sent right now. Please request a new verification code in a few minutes.";
    sendCreated(res, message, { user, verificationEmailSent });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body, {
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });
    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, refreshCookieOptions());
    sendSuccess(res, "Login successful", {
      user: result.user,
      accessToken: result.accessToken,
    });
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.refresh(
      req.cookies?.[REFRESH_COOKIE_NAME],
      { ipAddress: req.ip, userAgent: req.get("user-agent") }
    );
    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, refreshCookieOptions());
    sendSuccess(res, "Tokens refreshed", {
      user: result.user,
      accessToken: result.accessToken,
    });
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    await authService.logout(req.cookies?.[REFRESH_COOKIE_NAME]);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions());
    sendNoContent(res);
  }),

  verifyEmail: asyncHandler(async (req: Request, res: Response) => {
    const { email } = await authService.verifyEmail(req.body.token);
    sendSuccess(res, "Email verified successfully", { email });
  }),

  resendVerification: asyncHandler(async (req: Request, res: Response) => {
    // A logged-in caller may omit the email (their own address is used).
    const email = req.body.email ?? req.user?.email;
    if (!email) {
      throw new AppError("Email is required", HTTP_STATUS.BAD_REQUEST);
    }
    await authService.resendVerification(email);
    sendSuccess(res, "If the account exists and is unverified, a new verification email has been sent.", {});
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.forgotPassword(req.body.email);
    sendSuccess(res, "If an account exists for that email, a reset link has been sent.", {});
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.resetPassword(req.body);
    sendSuccess(res, "Password reset successfully. You can now log in.", {});
  }),

  changePassword: asyncHandler(async (req: Request, res: Response) => {
    await authService.changePassword({
      userId: req.user!.id,
      currentPassword: req.body.currentPassword,
      newPassword: req.body.password,
      currentSessionId: req.user!.sessionId,
    });
    sendSuccess(res, "Password changed successfully", {});
  }),
};
