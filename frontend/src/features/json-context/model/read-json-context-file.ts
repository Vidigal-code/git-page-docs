import { JSON_CONTEXT_FORMAT } from "@gitpagedocs/tools/json-context/viewer";

/** What a JSON context says of itself. */
export interface JsonContextSummary {
  language: string;
  version: string;
  pages: number;
}

/** A JSON context as the page has it: being fetched, read, absent, or out of reach. */
export type JsonContextFileState =
  | { status: "loading" }
  | { status: "ready"; text: string; summary: JsonContextSummary }
  | { status: "missing" }
  | { status: "failed" };

const NOT_FOUND = 404;
/** What a site names a page of its own with: the kind of content no JSON context is served as. */
const PAGE_CONTENT_TYPE = "text/html";
const MISSING: JsonContextFileState = { status: "missing" };
const FAILED: JsonContextFileState = { status: "failed" };

/** What a stored text says of itself when it is a JSON context; nothing for any other text. */
function summaryOf(text: string): JsonContextSummary | undefined {
  let stored: unknown;
  try {
    stored = JSON.parse(text);
  } catch {
    // A site answers an address it does not know with one of its pages: that is no JSON context.
    return undefined;
  }
  if (typeof stored !== "object" || stored === null || Array.isArray(stored)) return undefined;
  const { format, language, version, pages } = stored as Record<string, unknown>;
  if (format !== JSON_CONTEXT_FORMAT || typeof language !== "string" || typeof version !== "string") return undefined;
  return { language, version, pages: Array.isArray(pages) ? pages.length : 0 };
}

/** Whether a site answered with a page of its own, as some do for an address they do not know. */
function isPage(response: Response): boolean {
  return (response.headers.get("content-type") ?? "").toLowerCase().startsWith(PAGE_CONTENT_TYPE);
}

/**
 * What a step of the fetch gives, or nothing when the site is out of reach,
 * as it is when it does not answer or when the file stops arriving midway.
 * A fetch that is given up on rejects, as `fetch` does.
 */
async function reached<T>(step: () => Promise<T>, signal: AbortSignal | undefined): Promise<T | undefined> {
  try {
    return await step();
  } catch (error) {
    if (signal?.aborted) throw error;
    return undefined;
  }
}

/**
 * Fetches a JSON context and tells what came of it: the text as it is stored,
 * that the documentation has no such file, or that it could not be reached.
 * A page answered in place of the file is given up before it is downloaded.
 * A fetch that is given up on rejects, as `fetch` does.
 */
export async function readJsonContextFile(address: string, fetchFile: typeof fetch = fetch, signal?: AbortSignal): Promise<JsonContextFileState> {
  const response = await reached(() => fetchFile(address, { signal }), signal);
  if (!response) return FAILED;
  if (response.status === NOT_FOUND) return MISSING;
  if (!response.ok) return FAILED;
  if (isPage(response)) {
    await response.body?.cancel();
    return MISSING;
  }
  const text = await reached(() => response.text(), signal);
  if (text === undefined) return FAILED;
  const summary = summaryOf(text);
  return summary ? { status: "ready", text, summary } : MISSING;
}
