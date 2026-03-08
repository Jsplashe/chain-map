/**
 * Slugify a workspace name to match DB constraint:
 * lowercase, alphanumeric + hyphens, at least one character.
 */
export function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "workspace";
}

/**
 * Ensure slug is unique by appending a short suffix if needed.
 * Caller should pass a function that checks existence (e.g. Supabase select).
 */
export function ensureUniqueSlug(
  baseSlug: string,
  exists: (slug: string) => Promise<boolean>
): Promise<string> {
  const trySlug = async (s: string): Promise<string> => {
    const taken = await exists(s);
    if (!taken) return s;
    const suffix = Math.random().toString(36).slice(2, 6);
    return trySlug(`${s.slice(0, 40)}-${suffix}`);
  };
  return trySlug(baseSlug);
}
