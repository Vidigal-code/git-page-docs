import { Bm25Index } from "./bm25-index";
import { chunkDocument, DEFAULT_CHUNK_CHARS, type Chunk, type SourceDocument } from "./chunking";

export interface RetrievalOptions {
  /** Largest context returned, in characters. */
  readonly maxChars?: number;
  /** Largest single passage, in characters. */
  readonly chunkChars?: number;
}

/** Where a passage of the context came from. */
export interface ContextSource {
  readonly path: string;
  readonly startLine: number;
  readonly endLine: number;
}

export interface RetrievedContext {
  /** The selected passages, each under a header naming its file and lines. */
  readonly context: string;
  readonly sources: readonly ContextSource[];
}

export const DEFAULT_CONTEXT_CHARS = 24_000;

const PASSAGE_SEPARATOR = "\n\n";

function formatPassage(chunk: Chunk): string {
  return `--- ${chunk.path} (lines ${chunk.startLine}-${chunk.endLine}) ---\n${chunk.text}`;
}

function byFileThenLine(a: Chunk, b: Chunk): number {
  return a.path.localeCompare(b.path) || a.startLine - b.startLine;
}

/** The candidates that fit the budget, taken in the order given. */
function takeWithinBudget(candidates: readonly Chunk[], maxChars: number): Chunk[] {
  const taken: Chunk[] = [];
  let used = 0;
  for (const chunk of candidates) {
    const cost = formatPassage(chunk).length + (taken.length > 0 ? PASSAGE_SEPARATOR.length : 0);
    if (used + cost > maxChars) continue;
    taken.push(chunk);
    used += cost;
  }
  return taken;
}

/**
 * Builds the context for a question: the passages of `documents` that rank
 * best for `query`, as many as fit `maxChars`, in file and line order. When no
 * passage shares a term with the question, the beginning of the documents is
 * used instead so the model still sees the project.
 */
export function retrieveContext(
  documents: readonly SourceDocument[],
  query: string,
  options: RetrievalOptions = {},
): RetrievedContext {
  const maxChars = options.maxChars ?? DEFAULT_CONTEXT_CHARS;
  const chunkChars = Math.min(options.chunkChars ?? DEFAULT_CHUNK_CHARS, maxChars);
  const chunks = documents.flatMap((document) => chunkDocument(document, { maxChars: chunkChars }));
  if (chunks.length === 0) return { context: "", sources: [] };

  const ranked = new Bm25Index(chunks).search(query, chunks.length).map((hit) => hit.chunk);
  const selected = takeWithinBudget(ranked.length > 0 ? ranked : chunks, maxChars).sort(byFileThenLine);

  return {
    context: selected.map(formatPassage).join(PASSAGE_SEPARATOR),
    sources: selected.map(({ path, startLine, endLine }) => ({ path, startLine, endLine })),
  };
}
