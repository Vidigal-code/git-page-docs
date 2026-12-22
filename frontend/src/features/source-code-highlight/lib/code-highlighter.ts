import { createBundledHighlighter, createSingletonShorthands, guessEmbeddedLanguages } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { bundledLanguages, bundledLanguagesAlias, type BundledLanguage } from "shiki/langs";
import { bundledThemes, type BundledTheme } from "shiki/themes";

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

export const { codeToTokens } = createSingletonShorthands(createHighlighter, { guessEmbeddedLanguages });

/** Whether `language` names a grammar, by its id or by another name it goes by. */
export function isKnownLanguage(language: string): language is BundledLanguage {
  return language in bundledLanguages || language in bundledLanguagesAlias;
}
