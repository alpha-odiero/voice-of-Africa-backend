/**
 * Background job enqueueing.
 *
 * When Trigger.dev is configured the job is forwarded to it over HTTP;
 * otherwise it runs in-process (immediately, or after `runAt`).
 */
import { env } from "../config/env";
import { logger } from "../config/logger";
import { runJob } from "../jobs";

export interface EnqueueOptions {
  runAt?: Date;
  retries?: number;
}

export const backgroundService = {
  get enabled(): boolean {
    return Boolean(env.TRIGGER_SECRET_KEY);
  },

  async enqueue(
    name: string,
    data: Record<string, unknown>,
    opts: EnqueueOptions = {}
  ): Promise<void> {
    if (this.enabled) {
      try {
        const res = await fetch(
          `${env.TRIGGER_API_URL!.replace(/\/$/, "")}/jobs`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${env.TRIGGER_SECRET_KEY}`,
            },
            body: JSON.stringify({ name, data, runAt: opts.runAt }),
          }
        );
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          logger.warn("Trigger.dev enqueue failed, running locally", {
            status: res.status,
            body: text.slice(0, 300),
            job: name,
          });
        } else {
          return;
        }
      } catch (err) {
        logger.warn("Trigger.dev enqueue error, running locally", {
          error: err instanceof Error ? err.message : err,
          job: name,
        });
      }
    }

    const delayMs = opts.runAt
      ? Math.max(0, opts.runAt.getTime() - Date.now())
      : 0;
    setTimeout(() => {
      void runJob(name, data);
    }, delayMs).unref();
  },
};
