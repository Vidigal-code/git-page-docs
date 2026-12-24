import { CONTENT_TYPE_IDS } from "@gitpagedocs/tools/config-format";
import { getLanguageBundlePath, isLanguageCode } from "@gitpagedocs/tools/i18n";
import { documentPath, projectLanguages, routesOfType } from "./containers";
import { asObject, format, isJsonObject, localized, readConfig, root, StudioError, textsOf, versionPath, type JsonObject, type JsonValue, type Project } from "./project";

/** The languages offered by their names; any other is written by its code. */
export const USUAL_LANGUAGES: readonly string[] = [
  "ar", "bn", "ca", "cs", "da", "de", "el", "en", "es", "fa", "fi", "fr", "he", "hi", "hu", "id-ID", "it",
  "ja", "ko", "ms", "nl", "no", "pl", "pt", "ro", "ru", "sv", "th", "tr", "uk", "ur", "vi", "zh",
];

/** A language that is added, and the one it starts as a copy of, to be translated. */
export interface NewLanguage {
  code: string;
  from: string;
}

/** What adding a language takes from the documentation it is added to. */
interface Addition extends NewLanguage {
  /** The languages the documentation is written in already. */
  languages: readonly string[];
  /** The files written for the language, each by the one it is a copy of. */
  copies: ReadonlyMap<string, string>;
}

/** What `read` says of a name the browser knows; the name itself for one it does not, as a language named by a word of its own. */
function orItself(name: string, read: () => string | undefined): string {
  try {
    return read() ?? name;
  } catch (reason) {
    if (reason instanceof RangeError) return name;
    throw reason;
  }
}

/** The code of a language as every site writes it: the one the documentation has already, or else the usual one. */
function codeOf(written: string, known: readonly string[]): string {
  const code = written.trim();
  if (!isLanguageCode(code)) throw new StudioError("invalidLanguage", code);
  return known.find(language => language.toLowerCase() === code.toLowerCase()) ?? orItself(code, () => Intl.getCanonicalLocales(code)[0]);
}

/** What a language is called in another one, as a list of languages names it. */
export function languageName(code: string, language: string): string {
  return orItself(code, () => {
    const name = new Intl.DisplayNames([language], { type: "language" }).of(code);
    return name && name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
  });
}

const namesIn = (language: string, languages: readonly string[]): JsonObject => Object.fromEntries(languages.map(code => [code, languageName(code, language)]));

const isSaid = (value: JsonValue | undefined): value is string | JsonObject => typeof value === "string" || isJsonObject(value);

/** A text of the new language, with the files it names as this language keeps them. */
function renamed(said: JsonValue, copies: Addition["copies"]): JsonValue {
  if (isJsonObject(said)) return Object.fromEntries(Object.entries(said).map(([key, value]) => [key, renamed(value, copies)]));
  if (typeof said !== "string") return said;
  const [file] = said.split("#", 1);
  return (copies.get(file) ?? file) + said.slice(file.length);
}

/** What is said by language with the new one beside the others: what it is given is what the language it comes from says there. */
function withLanguage(place: JsonObject, { code, from, languages, copies }: Addition): JsonObject {
  const said = [from, "en", ...languages].map(language => place[language]).find(isSaid);
  if (said === undefined || isSaid(place[code])) return place;
  // A menu numbers its rows under `id`, which is also the code of a language: that one is written with its country.
  if (Object.hasOwn(place, code)) throw new StudioError("invalidLanguage", code);
  const entries = Object.entries(place);
  const last = Math.max(...languages.map(language => entries.findIndex(([key]) => key === language)));
  entries.splice(last + 1, 0, [code, renamed(said, copies)]);
  return Object.fromEntries(entries);
}

/** A configuration with everything it says by language said in the new one too. */
function translated(value: JsonValue, addition: Addition): JsonValue {
  if (Array.isArray(value)) return value.map(item => translated(item, addition));
  if (!isJsonObject(value)) return value;
  return withLanguage(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translated(item, addition)])), addition);
}

/** Writes the files the new language starts with, one for each a container has in the language it comes from. */
function copyFiles(files: Project, version: JsonObject, { code, from }: NewLanguage): Map<string, string> {
  const copies = new Map<string, string>();
  for (const type of CONTENT_TYPE_IDS) {
    for (const route of routesOfType(version, type)) {
      const paths = textsOf(route.path);
      const path = localized(paths, from);
      // A file every language shows is shown by the new one too.
      const isShared = Object.keys(paths).length > 1 && new Set(Object.values(paths)).size === 1;
      if (isShared || Object.hasOwn(paths, code) || copies.has(path) || !Object.hasOwn(files, path) || typeof route.id !== "number") continue;
      const copy = documentPath(files, { type, id: route.id }, route, code);
      if (copy === undefined) continue;
      copies.set(path, copy);
      files[copy] = files[path];
    }
  }
  return copies;
}

const JSON_ENDING = ".json";

/** The texts of the site in the new language: the ones of the language it comes from, with every language called by its name in the new one. */
const textsFrom = (texts: JsonValue | undefined, { code, languages }: Addition): JsonObject => ({ ...asObject(texts), ...namesIn(code, [...languages, code]) });

/** The file of the texts of the site in the new language, made from the one of the language it comes from. */
function textFile(files: Project, source: string, addition: Addition): JsonObject {
  if (!Object.hasOwn(files, source)) return { langmenu: textsFrom(undefined, addition) };
  // Texts in another format are not written again: they are joined in by the language they are of.
  if (!source.endsWith(JSON_ENDING)) return { extends: addition.from, langmenu: textsFrom(undefined, addition) };
  const written = readConfig(files, source);
  return { ...written, langmenu: textsFrom(written.langmenu, addition) };
}

/** Names the new language in a file of the texts of another. */
function nameInFile(files: Project, path: string, { code, language }: { code: string; language: string }): void {
  if (!path.endsWith(JSON_ENDING) || !Object.hasOwn(files, path)) return;
  const written = readConfig(files, path);
  const langmenu = asObject(written.langmenu);
  if (!Object.hasOwn(langmenu, code)) files[path] = format({ ...written, langmenu: { ...langmenu, [code]: languageName(code, language) } });
}

/** The texts a site keeps in its own settings, by language, with the new one among them and named in each. */
function settingTexts(langmenu: JsonObject, addition: Addition): JsonObject {
  const { code, from } = addition;
  const named = Object.entries(langmenu).map(([language, texts]): [string, JsonValue] => [language, isJsonObject(texts) ? { [code]: languageName(code, language), ...texts } : texts]);
  return { ...Object.fromEntries(named), [code]: { ...textsFrom(langmenu[from], addition), ...asObject(langmenu[code]) } };
}

/** What the settings of the site say of its languages is written here; the rest of them says something in each. */
function translatedSite({ languages: _languages, langmenu, ...site }: JsonObject, addition: Addition): JsonObject {
  return { ...asObject(translated(site, addition)), ...(isJsonObject(langmenu) && { langmenu: settingTexts(langmenu, addition) }) };
}

/** A documentation written in one more language, and the code it has there. */
export interface AddedLanguage {
  files: Project;
  code: string;
}

/**
 * Writes a documentation in one more language. Everything the site and the
 * active version say by language, and each of their files, starts as the
 * language it comes from says it, to be translated. What the language already
 * says stays, so one that was left half written is completed.
 */
export function addLanguage(files: Project, { code: written, from }: NewLanguage): AddedLanguage {
  const next = { ...files };
  const config = readConfig(files, root);
  const site = asObject(config.site);
  const inUse = projectLanguages(files);
  const settings = isJsonObject(site.languages) ? site.languages : Object.fromEntries(inUse.map((language): [string, JsonValue] => [language, true]));
  const code = codeOf(written, Object.keys(settings));
  const languages = [...new Set([...inUse, ...Object.keys(settings)])].filter(language => language !== code);

  const versionFile = versionPath(files);
  const version = readConfig(files, versionFile);
  const addition: Addition = { code, from, languages, copies: copyFiles(next, version, { code, from }) };
  const nextVersion = translated(version, addition);

  const fileOf = (language: string): string => textsOf(settings[language]).path ?? getLanguageBundlePath(language);
  const source = fileOf(from);
  const ownFile = textsOf(settings[code]).path ?? `${source.slice(0, source.lastIndexOf("/") + 1)}${code}.json`;
  const nextConfig = {
    ...asObject(translated({ ...config, site: {} }, addition)),
    site: { ...site, ...translatedSite(site, addition), languages: { ...settings, [code]: { ...asObject(settings[code]), enabled: true, path: ownFile } } },
  };
  const isWritten = Object.hasOwn(files, ownFile);
  if (isWritten && format(nextConfig) === format(config) && format(nextVersion) === format(version)) throw new StudioError("languageExists", code);

  next[root] = format(nextConfig);
  next[versionFile] = format(nextVersion);
  if (!isWritten) next[ownFile] = format(textFile(files, source, addition));
  for (const language of languages) nameInFile(next, fileOf(language), { code, language });
  return { files: next, code };
}
