/**
 * Language bundles — the UI strings of a gitpagedocs site, one JSON file per
 * language, switched on and off from `config.json`:
 *
 *   gitpagedocs/config.json         { "site": { "languages": { "en": { "enabled": true, "path": "gitpagedocs/langs/en.json" }, "es": false } } }
 *   gitpagedocs/langs/<lang>.json   { "langmenu": {...}, "translations": {...} }
 *
 * A language is registered with a flag (its bundle is then read from the langs
 * folder) or with settings that also say where its bundle is: any folder, in
 * JSON or in another format read as data (a script module, XML, or lines of
 * `key = value`).
 *
 * A bundle may start from other files it names in `extends`: another language
 * by its code (`{ "extends": "en", "langmenu": {...} }`), or a file by its
 * path. Its own strings are applied over theirs.
 *
 * `site.languages` is the only place a language is enabled (`true`) or disabled
 * (`false`): a disabled language has its bundle skipped and is hidden from the
 * language selector, even when its docs exist. A language the map does not
 * mention stays enabled, so old configs keep every content language they ship.
 *
 * `applyLanguageBundles` folds the loaded bundles into `site.langmenu` (keyed
 * by language) and `translations.<section>.<key>` (keyed by language), the
 * shape every consumer reads.
 */
import { resolveConfigExtends, type ConfigPartReader, type NamedConfigPart } from "../config-format/config-extends";
import { readConfigFile } from "../config-format/config-part";
import { ConfigModuleError } from "../config-format/parse-config-module";

export const LANGS_DIRNAME = "langs";
export const DEFAULT_LANGS_DIR = `gitpagedocs/${LANGS_DIRNAME}`;

/** A language is named by any word of 2 to 32 characters ("en", "pt-BR", "Portuguese"); it can become a file name, so it is kept to a safe alphabet. */
const LANGUAGE_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,30}[A-Za-z0-9]$/;
/** Names that would collide with object internals when used as a key. */
const RESERVED_LANGUAGE_CODES: ReadonlySet<string> = new Set(["__proto__", "constructor", "prototype"]);
const BUNDLE_JSON_EXTENSION = ".json";
/** Bundle files in another format, read as data: a script module, XML, or lines of `key = value`. */
const BUNDLE_TEXT_EXTENSIONS = [".js", ".mjs", ".ts", ".xml", ".txt", ".ini"] as const;
/** The extensions a bundle file can have. */
export const LANGUAGE_BUNDLE_EXTENSIONS = [BUNDLE_JSON_EXTENSION, ...BUNDLE_TEXT_EXTENSIONS] as const;
const URL_SCHEME_OR_DRIVE = /^[A-Za-z][A-Za-z0-9+.-]*:/;

export type LanguageStrings = Record<string, string>;
export type TranslationSections = Record<string, LanguageStrings>;

/** `site.languages`: language code → enabled flag, in menu order. */
export type LanguageToggles = Record<string, boolean>;

/** One language of `site.languages`: whether it is on and where its bundle file is. */
export interface LanguageSettings {
  /** Defaults to true. */
  enabled?: boolean;
  /** Repository-relative path of the bundle (`.json`, `.js`, `.mjs`, `.ts`, `.xml`, `.txt` or `.ini`); defaults to `<langs dir>/<language>.json`. */
  path?: string;
}

/** A language is registered with a flag, or with its settings. */
export type LanguageEntry = boolean | LanguageSettings;
export type LanguageEntries = Record<string, LanguageEntry>;

export interface LanguageBundle {
  langmenu?: LanguageStrings;
  translations?: TranslationSections;
}

export type LanguageBundleMap = Record<string, LanguageBundle>;

/**
 * Folded shapes: `langmenu[lang][key]` and `translations[section][key][lang]`.
 * Sections and keys may be absent, matching the optional fields of typed configs.
 */
export type InlineLangMenu = Record<string, LanguageStrings>;
export type InlineTranslationSection = { [key: string]: LanguageStrings | undefined };
export type InlineTranslations = { [section: string]: InlineTranslationSection | undefined };

export interface LocalizableSite {
  defaultLanguage?: string;
  languages?: LanguageEntries;
  langmenu?: InlineLangMenu;
  supportedLanguages?: string[];
}

export interface LocalizableConfig {
  site?: LocalizableSite;
  translations?: InlineTranslations;
}

/** Reads a repo-relative JSON file; resolves null when it is missing or invalid. */
export type JsonReader = (relativePath: string) => Promise<unknown>;
/** Reads a repo-relative text file; resolves null when it is missing. */
export type TextReader = (relativePath: string) => Promise<string | null>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringRecord(value: unknown): value is LanguageStrings {
  return isPlainObject(value) && Object.values(value).every((entry) => typeof entry === "string");
}

export function isLanguageCode(value: unknown): value is string {
  return typeof value === "string" && LANGUAGE_CODE_PATTERN.test(value) && !RESERVED_LANGUAGE_CODES.has(value);
}

function endsWithOne(path: string, extensions: readonly string[]): boolean {
  return extensions.some((extension) => path.endsWith(extension));
}

/** A bundle path stays inside the repository: relative, forward slashes, no `..`, a supported extension. */
export function isLanguageBundlePath(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  if (value.startsWith("/") || value.includes("\\") || URL_SCHEME_OR_DRIVE.test(value)) return false;
  if (value.split("/").some((segment) => segment === ".." || segment === "")) return false;
  return endsWithOne(value, LANGUAGE_BUNDLE_EXTENSIONS);
}

export function getLanguageBundlePath(language: string, langsDir: string = DEFAULT_LANGS_DIR): string {
  return `${langsDir}/${language}.json`;
}

/** `{ en: true, pt: true }` for a language list; the generator's view of `site.languages`. */
export function buildLanguageToggles(languages: readonly string[], enabled = true): LanguageToggles {
  const toggles: LanguageToggles = {};
  for (const language of languages) toggles[language] = enabled;
  return toggles;
}

/** `{ en: { enabled: true, path: "gitpagedocs/langs/en.json" } }` for a language list; the generator's view of `site.languages`. */
export function buildLanguageEntries(languages: readonly string[], langsDir: string = DEFAULT_LANGS_DIR): Record<string, Required<LanguageSettings>> {
  const entries: Record<string, Required<LanguageSettings>> = {};
  for (const language of languages) entries[language] = { enabled: true, path: getLanguageBundlePath(language, langsDir) };
  return entries;
}

/** The enabled flag of one entry: the flag itself, or `enabled` of its settings (on when left out). */
function readEnabledFlag(entry: unknown): boolean | undefined {
  if (typeof entry === "boolean") return entry;
  if (!isPlainObject(entry)) return undefined;
  if (entry.enabled === undefined) return true;
  return typeof entry.enabled === "boolean" ? entry.enabled : undefined;
}

/**
 * Parses `site.languages`. Only valid codes with a flag or a settings object
 * are kept, in key order; resolves null when nothing usable is there.
 */
export function parseLanguageToggles(raw: unknown): LanguageToggles | null {
  if (!isPlainObject(raw)) return null;
  const toggles: LanguageToggles = {};
  for (const [language, entry] of Object.entries(raw)) {
    const enabled = isLanguageCode(language) ? readEnabledFlag(entry) : undefined;
    if (enabled !== undefined) toggles[language] = enabled;
  }
  return Object.keys(toggles).length > 0 ? toggles : null;
}

/** The bundle path each language of `site.languages` configures; languages without an acceptable path are left out. */
export function parseLanguageBundlePaths(raw: unknown): Record<string, string> {
  const paths: Record<string, string> = {};
  if (!isPlainObject(raw)) return paths;
  for (const [language, entry] of Object.entries(raw)) {
    if (isLanguageCode(language) && isPlainObject(entry) && isLanguageBundlePath(entry.path)) paths[language] = entry.path;
  }
  return paths;
}

export function getEnabledLanguages(toggles: LanguageToggles | null | undefined): string[] {
  return Object.entries(toggles ?? {})
    .filter(([, enabled]) => enabled)
    .map(([language]) => language);
}

/** Only an explicit `false` disables a language; unknown codes stay enabled. */
export function isLanguageEnabled(toggles: LanguageToggles | null | undefined, language: string): boolean {
  return toggles?.[language] !== false;
}

/**
 * Drops the disabled languages from a content-derived list, keeping its order.
 * A site can never end up without a language: when every entry is disabled the
 * preferred (default) language survives, else the first one.
 */
export function filterEnabledLanguages<T extends string>(
  languages: readonly T[],
  toggles: LanguageToggles | null | undefined,
  preferred?: T,
): T[] {
  const enabled = languages.filter((language) => isLanguageEnabled(toggles, language));
  if (enabled.length > 0 || languages.length === 0) return enabled;
  const fallback = preferred !== undefined && languages.includes(preferred) ? preferred : languages[0];
  return [fallback];
}

export function getSiteLanguageToggles(config: LocalizableConfig): LanguageToggles | null {
  return parseLanguageToggles(config.site?.languages);
}

/** The bundles a config asks for: its enabled toggles, or null when it has none. */
export function resolveBundleLanguages(config: LocalizableConfig): string[] | null {
  const toggles = getSiteLanguageToggles(config);
  return toggles ? getEnabledLanguages(toggles) : null;
}

function parseTranslationSections(raw: unknown): TranslationSections | undefined {
  if (!isPlainObject(raw)) return undefined;
  const sections: TranslationSections = {};
  for (const [section, strings] of Object.entries(raw)) {
    if (isStringRecord(strings)) sections[section] = strings;
  }
  return sections;
}

export function parseLanguageBundle(raw: unknown): LanguageBundle | null {
  if (!isPlainObject(raw)) return null;
  const bundle: LanguageBundle = {};
  if (isStringRecord(raw.langmenu)) bundle.langmenu = raw.langmenu;
  const translations = parseTranslationSections(raw.translations);
  if (translations) bundle.translations = translations;
  return bundle;
}

export interface LoadLanguageBundlesOptions {
  /** Languages to load (the enabled `site.languages`). */
  languages?: readonly string[];
  langsDir?: string;
  /** Bundle path per language; a language without one is read from `langsDir`. */
  paths?: Readonly<Record<string, string>>;
  /** Needed for bundles that are not JSON, and for the files a bundle names by their path in `extends`; without it they are skipped. */
  readText?: TextReader;
}

/** Remembers what `read` gave for each path, so a file several languages name is read once. */
function readingOnce<T>(read: (path: string) => Promise<T>): (path: string) => Promise<T> {
  const held = new Map<string, Promise<T>>();
  return (path) => {
    let value = held.get(path);
    if (value === undefined) {
      value = read(path);
      held.set(path, value);
    }
    return value;
  };
}

/** How the files of the bundles of a site are found and read. */
interface BundleSources {
  /** Where the bundle of a language is: the path it is given, or its file in the langs folder. */
  pathOf: (language: string) => string;
  /** What a bundle file holds; null when it is missing or cannot be read in its format. */
  readBundle: (path: string) => Promise<unknown>;
  /** The text of a file a bundle names by its path. */
  readText: ConfigPartReader;
}

function bundleSources(readJson: JsonReader, { paths, langsDir, readText: readFile }: LoadLanguageBundlesOptions): BundleSources {
  const readText = readingOnce(async (path: string) => (await readFile?.(path)) ?? null);
  // A script bundle is parsed as data, never executed; one that cannot be parsed is skipped like a missing file.
  const readTextBundle = async (path: string): Promise<unknown> => {
    const text = await readText(path);
    return text === null ? null : readConfigFile(text, path);
  };
  return {
    pathOf: (language) => (paths && Object.hasOwn(paths, language) ? paths[language] : getLanguageBundlePath(language, langsDir)),
    readBundle: readingOnce((path) => (endsWithOne(path, BUNDLE_TEXT_EXTENSIONS) ? readTextBundle(path) : readJson(path))),
    readText,
  };
}

/**
 * A bundle with what it names in `extends` joined in: another language by its
 * code, whose bundle is read from wherever it is, or a file by its path next
 * to the bundle. One whose files cannot be used is skipped like a malformed
 * bundle.
 */
async function joinBundleParts(raw: unknown, path: string, { pathOf, readBundle, readText }: BundleSources): Promise<unknown> {
  const locatePart = (name: string): NamedConfigPart | undefined => {
    if (!isLanguageCode(name)) return undefined;
    const bundlePath = pathOf(name);
    return { path: bundlePath, read: () => readBundle(bundlePath) };
  };
  try {
    return (await resolveConfigExtends(raw, path, readText, { locatePart })).config;
  } catch (error) {
    if (error instanceof ConfigModuleError) return null;
    throw error;
  }
}

/**
 * Loads one bundle per requested language. Resolves null when nothing is
 * requested; bundles that are missing or malformed are skipped so one broken
 * file never takes the other languages down.
 */
export async function loadLanguageBundles(
  readJson: JsonReader,
  options: LoadLanguageBundlesOptions = {},
): Promise<LanguageBundleMap | null> {
  const { languages } = options;
  if (!languages || languages.length === 0) return null;

  const sources = bundleSources(readJson, options);
  const entries = await Promise.all(
    languages.filter(isLanguageCode).map(async (language) => {
      const path = sources.pathOf(language);
      return [language, parseLanguageBundle(await joinBundleParts(await sources.readBundle(path), path, sources))] as const;
    }),
  );

  const bundles: LanguageBundleMap = {};
  for (const [language, bundle] of entries) {
    if (bundle) bundles[language] = bundle;
  }
  return Object.keys(bundles).length > 0 ? bundles : null;
}

/** Loads the bundles `config.json` enables through `site.languages`. */
export function loadConfigLanguageBundles(
  config: LocalizableConfig,
  readJson: JsonReader,
  options: Omit<LoadLanguageBundlesOptions, "languages" | "paths"> = {},
): Promise<LanguageBundleMap | null> {
  return loadLanguageBundles(readJson, {
    ...options,
    languages: resolveBundleLanguages(config) ?? undefined,
    paths: parseLanguageBundlePaths(config.site?.languages),
  });
}

/**
 * Every bundle names every registered language (`"pt": "Portuguese"`) for the
 * language selector. Returns, per bundle, the languages it leaves unnamed.
 */
export function findMissingLanguageNames(bundles: LanguageBundleMap, languages: readonly string[]): Record<string, string[]> {
  const missing: Record<string, string[]> = {};
  for (const [language, bundle] of Object.entries(bundles)) {
    const unnamed = languages.filter((code) => !bundle.langmenu?.[code]?.trim());
    if (unnamed.length > 0) missing[language] = unnamed;
  }
  return missing;
}

function mergeLangMenu(inline: InlineLangMenu | undefined, bundles: LanguageBundleMap): InlineLangMenu {
  const merged: InlineLangMenu = { ...inline };
  for (const [language, bundle] of Object.entries(bundles)) {
    merged[language] = { ...inline?.[language], ...bundle.langmenu };
  }
  return merged;
}

function cloneTranslations(inline: InlineTranslations | undefined): Record<string, InlineTranslationSection> {
  const cloned: Record<string, InlineTranslationSection> = {};
  for (const [section, keys] of Object.entries(inline ?? {})) {
    if (!keys) continue;
    cloned[section] = {};
    for (const [key, byLanguage] of Object.entries(keys)) {
      if (byLanguage) cloned[section][key] = { ...byLanguage };
    }
  }
  return cloned;
}

function mergeTranslations(inline: InlineTranslations | undefined, bundles: LanguageBundleMap): InlineTranslations {
  const merged = cloneTranslations(inline);
  for (const [language, bundle] of Object.entries(bundles)) {
    for (const [section, strings] of Object.entries(bundle.translations ?? {})) {
      const target = (merged[section] ??= {});
      for (const [key, text] of Object.entries(strings)) {
        target[key] = { ...target[key], [language]: text };
      }
    }
  }
  return merged;
}

/**
 * Folds bundles into the legacy inline shape. The loaded bundles define
 * `site.supportedLanguages`; `site.languages` and inline strings survive (the
 * latter only for keys a bundle does not provide).
 */
export function applyLanguageBundles<T extends LocalizableConfig>(config: T, bundles: LanguageBundleMap | null): T {
  if (!bundles || Object.keys(bundles).length === 0) return config;
  return {
    ...config,
    site: {
      ...config.site,
      langmenu: mergeLangMenu(config.site?.langmenu, bundles),
      supportedLanguages: Object.keys(bundles),
    },
    translations: mergeTranslations(config.translations, bundles),
  };
}

/** The generator-side inverse of `applyLanguageBundles`: one bundle per language. */
export function splitLanguageBundles(
  languages: readonly string[],
  langmenu: InlineLangMenu,
  translations: InlineTranslations,
): LanguageBundleMap {
  const bundles: LanguageBundleMap = {};
  for (const language of languages) {
    const sections: TranslationSections = {};
    for (const [section, keys] of Object.entries(translations)) {
      const strings: LanguageStrings = {};
      for (const [key, byLanguage] of Object.entries(keys ?? {})) {
        const text = byLanguage?.[language];
        if (typeof text === "string") strings[key] = text;
      }
      if (Object.keys(strings).length > 0) sections[section] = strings;
    }
    bundles[language] = { langmenu: { ...langmenu[language] }, translations: sections };
  }
  return bundles;
}
