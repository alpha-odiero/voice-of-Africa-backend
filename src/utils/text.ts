import sanitizeHtml from "sanitize-html";

/**
 * Rich-text helpers for story/comment content.
 *
 * - `sanitizeRichText` cleans HTML produced by a rich-text editor (XSS-safe,
 *   protocol-whitelisted, rel-nofollow links).
 * - `stripHtml` / `wordCount` / `readingTimeMinutes` / `makeExcerpt` derive
 *   plain text and metrics for search and SEO.
 */
const RICH_TEXT_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "strong", "em", "u", "s", "sub", "sup",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "blockquote", "code", "pre", "ul", "ol", "li",
    "a", "img", "span", "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "title", "target"],
    img: ["src", "alt", "title", "width", "height"],
    th: ["align", "colspan", "rowspan"],
    td: ["align", "colspan", "rowspan"],
    "*": ["class"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", {
      rel: "noopener noreferrer nofollow",
      target: "_blank",
    }),
  },
};

/** Sanitises rich-text HTML before it is stored. */
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, RICH_TEXT_OPTIONS);
}

/** Strips all HTML to plain text (used for search, excerpts, metrics). */
export function stripHtml(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}

/** Number of words in a piece of HTML content. */
export function wordCount(html: string): number {
  const text = stripHtml(html);
  return text ? text.split(" ").length : 0;
}

/** Average reading time in minutes (default 200 words per minute). */
export function readingTimeMinutes(html: string, wpm = 200): number {
  return Math.max(1, Math.round(wordCount(html) / wpm));
}

/** Truncated plain-text excerpt. */
export function makeExcerpt(html: string, max = 240): string {
  const text = stripHtml(html);
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}
