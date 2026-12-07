import {
  ValidationError,
  getLanguageBundlePath,
  isLanguageBundlePath,
  isLanguageCode,
  parseLanguageBundlePaths,
  parseLanguageToggles,
  type LanguageEntries,
  type LanguageSettings,
} from "@gitpagedocs/tools";

/** One language registered in `site.languages`, with the file that holds its UI strings. */
export interface SiteLanguage {
  code: string;
  enabled: boolean;
  path: string;
}

type RegisteredLanguages = Record<string, Required<LanguageSettings>>;

/** The languages of `site.languages` in menu order; a language without a path uses the langs folder. */
export function listSiteLanguages(rawLanguages: unknown, langsDir: string): SiteLanguage[] {
  const toggles = parseLanguageToggles(rawLanguages) ?? {};
  const paths = parseLanguageBundlePaths(rawLanguages);
  return Object.entries(toggles).map(([code, enabled]) => ({
    code,
    enabled,
    path: paths[code] ?? getLanguageBundlePath(code, langsDir),
  }));
}

function toEntries(languages: readonly SiteLanguage[]): RegisteredLanguages {
  const entries: RegisteredLanguages = {};
  for (const { code, enabled, path } of languages) entries[code] = { enabled, path };
  return entries;
}

function requireRegistered(languages: readonly SiteLanguage[], code: string): void {
  if (!languages.some((language) => language.code === code)) {
    const known = languages.map((language) => language.code).join(", ") || "none";
    throw new ValidationError(`Language "${code}" is not registered. Registered languages: ${known}.`);
  }
}

function requireBundlePath(path: string): string {
  if (!isLanguageBundlePath(path)) {
    throw new ValidationError(
      `"${path}" is not accepted as a language file: use a path inside the repository that ends in .json, .js, .mjs or .ts.`,
    );
  }
  return path;
}

function update(languages: readonly SiteLanguage[], code: string, change: Partial<SiteLanguage>): LanguageEntries {
  requireRegistered(languages, code);
  return toEntries(languages.map((language) => (language.code === code ? { ...language, ...change } : language)));
}

/** Turns a language on or off. The last enabled language cannot be turned off: a site always has one. */
export function setLanguageEnabled(languages: readonly SiteLanguage[], code: string, enabled: boolean): LanguageEntries {
  requireRegistered(languages, code);
  const othersEnabled = languages.some((language) => language.code !== code && language.enabled);
  if (!enabled && !othersEnabled) throw new ValidationError(`"${code}" is the only enabled language and cannot be disabled.`);
  return update(languages, code, { enabled });
}

export function setLanguagePath(languages: readonly SiteLanguage[], code: string, path: string): LanguageEntries {
  return update(languages, code, { path: requireBundlePath(path) });
}

/** Registers a language at the end of the menu, enabled. */
export function addLanguage(languages: readonly SiteLanguage[], code: string, path: string): LanguageEntries {
  if (!isLanguageCode(code)) {
    throw new ValidationError(`"${code}" is not accepted as a language name: use 2 to 32 letters, digits, "-" or "_" (for example en, pt-BR, Portuguese).`);
  }
  if (languages.some((language) => language.code === code)) throw new ValidationError(`Language "${code}" is already registered.`);
  return toEntries([...languages, { code, enabled: true, path: requireBundlePath(path) }]);
}

/** Removes a language from the registry; its file is left where it is. */
export function removeLanguage(languages: readonly SiteLanguage[], code: string, defaultLanguage: string | undefined): LanguageEntries {
  requireRegistered(languages, code);
  if (code === defaultLanguage) throw new ValidationError(`"${code}" is the default language: choose another default before removing it.`);
  const remaining = languages.filter((language) => language.code !== code);
  if (!remaining.some((language) => language.enabled)) throw new ValidationError(`"${code}" is the only enabled language and cannot be removed.`);
  return toEntries(remaining);
}
