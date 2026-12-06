import { ValidationError } from "../errors/app-error";

/** A text file offered to retrieval. */
export interface SourceDocument {
  readonly path: string;
  readonly content: string;
}

/** A passage of a document, addressed by its 1-based line range. */
export interface Chunk {
  readonly path: string;
  readonly startLine: number;
  readonly endLine: number;
  readonly text: string;
}

export interface ChunkOptions {
  /** Largest passage, in characters. */
  readonly maxChars?: number;
  /** Lines repeated at the start of the next passage so a thought is not cut in two. */
  readonly overlapLines?: number;
}

export const DEFAULT_CHUNK_CHARS = 1_600;
export const DEFAULT_OVERLAP_LINES = 3;

interface NumberedLine {
  readonly number: number;
  readonly text: string;
}

/** Lines of the document; a line longer than `maxChars` becomes several pieces of the same line. */
function numberedLines(content: string, maxChars: number): NumberedLine[] {
  return content.split(/\r?\n/).flatMap((text, index) => {
    const pieces: NumberedLine[] = [];
    for (let offset = 0; offset < Math.max(text.length, 1); offset += maxChars) {
      pieces.push({ number: index + 1, text: text.slice(offset, offset + maxChars) });
    }
    return pieces;
  });
}

function toChunk(path: string, lines: readonly NumberedLine[]): Chunk {
  return {
    path,
    startLine: lines[0].number,
    endLine: (lines.at(-1) ?? lines[0]).number,
    text: lines.map((line) => line.text).join("\n"),
  };
}

/** Length of `lines` joined by line breaks. */
function joinedLength(lines: readonly NumberedLine[]): number {
  return lines.reduce((total, line) => total + line.text.length, 0) + Math.max(lines.length - 1, 0);
}

/** The trailing lines to repeat, as many as fit next to `next` within the size limit. */
function overlapFor(lines: readonly NumberedLine[], overlapLines: number, next: NumberedLine, maxChars: number): NumberedLine[] {
  let overlap = overlapLines > 0 ? lines.slice(-overlapLines) : [];
  while (overlap.length > 0 && joinedLength([...overlap, next]) > maxChars) overlap = overlap.slice(1);
  return overlap;
}

/**
 * Splits a document into passages of at most `maxChars` characters that follow
 * line boundaries and overlap by a few lines. A document without text yields none.
 */
export function chunkDocument(document: SourceDocument, options: ChunkOptions = {}): Chunk[] {
  const maxChars = options.maxChars ?? DEFAULT_CHUNK_CHARS;
  const overlapLines = options.overlapLines ?? DEFAULT_OVERLAP_LINES;
  if (!Number.isInteger(maxChars) || maxChars < 1) throw new ValidationError("maxChars must be a positive whole number.");
  if (document.content.trim() === "") return [];

  const chunks: Chunk[] = [];
  let current: NumberedLine[] = [];
  for (const line of numberedLines(document.content.trimEnd(), maxChars)) {
    if (current.length > 0 && joinedLength([...current, line]) > maxChars) {
      chunks.push(toChunk(document.path, current));
      current = overlapFor(current, overlapLines, line, maxChars);
    }
    current.push(line);
  }
  chunks.push(toChunk(document.path, current));
  return chunks;
}
