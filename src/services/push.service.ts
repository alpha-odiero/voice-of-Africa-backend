/**
 * Push notifications (OneSignal) via the REST API directly.
 *
 * No SDK is used — `fetch` is enough — which avoids pulling in the deprecated
 * `request` dependency (and its security advisories) that `onesignal-node`
 * historically relied on.
 *
 * - When `ONESIGNAL_APP_ID` + `ONESIGNAL_REST_API_KEY` are set, messages are
 *   delivered to user subscriptions by external id.
 * - Otherwise this is a no-op.
 */
import { env } from "../config/env";
import { logger } from "../config/logger";

const API_URL = "https://api.onesignal.com/notifications";

export interface PushPayload {
  userIds: string[];
  title: string;
  body?: string;
  data?: Record<string, unknown>;
}

export const pushService = {
  get enabled(): boolean {
    return Boolean(env.ONESIGNAL_APP_ID && env.ONESIGNAL_REST_API_KEY);
  },

  async sendToUser(payload: PushPayload): Promise<void> {
    if (!this.enabled) return;
    if (payload.userIds.length === 0) return;

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${env.ONESIGNAL_REST_API_KEY}`,
        },
        body: JSON.stringify({
          app_id: env.ONESIGNAL_APP_ID,
          include_aliases: { external_id: payload.userIds },
          target_channel: "push",
          headings: { en: payload.title },
          contents: { en: payload.body ?? payload.title },
          data: payload.data ?? {},
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        logger.warn("OneSignal push failed", { status: res.status, body: text.slice(0, 500) });
      }
    } catch (err) {
      logger.warn("OneSignal push error", {
        error: err instanceof Error ? err.message : err,
      });
    }
  },
};
