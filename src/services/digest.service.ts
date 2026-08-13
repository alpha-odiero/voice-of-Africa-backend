import type { DigestStatus, DigestType } from "../../generated/prisma/enums";
import { digestRepository } from "../repositories/digest.repository";
import { emailPreferenceRepository } from "../repositories/email-preference.repository";
import { storyRepository } from "../repositories/story.repository";
import { logger } from "../config/logger";
import { buildLatestDigestEmail, buildTrendingDigestEmail, type DigestStory } from "../emails/digestEmails";
import { emailService } from "./email.service";
import { computeTrending } from "./trending.service";

function toDigestStory(rows: Array<{
  title: string;
  slug: string;
  excerpt: string | null;
  viewCount: number;
  likeCount: number;
  cover: { url: string } | null;
  category: { name: string } | null;
  author: { profile: { username: string; displayName: string | null } | null };
}>): DigestStory[] {
  return rows.map((s) => ({
    title: s.title,
    slug: s.slug,
    excerpt: s.excerpt,
    coverUrl: s.cover?.url,
    authorName: s.author.profile?.displayName ?? s.author.profile?.username ?? "Anonymous",
    categoryName: s.category?.name,
    viewCount: s.viewCount,
    likeCount: s.likeCount,
  }));
}

/** Shared runner that sends a digest to opted-in users and records a DigestLog. */
async function runDigest(
  type: DigestType,
  field: "dailyTrending" | "weeklyDigest" | "latestStories",
  stories: DigestStory[],
  buildEmail: (to: string, stories: DigestStory[]) => ReturnType<typeof buildTrendingDigestEmail>
): Promise<{ type: DigestType; recipientCount: number; emailCount: number; status: DigestStatus }> {
  const periodStart = type === "DAILY" ? startOfDay(new Date()) : startOfWeek(new Date());
  const periodEnd = new Date();

  if (stories.length === 0) {
    const log = await digestRepository.create({
      type,
      periodStart,
      periodEnd,
      recipientCount: 0,
      emailCount: 0,
      status: "SUCCESS",
      error: "No stories in digest window",
    });
    return { type, recipientCount: 0, emailCount: 0, status: log.status };
  }

  const recipients = await emailPreferenceRepository.listOptedIn(field);
  if (recipients.length === 0) {
    await digestRepository.create({
      type,
      periodStart,
      periodEnd,
      recipientCount: 0,
      emailCount: 0,
      status: "SUCCESS",
      error: "No opted-in recipients",
    });
    return { type, recipientCount: 0, emailCount: 0, status: "SUCCESS" };
  }

  let sent = 0;
  let failed = 0;
  for (const recipient of recipients) {
    const email = buildEmail(recipient.email, stories);
    const ok = await emailService.sendAndLog({
      to: recipient.email,
      recipientId: recipient.id,
      subject: email.subject,
      type: type === "DAILY" ? "DAILY_DIGEST" : "WEEKLY_DIGEST",
      html: email.html,
      text: email.text,
    });
    if (ok) sent += 1;
    else failed += 1;
  }

  const status: DigestStatus = failed === 0 ? "SUCCESS" : sent === 0 ? "FAILED" : "PARTIAL";
  const log = await digestRepository.create({
    type,
    periodStart,
    periodEnd,
    recipientCount: recipients.length,
    emailCount: sent,
    status,
    error: failed > 0 ? `${failed} email(s) failed` : null,
  });

  logger.info(`Digest "${type}" delivered`, {
    recipients: recipients.length,
    sent,
    failed,
    logId: log.id,
  });

  return { type, recipientCount: recipients.length, emailCount: sent, status };
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfWeek(date: Date): Date {
  const d = startOfDay(date);
  d.setDate(d.getDate() - 7);
  return d;
}

export const digestService = {
  /** Daily email: today's top trending stories. */
  async runDailyTrending() {
    const trending = await computeTrending(8);
    const stories = trending.map((s) => ({
      title: s.title,
      slug: s.slug,
      excerpt: s.excerpt,
      coverUrl: s.cover?.url,
      authorName: s.author.profile?.displayName ?? s.author.profile?.username ?? "Anonymous",
      categoryName: s.category?.name,
      viewCount: s.viewCount,
      likeCount: s.likeCount,
    }));
    return runDigest("DAILY", "dailyTrending", stories, buildTrendingDigestEmail);
  },

  /** Weekly email: the latest published stories from the past week. */
  async runWeeklyDigest() {
    const since = startOfWeek(new Date());
    const rows = await storyRepository.listDigestStories(since, 10);
    return runDigest("WEEKLY", "weeklyDigest", toDigestStory(rows), buildLatestDigestEmail);
  },

  /** Runs every digest type (used by the CLI/admin trigger and cron jobs). */
  async runAll() {
    const [daily, weekly] = await Promise.allSettled([
      this.runDailyTrending(),
      this.runWeeklyDigest(),
    ]);
    return {
      daily: daily.status === "fulfilled" ? daily.value : { status: "FAILED", error: String(daily.reason) },
      weekly: weekly.status === "fulfilled" ? weekly.value : { status: "FAILED", error: String(weekly.reason) },
    };
  },

  async listRecentDigestLogs(limit: number) {
    return digestRepository.listRecent(limit);
  },
};
