/** Generates a URL-safe, lowercase, hyphenated slug from arbitrary text. */
export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 240) || "story"
  );
}

/** Appends a short random suffix so colliding slugs stay unique. */
export function slugifyUnique(input: string): string {
  return `${slugify(input)}-${Math.random().toString(36).slice(2, 8)}`;
}
