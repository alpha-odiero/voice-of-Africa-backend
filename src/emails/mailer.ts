import nodemailer from "nodemailer";
import { env, isTest } from "../config/env";
import { logger } from "../config/logger";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
  /** Single-use verification/reset URL, captured for tests and tooling. */
  url?: string;
}

export interface SentEmail extends EmailMessage {
  to: string;
  subject: string;
  from: string;
  /** Present when the message came from a templated email builder. */
  url?: string;
  /** Raw payload captured from the nodemailer JSON transport (contains message/mail). */
  raw: Record<string, unknown>;
  sentAt: Date;
}

/**
 * Captured messages in non-production environments.
 * Tests read this array to extract single-use tokens from emails.
 */
export const sentEmails: SentEmail[] = [];

function isValidEmailAddress(address: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
}

/** Extracts the bare email from a `Name <addr>` sender string. */
function senderAddress(from: string): string {
  const match = /^[^<]*<([^<>]+)>$/.exec(from.trim());
  return match ? match[1] : from.trim();
}

function isPlaceholderDomain(from: string): boolean {
  return /@(?:[a-z0-9-]+\.)*(example|localhost|invalid|test)(\.|$)/i.test(from);
}

/**
 * Validates the email configuration at boot and, when SMTP is configured,
 * verifies the connection + credentials. Never crashes the process; a
 * misconfiguration is logged loudly instead of failing silently later.
 */
export function validateEmailConfiguration(): void {
  if (isTest) return;

  if (!env.SMTP_HOST) {
    logger.warn(
      "SMTP_HOST is not configured — emails are captured as no-ops and will NOT be delivered. " +
        "Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM before going live."
    );
    return;
  }

  const issues: string[] = [];
  if (!env.SMTP_USER || !env.SMTP_PASS) {
    issues.push("SMTP_USER and SMTP_PASS are required when SMTP_HOST is set");
  }
  if (!isValidEmailAddress(senderAddress(env.SMTP_FROM))) {
    issues.push(`SMTP_FROM "${env.SMTP_FROM}" is not a valid sender address`);
  } else if (isPlaceholderDomain(env.SMTP_FROM)) {
    issues.push(
      `SMTP_FROM "${env.SMTP_FROM}" uses a placeholder domain that cannot deliver mail — ` +
        "use a sender on a domain verified with your email provider"
    );
  }

  for (const issue of issues) {
    logger.error(`Email configuration error: ${issue}`);
  }
  if (issues.length > 0) {
    logger.warn("Verification/password-reset emails will fail until the email configuration is corrected.");
    return;
  }

  void transporter
    .verify()
    .then(
      (ok) => logger.info(ok ? "SMTP connection and credentials verified" : "SMTP verification returned false"),
      (err) =>
        logger.error("SMTP connection verification failed — check SMTP_HOST/port/credentials/sender", {
          error: err instanceof Error ? err.message : err,
        })
    );
}

function createTransporter(): nodemailer.Transporter {
  // Real SMTP whenever configured (dev and prod). Tests always capture.
  if (env.SMTP_HOST && !isTest) {
    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
    });
  }

  // No SMTP configured, or running tests: capture messages instead of sending them.
  return nodemailer.createTransport({ jsonTransport: true });
}

const transporter = createTransporter();

/** Extracts a safe, credential-free description of a send error. */
function describeSendError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    const candidate = err as Error & {
      responseCode?: number;
      code?: string;
      command?: string;
    };
    return {
      error: err.message,
      ...(candidate.responseCode ? { smtpResponseCode: candidate.responseCode } : {}),
      ...(candidate.code ? { errorCode: candidate.code } : {}),
    };
  }
  return { error: String(err) };
}

/**
 * Sends an email. In tests, or when no SMTP is configured, it is captured in
 * `sentEmails` and logged. A missing/invalid sender is rejected with a clear
 * error so callers never believe an email was delivered when it was not.
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  if (!isTest && env.SMTP_HOST && !isValidEmailAddress(senderAddress(env.SMTP_FROM))) {
    throw new Error(
      "Email not sent: SMTP_FROM is not a valid sender address (must be on a domain verified with your email provider)"
    );
  }

  const payload = {
    from: env.SMTP_FROM,
    to: message.to,
    subject: message.subject,
    html: message.html,
    text: message.text,
    url: message.url,
  };

  if (isTest || !env.SMTP_HOST) {
    const info = await transporter.sendMail(payload);
    const raw = (info.message as unknown as string)
      ? JSON.parse(info.message as unknown as string)
      : {};
    sentEmails.push({ ...message, from: env.SMTP_FROM, raw, sentAt: new Date() });
    logger.info(
      `[DEV] Email captured (no-op) -> ${message.to} | ${message.subject}`
    );
    return;
  }

  try {
    await transporter.sendMail(payload);
    logger.info(`Email sent -> ${message.to} | ${message.subject}`);
  } catch (err) {
    logger.error(`Email send failed -> ${message.to} | ${message.subject}`, describeSendError(err));
    throw err;
  }
}

/** Clears the in-memory capture (used by tests between runs). */
export function clearSentEmails(): void {
  sentEmails.length = 0;
}
