import {
  LANGUAGE_BUNDLE_EXTENSIONS,
  getLanguageBundlePath,
  isLanguageBundlePath,
  isLanguageCode,
  parseLanguageBundlePaths,
  parseLanguageToggles,
} from "@gitpagedocs/tools/i18n";
import type { LanguageEntries } from "../../generator.mjs";
import { UsageError } from "../errors";

/** One language registered in `site.languages`, with the file that holds its UI strings. */
export interface SiteLanguage {
  code: string;
  enabled: boolean;
  path: string;
}

/** The languages of `site.languages` in menu order; a language without a path uses the langs folder. */
export function listSiteLanguages(written: unknown, langsDir: string): SiteLanguage[] {
  const toggles = parseLanguageToggles(written) ?? {};
  const paths = parseLanguageBundlePaths(written);
  return Object.entries(toggles).map(([code, enabled]) => ({ code, enabled, path: paths[code] ?? getLanguageBundlePath(code, langsDir) }));
}

/** Languages as `site.languages` holds them. */
export function toEntries(languages: readonly SiteLanguage[]): LanguageEntries {
  return Object.fromEntries(languages.map(({ code, enabled, path }) => [code, { enabled, path }]));
}

function requireRegistered(languages: readonly SiteLanguage[], code: string): void {
  if (languages.some((language) => language.code === code)) return;
  const known = languages.map((language) => language.code).join(", ") || "none";
  throw new UsageError(`Language "${code}" is not registered. Registered languages: ${known}.`);
}

function requireBundlePath(path: string): string {
  if (isLanguageBundlePath(path)) return path;
  throw new UsageError(`"${path}" is not accepted as a language file: use a path inside the repository that ends in one of ${LANGUAGE_BUNDLE_EXTENSIONS.join(", ")}.`);
}

function changed(languages: readonly SiteLanguage[], code: string, change: Partial<SiteLanguage>): LanguageEntries {
  requireRegistered(languages, code);
  return toEntries(languages.map((language) => (language.code === code ? { ...language, ...change } : language)));
}

export function enableLanguage(languages: readonly SiteLanguage[], code: string): LanguageEntries {
  return changed(languages, code, { enabled: true });
}

/** Turns a language off. The last enabled language stays on: a site always has one. */
export function disableLanguage(languages: readonly SiteLanguage[], code: string): LanguageEntries {
  requireRegistered(languages, code);
  const othersEnabled = languages.some((language) => language.code !== code && language.enabled);
  if (!othersEnabled) throw new UsageError(`"${code}" is the only enabled language and cannot be disabled.`);
  return changed(languages, code, { enabled: false });
}

export function setLanguagePath(languages: readonly SiteLanguage[], code: string, path: string): LanguageEntries {
  return changed(languages, code, { path: requireBundlePath(path) });
}

/** Registers a language at the end of the menu, enabled. */
export function addLanguage(languages: readonly SiteLanguage[], code: string, path: string): LanguageEntries {
  if (!isLanguageCode(code)) {
    throw new UsageError(`"${code}" is not accepted as a language name: use 2 to 32 letters, digits, "-" or "_" (for example en, pt-BR, Portuguese).`);
  }
  if (languages.some((language) => language.code === code)) throw new UsageError(`Language "${code}" is already registered.`);
  return toEntries([...languages, { code, enabled: true, path: requireBundlePath(path) }]);
}

/** Removes a language from the registry; its file is left where it is. */
export function removeLanguage(languages: readonly SiteLanguage[], code: string, defaultLanguage: string | undefined): LanguageEntries {
  requireRegistered(languages, code);
  if (code === defaultLanguage) throw new UsageError(`"${code}" is the default language: choose another default before removing it.`);
  const remaining = languages.filter((language) => language.code !== code);
  if (!remaining.some((language) => language.enabled)) throw new UsageError(`"${code}" is the only enabled language and cannot be removed.`);
  return toEntries(remaining);
}
