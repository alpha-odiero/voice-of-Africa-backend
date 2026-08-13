import { env } from "../config/env";
import type { EmailMessage } from "./mailer";

const FRONTEND_URL = env.FRONTEND_URL.replace(/\/$/, "");

export interface DigestStory {
  title: string;
  slug: string;
  excerpt: string | null;
  coverUrl?: string | null;
  authorName: string;
  categoryName?: string | null;
  likeCount: number;
  viewCount: number;
}

export interface DigestEmailOptions {
  to: string;
  heading: string;
  intro: string;
  stories: DigestStory[];
  buttonLabel: string;
  buttonUrl: string;
  subject: string;
}

function storyItem(story: DigestStory): string {
  const url = `${FRONTEND_URL}/stories/${encodeURIComponent(story.slug)}`;
  return `
    <li style="margin:0 0 18px;padding:16px;border:1px solid #e2e8f0;border-radius:8px;list-style:none;">
      <a href="${url}" style="text-decoration:none;color:inherit;">
        <h3 style="margin:0 0 6px;font-size:16px;color:#0f172a;">${story.title}</h3>
      </a>
      ${story.excerpt ? `<p style="margin:0 0 8px;color:#475569;font-size:14px;">${story.excerpt}</p>` : ""}
      <p style="margin:0;color:#94a3b8;font-size:12px;">
        ${story.authorName}${story.categoryName ? ` · ${story.categoryName}` : ""} · ${story.viewCount} views · ${story.likeCount} likes
      </p>
    </li>`;
}

/**
 * Generic digest template: a short intro + a list of story cards.
 * Used for the daily trending and weekly latest emails.
 */
export function buildDigestEmail(options: DigestEmailOptions): EmailMessage {
  return {
    to: options.to,
    subject: options.subject,
    text: `${options.intro}\n\n${options.stories.map((s) => `${s.title} — ${FRONTEND_URL}/stories/${s.slug}`).join("\n")}\n\n${options.buttonUrl}`,
    html: `
      <h2>${options.heading}</h2>
      <p>${options.intro}</p>
      <ul style="margin:16px 0 0;padding:0;">
        ${options.stories.map(storyItem).join("")}
      </ul>
      <p style="margin:24px 0 0;">
        <a href="${options.buttonUrl}" style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;">${options.buttonLabel}</a>
      </p>
    `,
  };
}

/** Daily digest — what is trending right now. */
export function buildTrendingDigestEmail(to: string, stories: DigestStory[]): EmailMessage {
  return buildDigestEmail({
    to,
    heading: "Today on Voices of Africa",
    intro: "Here are the stories readers are talking about right now.",
    stories: stories.slice(0, 8),
    buttonLabel: "Browse all stories",
    buttonUrl: `${FRONTEND_URL}/stories`,
    subject: "Today's trending stories",
  });
}

/** Weekly digest — the latest published stories. */
export function buildLatestDigestEmail(to: string, stories: DigestStory[]): EmailMessage {
  return buildDigestEmail({
    to,
    heading: "Fresh stories this week",
    intro: "The newest stories from our community this week.",
    stories: stories.slice(0, 10),
    buttonLabel: "Read more",
    buttonUrl: `${FRONTEND_URL}/stories`,
    subject: "New stories on Voices of Africa",
  });
}
