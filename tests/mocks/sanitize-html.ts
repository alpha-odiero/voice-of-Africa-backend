/**
 * Jest-only mock for `sanitize-html`.
 *
 * The real package pulls in `htmlparser2`, which is ESM-only and cannot be
 * loaded by the CommonJS Jest runner. Sanitization is not exercised by the
 * integration tests, so a pass-through keeps the dependency graph loadable.
 */
function sanitizeHtml(html: string): string {
  return html;
}

sanitizeHtml.simpleTransform = (tagName: string, attribs: Record<string, string>) => ({
  tagName,
  attribs,
});

export default sanitizeHtml;
