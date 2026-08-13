import { env } from "../config/env";
import type { EmailMessage } from "./mailer";

const FRONTEND_URL = env.FRONTEND_URL.replace(/\/$/, "");

export interface StoryEmailContext {
  storyTitle: string;
  storyUrl: string;
  note?: string | null;
  reason?: string | null;
}

const button = (href: string, label: string) => `
  <p style="margin:24px 0;">
    <a href="${href}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">${label}</a>
  </p>`;

const blockquote = (text: string) => `
  <blockquote style="border-left:3px solid #e2e8f0;margin:16px 0;padding:8px 16px;color:#475569;font-style:italic;white-space:pre-wrap;">${text}</blockquote>`;

function storyUrl(slug: string): string {
  return `${FRONTEND_URL}/stories/${encodeURIComponent(slug)}`;
}

/** Confirms to the author that their story went live instantly. */
export function buildStoryPublishedEmail(
  to: string,
  context: StoryEmailContext
): EmailMessage {
  return {
    to,
    subject: `Your story is live: ${context.storyTitle}`,
    text: `"${context.storyTitle}" has been published and is now live on Voices of Africa.\n\n${context.storyUrl}`,
    html: `
      <h2>Your story is live</h2>
      <p>Congratulations! Your story <strong>${context.storyTitle}</strong> has been published and is now visible to readers.</p>
      ${button(context.storyUrl, "View your story")}
    `,
  };
}

/** Informs a writer whether their writer application was accepted or declined. */
export function buildWriterApplicationDecisionEmail(
  to: string,
  context: { approved: boolean; applicantName?: string; feedback?: string | null }
): EmailMessage {
  const name = context.applicantName || "There";
  const writeLink = `${FRONTEND_URL}/dashboard`;
  if (context.approved) {
    return {
      to,
      subject: "You're now a published author on Voices of Africa",
      text: `Congratulations ${name}! Your writer application was approved and you can now publish stories.\n\n${writeLink}${context.feedback ? `\n\nNote: ${context.feedback}` : ""}`,
      html: `
        <h2>Welcome to the author team!</h2>
        <p>Congratulations ${name}, your writer application was <strong>approved</strong>! You can now create and publish stories on Voices of Africa.</p>
        ${context.feedback ? blockquote(context.feedback) : ""}
        ${button(writeLink, "Start writing")}
      `,
    };
  }
  return {
    to,
    subject: "Update on your writer application",
    text: `Hi ${name}, we're sorry, but your writer application was not approved at this time.\n\n${context.feedback ?? ""}\n\nYou can apply again whenever you're ready.`,
    html: `
      <h2>Update on your writer application</h2>
      <p>Hi ${name}, we're sorry, but your writer application was <strong>not approved</strong> at this time.</p>
      ${context.feedback ? `<p><strong>Reason:</strong></p>${blockquote(context.feedback)}` : ""}
      <p>You can submit a new application whenever you're ready.</p>
    `,
  };
}

export { storyUrl };
