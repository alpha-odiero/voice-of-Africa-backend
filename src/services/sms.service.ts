/**
 * SMS notifications (Africa's Talking) via their REST API.
 *
 * - When `AFRICAS_TALKING_USERNAME` + `AFRICAS_TALKING_API_KEY` are set,
 *   messages are sent through Africa's Talking.
 * - Otherwise this is a no-op.
 */
import { env } from "../config/env";
import { logger } from "../config/logger";

const API_URL = "https://api.africastalking.com/version1/messaging";

export interface SmsPayload {
  to: string;
  message: string;
}

export const smsService = {
  get enabled(): boolean {
    return Boolean(env.AFRICAS_TALKING_USERNAME && env.AFRICAS_TALKING_API_KEY);
  },

  async send(payload: SmsPayload): Promise<void> {
    if (!this.enabled) return;

    const body = new URLSearchParams({
      username: env.AFRICAS_TALKING_USERNAME!,
      to: payload.to,
      message: payload.message,
      ...(env.AFRICAS_TALKING_FROM ? { from: env.AFRICAS_TALKING_FROM } : {}),
    });

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          apiKey: env.AFRICAS_TALKING_API_KEY!,
        },
        body: body.toString(),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        logger.warn("Africa's Talking SMS failed", { status: res.status, body: text.slice(0, 500) });
      }
    } catch (err) {
      logger.warn("Africa's Talking SMS error", {
        error: err instanceof Error ? err.message : err,
      });
    }
  },
};
