/**
 * AI integration (OpenAI).
 *
 * - When `OPENAI_API_KEY` is configured, story summaries and grammar
 *   improvements are available.
 * - Otherwise the service reports itself as disabled and callers return a
 *   clear 503 so the API stays honest instead of failing mysteriously.
 */
import OpenAI from "openai";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { AppError } from "../utils/AppError";
import { HTTP_STATUS } from "../constants";

let openai: OpenAI | null = null;
if (env.OPENAI_API_KEY) {
  try {
    openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  } catch (err) {
    logger.warn("Failed to initialise OpenAI client", {
      error: err instanceof Error ? err.message : err,
    });
  }
}

async function complete(system: string, user: string, maxTokens = 1000): Promise<string> {
  if (!openai) {
    throw new AppError(
      "AI features are not configured on this server",
      HTTP_STATUS.SERVICE_UNAVAILABLE
    );
  }
  const res = await openai.chat.completions.create({
    model: env.OPENAI_MODEL,
    max_tokens: maxTokens,
    temperature: 0.7,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });
  return res.choices[0]?.message?.content?.trim() ?? "";
}

export const aiService = {
  get enabled(): boolean {
    return openai !== null;
  },

  /** Produces a concise, publication-ready summary of a story. */
  async generateStorySummary(plainText: string, maxChars = 240): Promise<string> {
    return complete(
      `You write concise story summaries. Return only the summary, at most ${maxChars} characters, plain text, no quotes.`,
      plainText.slice(0, 8000)
    );
  },

  /** Proofreads text for grammar and style. Returns the corrected text. */
  async improveGrammar(text: string): Promise<string> {
    return complete(
      "You are a careful editor. Correct grammar, spelling and punctuation while preserving the author's voice. Return only the corrected text.",
      text.slice(0, 8000)
    );
  },
};
