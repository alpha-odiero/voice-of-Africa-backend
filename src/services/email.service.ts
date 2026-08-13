import type { EmailLogType } from "../../generated/prisma/enums";
import { emailLogRepository } from "../repositories/email-log.repository";
import { logger } from "../config/logger";
import { buildResetPasswordEmail, buildVerificationEmail } from "../emails/authEmails";
import { sendEmail } from "../emails/mailer";

/** Thin service that turns tokens into templated, transport-agnostic emails. */
export const emailService = {
  /**
   * Sends the email-verification email and records it in the EmailLog.
   * Returns whether the provider accepted the message (never throws).
   */
  async sendVerificationEmail(
    to: string,
    token: string,
    recipientId?: string | null
  ): Promise<boolean> {
    const msg = buildVerificationEmail(to, token);
    return this.sendAndLog({
      to,
      recipientId,
      subject: msg.subject,
      type: "VERIFICATION",
      html: msg.html,
      text: msg.text,
      url: msg.url,
    });
  },

  /**
   * Sends the password-reset email and records it in the EmailLog.
   * Returns whether the provider accepted the message (never throws).
   */
  async sendPasswordResetEmail(
    to: string,
    token: string,
    recipientId?: string | null
  ): Promise<boolean> {
    const msg = buildResetPasswordEmail(to, token);
    return this.sendAndLog({
      to,
      recipientId,
      subject: msg.subject,
      type: "PASSWORD_RESET",
      html: msg.html,
      text: msg.text,
      url: msg.url,
    });
  },

  /**
   * Sends a message and records it in the append-only EmailLog.
   * A send failure still returns normally — the log records FAILED — so
   * transactional callers (e.g. moderation) are never aborted by the mailer.
   */
  async sendAndLog(input: {
    to: string;
    recipientId?: string | null;
    subject: string;
    type: EmailLogType;
    html: string;
    text?: string;
    url?: string;
  }): Promise<boolean> {
    let logId: string | undefined;
    try {
      const log = await emailLogRepository.create({
        recipientId: input.recipientId,
        email: input.to,
        subject: input.subject,
        type: input.type,
        status: "QUEUED",
      });
      logId = log.id;
      await sendEmail({
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        url: input.url,
      });
      await emailLogRepository.markSent(log.id);
      return true;
    } catch (err) {
      logger.error("Email send failed", {
        to: input.to,
        type: input.type,
        error: err instanceof Error ? err.message : err,
      });
      if (logId) {
        await emailLogRepository
          .markFailed(logId, err instanceof Error ? err.message : String(err))
          .catch(() => undefined);
      }
      return false;
    }
  },
};
