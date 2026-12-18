import type { GrammarState, ThemedToken } from "shiki";
import { resolveShikiTheme, type HighlightThemeMode } from "./resolve-shiki-theme";
import type { HighlightedCode } from "./tokenize-code";

/** A line longer than this is shown as plain text: coloring it costs seconds and nobody reads it by color. */
export const MAX_TOKENIZED_LINE_LENGTH = 2000;
/** How much is colored before the page gets time to scroll, paint and answer a touch. */
const BLOCK_LINES = 400;
const BLOCK_CHARACTERS = 24_000;

export interface ProgressiveHighlightOptions {
  /** The lines of the file, without their line breaks. */
  lines: readonly string[];
  language: string | undefined;
  themeId?: string;
  mode: HighlightThemeMode;
  /** Aborted when the file is no longer shown; the coloring stops at the next block. */
  signal: AbortSignal;
}

/** Index after the last line of the block that begins at `first`. */
function blockEnd(lines: readonly string[], first: number): number {
  let characters = 0;
  let end = first;
  while (end < lines.length && end - first < BLOCK_LINES && characters < BLOCK_CHARACTERS) {
    characters += lines[end].length;
    end += 1;
  }
  return end;
}

/** Lets the browser handle what is waiting (a scroll, a paint, a touch) before the next block. */
function yieldToPage(): Promise<void> {
  return new Promise((resolve) => { setTimeout(resolve, 0); });
}

/**
 * Colors a file block by block instead of all at once, so that a large file
 * never holds the page. `onProgress` receives the lines colored so far after
 * each block; the lines not colored yet are shown as plain text meanwhile.
 */
export async function tokenizeCodeProgressively(options: ProgressiveHighlightOptions, onProgress: (highlighted: HighlightedCode) => void): Promise<void> {
  const { lines, language, themeId, mode, signal } = options;
  if (!language || lines.every((line) => line === "")) return;
  try {
    const shiki = await import("shiki");
    if (!(language in shiki.bundledLanguages || language in shiki.bundledLanguagesAlias)) return;
    const colored: ThemedToken[][] = [];
    let grammarState: GrammarState | undefined;
    for (let first = 0; first < lines.length && !signal.aborted;) {
      const end = blockEnd(lines, first);
      const result = await shiki.codeToTokens(lines.slice(first, end).join("\n"), {
        lang: language as keyof typeof shiki.bundledLanguages,
        theme: resolveShikiTheme(themeId, mode),
        tokenizeMaxLineLength: MAX_TOKENIZED_LINE_LENGTH,
        grammarState,
      });
      if (signal.aborted) return;
      colored.push(...result.tokens);
      grammarState = result.grammarState;
      onProgress({ lines: colored, background: result.bg, foreground: result.fg });
      first = end;
      if (first < lines.length) await yieldToPage();
    }
  } catch {
    // Code remains readable when an optional grammar or theme cannot load.
  }
}
