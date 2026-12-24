/** The files of a documentation, by their path: text as written, anything else as its bytes. */
export type Project = Record<string, string | Uint8Array>;

/** A value as a configuration file keeps it. */
export type JsonValue = string | number | boolean | null | JsonValue[] | JsonObject;
export interface JsonObject {
  [key: string]: JsonValue;
}

export const root = "gitpagedocs/config.json";
export const folder = "gitpagedocs/docs/versions/";
/** The version a documentation that starts from nothing is given. */
const FIRST_VERSION = "0.0.1";
export const format = (value: unknown): string => JSON.stringify(value, null, 2) + "\n";

const PROBLEMS = {
  missingVersion: "Missing active version configuration",
  missingVersionFile: "Missing version config.json",
  invalidTitle: "Invalid title or language",
  invalidVersion: "Invalid name for a version",
  versionExists: "Version already exists",
  invalidLanguage: "Invalid code of a language",
  languageExists: "The documentation is already written in this language",
  pageExists: "Page already exists",
  invalidPath: "Invalid file path",
  importLimit: "The import is over the limit of its size or of its number of files",
  duplicateFile: "Duplicate file",
  folderExport: "Folder export is unavailable here. Download ZIP instead.",
  referenced: "Remove the reference before deleting this route",
  notComposable: "A container of this type is not shown with others on one page",
  invalidTheme: "The file is not a theme template",
  themeExists: "Theme already exists",
  lastTheme: "A site needs at least one theme",
  invalidFolder: "Invalid folder of the project",
  unreadableArchive: "Only ZIP archives can be opened",
  archiveLimit: "The archive is over the limit of its size",
  invalidJson: "The file is not valid JSON",
  invalidValue: "The value has to be an object",
  idChanged: "The id cannot be changed here",
  inlineSource: "The text is written inside a configuration that cannot be rewritten here",
  invalidAddress: "Not an address that can be opened",
  unknownPart: "This part of the documentation no longer exists",
  requiredFile: "The documentation cannot do without this file",
  storage: "The browser could not keep the documentation",
} as const;

export type Problem = keyof typeof PROBLEMS;
export const PROBLEM_NAMES = Object.keys(PROBLEMS) as Problem[];

/**
 * Something the studio could not do, said in a way its page can tell the user
 * in their language: what the problem is, what it is about, and the numbers
 * its text names.
 */
export class StudioError extends Error {
  constructor(readonly problem: Problem, readonly detail = "", readonly values: Readonly<Record<string, number>> = {}) {
    super(detail ? `${PROBLEMS[problem]}: ${detail}` : PROBLEMS[problem]);
    this.name = "StudioError";
  }
}

/** The longest path a file is kept under. */
const PATH_LIMIT = 512;
const REFUSED_CHARACTERS = /[\\:*?"<>|]/;
const REFUSED_ENDING = /[. ]$/;
/** The first character that is written: the ones before it are commands. */
const FIRST_WRITTEN = 32;

const isHidden = (part: string): boolean => part.startsWith(".");

/** Whether a path has a hidden file or folder in it, which no documentation keeps. */
export function hasHiddenPart(path: string): boolean {
  return path.split("/").some(isHidden);
}

/**
 * Whether a path is one the studio keeps a file at: folders and a name, none
 * of them empty or hidden, with nothing a system refuses in a name and no way
 * out of the folder it is written in.
 */
export function isFilePath(path: string): boolean {
  const isRefused = (part: string): boolean => part === "" || isHidden(part) || REFUSED_CHARACTERS.test(part) || REFUSED_ENDING.test(part)
    || Array.from(part).some(character => (character.codePointAt(0) ?? 0) < FIRST_WRITTEN);
  return path.length <= PATH_LIMIT && !path.split("/").some(isRefused);
}

/** Whether a value is one of a fixed list of names. */
export function isOneOf<Name extends string>(names: readonly Name[], value: unknown): value is Name {
  const known: readonly unknown[] = names;
  return known.includes(value);
}

/** A text, a number or a switch as it is written; nothing for a list, an object or no value. */
export function plainText(value: JsonValue | undefined): string {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? String(value) : "";
}

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** What a place of a configuration groups; nothing for a place that is not a group. */
export const asObject = (value: JsonValue | undefined): JsonObject => (isJsonObject(value) ? value : {});

/** The texts an object holds, by their key: a title in each language, or the path of each. */
export function textsOf(value: JsonValue | undefined): Record<string, string> {
  if (!isJsonObject(value)) return {};
  return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}

/** A text in a language, or else as another language says it: English first. */
export function localized(texts: Record<string, string>, language: string): string {
  return texts[language] ?? texts.en ?? Object.values(texts)[0] ?? "";
}

/** The configuration a file of the documentation holds. */
export function readConfig(files: Project, path: string): JsonObject {
  let config: unknown;
  try {
    config = JSON.parse(String(files[path] ?? ""));
  } catch {
    throw new StudioError("invalidJson", path);
  }
  if (!isJsonObject(config)) throw new StudioError("invalidJson", path);
  return config;
}

/** The settings of the site of a documentation: none for one that keeps no settings, or whose settings say nothing of its site. */
export function siteOf(files: Project): JsonObject {
  const settings = files[root];
  const site = typeof settings === "string" && settings !== "" ? readConfig(files, root).site : undefined;
  return isJsonObject(site) ? site : {};
}

/** What the list of a documentation says of the version it opens with: the one its site names, or else the first. */
export function openedVersion(config: JsonObject): JsonObject | undefined {
  const control = isJsonObject(config.versionControl) ? config.versionControl : {};
  const versions = (Array.isArray(control.versions) ? control.versions : []).filter(isJsonObject);
  const selected = isJsonObject(config.site) ? config.site.docsVersion : undefined;
  return versions.find(entry => entry.id === selected) ?? versions[0];
}

export function versionPath(files: Project): string {
  if (files[root]) {
    const target = openedVersion(readConfig(files, root));
    if (typeof target?.path !== "string" || typeof files[target.path] !== "string") throw new StudioError("missingVersion");
    return target.path;
  }
  const path = Object.keys(files).find(key => key.startsWith(folder) && key.split("/").length === 5 && key.endsWith("/config.json"));
  if (!path) throw new StudioError("missingVersionFile");
  return path;
}

/**
 * A documentation the studio can work on: its main configuration and the one
 * of its version are read. One that cannot be is refused where it comes in, so
 * that nothing that shows the studio has to doubt what it reads.
 */
export function readable(files: Project): Project {
  readConfig(files, versionPath(files));
  return files;
}

/** The folder the files of the active version are in, with its trailing slash. */
export function versionDirectory(files: Project): string {
  return versionPath(files).replace(/config\.json$/, "");
}

/** A name for a file, made of the letters and numbers of a title. */
export function slugOf(title: string): string {
  return title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

export function pageDirectory(files: Project, language: string): string {
  return versionDirectory(files) + language + "/md/";
}

/** The routes of every type a version configuration has. */
export function routesOf(config: JsonObject): JsonObject[] {
  return Object.entries(config)
    .filter(([key, entries]) => key.startsWith("routes") && Array.isArray(entries))
    .flatMap(([, entries]) => (entries as JsonValue[]).filter(isJsonObject));
}

/** An id no route has, and no page made of other routes either: a page and a route with one id would be one page. */
export function nextId(config: JsonObject): number {
  let id = routesOf(config).reduce((max, route) => Math.max(max, Number(route.id) || 0), 0) + 1;
  const pages = Array.isArray(config.pages) ? config.pages.filter(isJsonObject) : [];
  const reserved = new Set(pages.map(page => page.id));
  while (reserved.has(id)) id++;
  return id;
}

/** Whether two documentations have the same files, each with the same content. */
export function sameProject(one: Project, other: Project): boolean {
  const paths = Object.keys(one);
  return paths.length === Object.keys(other).length && paths.every(path => one[path] === other[path]);
}

/** The list a configuration keeps under a key, created when it has none. */
export function listOf(config: JsonObject, key: string): JsonValue[] {
  const list = config[key];
  if (Array.isArray(list)) return list;
  const created: JsonValue[] = [];
  config[key] = created;
  return created;
}

/** Whether a file is what a documentation says: its configuration and the files of its versions. */
function isContent(path: string): boolean {
  return path === root || path.startsWith(folder);
}

/** What the site is called, as its settings say it; empty for one that has no name. */
export function siteName(files: Project): string {
  const { site } = readConfig(files, root);
  return isJsonObject(site) && typeof site.name === "string" ? site.name : "";
}

/**
 * A documentation with nothing in it, to be written from the start: the
 * settings and the texts of the site stay as they come, under the name given,
 * and its only version has no page.
 */
export function blankProject(original: Project, name: string): Project {
  const config = original[root] ? readConfig(original, root) : {};
  const site = isJsonObject(config.site) ? config.site : {};
  const versionFile = `${folder}${FIRST_VERSION}/config.json`;
  const kept = Object.fromEntries(Object.entries(original).filter(([path]) => !isContent(path)));
  // A site that named the version it opens in names the only one it has now.
  const opening: JsonObject = site.docsVersion === undefined ? {} : { docsVersion: FIRST_VERSION };
  return {
    ...kept,
    [root]: format({
      ...config,
      site: { ...site, name, headerName: name, ...opening },
      versionControl: { ...(isJsonObject(config.versionControl) ? config.versionControl : {}), versions: [{ id: FIRST_VERSION, path: versionFile }] },
    }),
    [versionFile]: format({}),
  };
}
