/**
 * In-process job registry.
 *
 * Background work can run one of two ways:
 *  1. Through Trigger.dev (`TRIGGER_SECRET_KEY` set) — the
 *     `backgroundService.enqueue` call forwards the job to your Trigger.dev
 *     instance, where you deploy equivalent task handlers.
 *  2. Locally — the job handler registered here runs in this process after a
 *     delay, which keeps scheduled publishing and email jobs functional in
 *     development and single-instance production deployments.
 *
 * Handlers are registered with `registerJob` and executed via `runJob`.
 */
import { logger } from "../config/logger";
import { STORY_EVENTS, appEvents } from "../events";
import { storyRepository } from "../repositories/story.repository";
import { digestService } from "../services/digest.service";
import { syncStorySearchIndex } from "../services/indexing.service";
import { notificationService } from "../services/notification.service";

type JobHandler = (data: Record<string, unknown>) => Promise<void>;

const handlers = new Map<string, JobHandler>();

export function registerJob(name: string, handler: JobHandler): void {
  handlers.set(name, handler);
}

/**
 * Publishes a SCHEDULED story when its scheduledFor time arrives.
 * Registered in local (in-process) job mode; Trigger.dev deployments run the
 * equivalent task server-side.
 */
registerJob("publishStory", async (data) => {
  const storyId = data.storyId as string;
  if (!storyId) {
    logger.warn("publishStory job missing storyId");
    return;
  }

  const story = await storyRepository.findByIdentifier(storyId);
  if (!story || story.status !== "SCHEDULED") {
    logger.warn(`publishStory job skipped (story ${storyId} is not scheduled)`);
    return;
  }
  if (story.scheduledFor && story.scheduledFor.getTime() > Date.now()) {
    logger.warn(`publishStory job ran early for story ${storyId}`);
    return;
  }

  await storyRepository.updateStatus(story.id, "PUBLISHED", new Date());
  appEvents.emit(STORY_EVENTS.PUBLISHED, {
    storyId: story.id,
    authorId: story.author.id,
  });
  await syncStorySearchIndex(story.id);
  await notificationService.createNotification({
    recipientId: story.author.id,
    type: "STORY_PUBLISHED",
    title: `Your story "${story.title}" is now live`,
    body: "Your story has been published and is now visible on the platform.",
    data: { storyId: story.id, slug: story.slug },
  });
  logger.info(`Scheduled story ${story.id} published`);
});

/**
 * Daily digest: emails today's trending stories to opted-in users.
 * Scheduled by Trigger.dev in production; run manually via admin or in dev.
 */
registerJob("runDigestDaily", async () => {
  const result = await digestService.runDailyTrending();
  logger.info("Daily trending digest completed", result);
});

/** Weekly digest: emails the week's latest stories to opted-in users. */
registerJob("runDigestWeekly", async () => {
  const result = await digestService.runWeeklyDigest();
  logger.info("Weekly digest completed", result);
});

export async function runJob(name: string, data: Record<string, unknown>): Promise<void> {
  const handler = handlers.get(name);
  if (!handler) {
    logger.warn(`No handler registered for job "${name}"`);
    return;
  }
  try {
    await handler(data);
  } catch (err) {
    logger.error(`Job "${name}" failed`, {
      error: err instanceof Error ? err.message : err,
      stack: err instanceof Error ? err.stack : undefined,
    });
  }
}
