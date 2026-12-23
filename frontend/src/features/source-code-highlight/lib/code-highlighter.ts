import { createBundledHighlighter, createSingletonShorthands, guessEmbeddedLanguages } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { bundledLanguages, bundledLanguagesAlias, type BundledLanguage } from "shiki/langs";
import { bundledThemes, type BundledTheme } from "shiki/themes";
import { MAX_TOKENIZED_LINE_LENGTH } from "./highlight-limits";

/**
 * The highlighter of the site. It knows every language and every theme, and
 * fetches each one when a code asks for it. The grammars run as expressions of
 * JavaScript itself, so a page with code downloads no engine file for them.
 * A pattern that cannot run that way is skipped: the rest of the code keeps
 * its colors.
 */
const createHighlighter = createBundledHighlighter<BundledLanguage, BundledTheme>({
  langs: bundledLanguages,
  themes: bundledThemes,
  engine: () => createJavaScriptRegexEngine({ forgiving: true }),
});

const shorthands = createSingletonShorthands(createHighlighter, { guessEmbeddedLanguages });

type ColoringOptions = Parameters<typeof shorthands.codeToTokens>[1];

/**
 * Colors a code. The work of a line is bounded by the length of the line and never by a clock: given a time,
 * the library leaves a line half read on a machine that takes long to prepare a grammar, and colors the lines
 * that follow as if they were part of it.
 */
export function codeToTokens(code: string, options: ColoringOptions): ReturnType<typeof shorthands.codeToTokens> {
  return shorthands.codeToTokens(code, { tokenizeTimeLimit: 0, tokenizeMaxLineLength: MAX_TOKENIZED_LINE_LENGTH, ...options });
}

/** Whether `language` names a grammar, by its id or by another name it goes by. */
export function isKnownLanguage(language: string): language is BundledLanguage {
  return language in bundledLanguages || language in bundledLanguagesAlias;
}
