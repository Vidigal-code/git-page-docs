"use client";

import { useEffect, useState } from "react";
import { resolveShikiLanguage } from "../lib/resolve-shiki-language";
import { tokenizeCodeProgressively } from "../lib/tokenize-code-progressively";
import type { HighlightedCode } from "../lib/tokenize-code";
import type { HighlightThemeMode } from "../lib/resolve-shiki-theme";

/**
 * The colors of a file, arriving block by block: `lines` holds the lines colored
 * so far, and the ones after them are still to come. Null until the first block,
 * and for a file without a known language. The coloring stops when the file or
 * the theme changes.
 */
export function useProgressiveHighlight(
  lines: readonly string[],
  filePath: string,
  theme: { id?: string; mode: HighlightThemeMode },
): HighlightedCode | null {
  const [highlighted, setHighlighted] = useState<HighlightedCode | null>(null);
  const { id, mode } = theme;
  useEffect(() => {
    const controller = new AbortController();
    setHighlighted(null);
    void tokenizeCodeProgressively(
      { lines, language: resolveShikiLanguage(filePath), themeId: id, mode, signal: controller.signal },
      setHighlighted,
    );
    return () => controller.abort();
  }, [lines, filePath, id, mode]);
  return highlighted;
}
