import type { SourceTreeEntry } from "@/entities/source-viewer";

export interface TreeSearchResult<T> {
  /** The first results, folders before files, each group by name. */
  readonly matches: T[];
  /** How many entries match in all. */
  readonly total: number;
}

type SearchableEntry = Pick<SourceTreeEntry, "path" | "name" | "type">;

function byTypeThenName(first: SearchableEntry, second: SearchableEntry): number {
  if (first.type !== second.type) return first.type === "tree" ? -1 : 1;
  return first.name.localeCompare(second.name);
}

/**
 * The entries whose path holds the text, whatever the case. Only `limit` of them
 * are returned: a repository can have tens of thousands of files, and drawing
 * them all on each key press is what makes a search stall.
 */
export function searchTreeEntries<T extends SearchableEntry>(entries: readonly T[], query: string, limit: number): TreeSearchResult<T> {
  const text = query.trim().toLowerCase();
  if (!text) return { matches: [], total: 0 };
  const found = entries.filter((entry) => entry.path.toLowerCase().includes(text));
  found.sort(byTypeThenName);
  return { matches: found.slice(0, limit), total: found.length };
}
