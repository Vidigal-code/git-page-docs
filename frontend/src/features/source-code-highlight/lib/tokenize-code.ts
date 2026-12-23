import type { ThemedToken } from "shiki";
import { MAX_HIGHLIGHT_CHARS } from "./highlight-limits";
import { resolveShikiTheme, type HighlightThemeMode } from "./resolve-shiki-theme";

export { MAX_HIGHLIGHT_CHARS } from "./highlight-limits";

export interface HighlightedCode {
  lines: ThemedToken[][];
  background?: string;
  foreground?: string;
}

export interface CodeHighlightOptions {
  content: string;
  language: string | undefined;
  themeId?: string;
  mode: HighlightThemeMode;
}

export async function tokenizeCode(options: CodeHighlightOptions): Promise<HighlightedCode | null> {
  const { content, language, themeId, mode } = options;
  if (!language || !content || content.length > MAX_HIGHLIGHT_CHARS) return null;
  try {
    const { codeToTokens, isKnownLanguage } = await import("./code-highlighter");
    if (!isKnownLanguage(language)) return null;
    const result = await codeToTokens(content, { lang: language, theme: resolveShikiTheme(themeId, mode) });
    return { lines: result.tokens, background: result.bg, foreground: result.fg };
  } catch {
    // Code remains readable when an optional grammar or theme cannot load.
    return null;
  }
}
