const DEFAULT_FILE_BASENAME = "document";

/** `…/pt/getting-started.md` -> `getting-started.md`; without a path, a slug of the title. */
export function markdownFileName(path: string | undefined, title?: string): string {
  const base = path?.split(/[\\/]/).pop()?.trim();
  if (base) return /\.md$/i.test(base) ? base : `${base}.md`;
  const slug = (title ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .split("-")
    .filter(Boolean)
    .join("-");
  return `${slug || DEFAULT_FILE_BASENAME}.md`;
}
