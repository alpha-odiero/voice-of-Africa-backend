import { env } from "../config/env";
import type { EmailMessage } from "./mailer";

const FRONTEND_URL = env.FRONTEND_URL.replace(/\/$/, "");
const EXPIRES_MINUTES = env.EMAIL_VERIFY_TOKEN_EXPIRES_MINUTES;

export interface AuthEmail extends EmailMessage {
  /** The clickable URL (also used by tests to extract single-use tokens). */
  url: string;
}

const brandColor = "#c2410c";
const mutedColor = "#6b7280";

/**
 * Composes the HTML for an email-verification message and returns the
 * verification URL so callers/tests can reuse it.
 */
export function buildVerificationEmail(to: string, token: string): AuthEmail {
  const url = `${FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`;

  return {
    to,
    subject: "Verify your email address",
    url,
    text: [
      "Welcome to Voices of Africa!",
      "",
      "Your email verification code is:",
      token,
      "",
      `This code expires in ${EXPIRES_MINUTES} minutes.`,
      "Do not share this code with anyone.",
      "",
      `Or click this link to verify: ${url}`,
      "",
      "If you did not create this account, you can safely ignore this email.",
    ].join("\n"),
    html: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
              <tr>
                <td style="background:${brandColor};padding:24px 32px;">
                  <h1 style="margin:0;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;">Voices of Africa</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:15px;line-height:1.6;">
                  <p style="margin:0 0 16px;">Welcome! Please verify your email address to activate your account.</p>
                  <p style="margin:0 0 16px;">Your verification code is:</p>
                  <p style="margin:0 0 16px;text-align:center;">
                    <code style="display:inline-block;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:8px;padding:12px 20px;font-family:Consolas,Menlo,monospace;font-size:18px;letter-spacing:2px;color:#111827;">${token}</code>
                  </p>
                  <p style="margin:0 0 16px;">This code expires in <strong>${EXPIRES_MINUTES} minutes</strong>.</p>
                  <p style="margin:0 0 24px;">Or use this link to verify your email:</p>
                  <p style="margin:0 0 24px;text-align:center;">
                    <a href="${url}" style="background:${brandColor};color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">Verify email</a>
                  </p>
                  <p style="margin:0 0 16px;color:${mutedColor};font-size:13px;">Do not share this code with anyone. Voices of Africa will never ask for it.</p>
                  <p style="margin:0;color:${mutedColor};font-size:13px;">If you did not create this account, you can safely ignore this email.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `,
  };
}

/** Composes the HTML for a password-reset message and returns the reset URL. */
export function buildResetPasswordEmail(to: string, token: string): AuthEmail {
  const url = `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;

  return {
    to,
    subject: "Reset your password",
    url,
    text: [
      "We received a request to reset your Voices of Africa password.",
      "",
      `Click this link to choose a new password: ${url}`,
      "",
      "This link expires in 60 minutes.",
      "If you did not request this, you can safely ignore this email.",
    ].join("\n"),
    html: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
              <tr>
                <td style="background:${brandColor};padding:24px 32px;">
                  <h1 style="margin:0;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;">Voices of Africa</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:15px;line-height:1.6;">
                  <p style="margin:0 0 16px;">We received a request to reset your password. This link expires in <strong>60 minutes</strong>.</p>
                  <p style="margin:0 0 24px;text-align:center;">
                    <a href="${url}" style="background:${brandColor};color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">Reset password</a>
                  </p>
                  <p style="margin:0 0 16px;color:${mutedColor};font-size:13px;">If you did not request this, you can safely ignore this email.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `,
  };
}
