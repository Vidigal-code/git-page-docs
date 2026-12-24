import { MENU_LIST_KEYS } from "@gitpagedocs/tools/config-format";
import { listComposedPages, listContainers } from "./containers";
import type { SheetKind } from "./editor";
import type { PartRef } from "./parts";
import { isJsonObject, localized, plainText, readConfig, siteOf, versionPath, type JsonObject, type JsonValue, type Project } from "./project";
import { themeOf } from "./themes";
import { readVersionSettings } from "./version-settings";

export type SearchGroup = "containers" | "pages" | "menu" | "settings" | "files";

/** Something of the documentation that a search finds, and the part of it that is edited. */
export interface SearchEntry {
  group: SearchGroup;
  ref: PartRef;
  title: string;
  /** What tells the entry from the others of its group. */
  detail: string;
  /** The id of the page of the documentation that shows it. */
  opens?: number;
  /** The setting the entry is, among the ones of its part. */
  field?: string;
  /** Where its part keeps it, for a part with sheets besides its options. */
  opensOn?: SheetKind;
  /** The path of the file the entry is, for what is done to a file whatever it is edited as. */
  file?: string;
  /** Whether the entry is a file of bytes, which is listed for its path and is not edited. */
  isBinary?: boolean;
}

interface IndexedEntry extends SearchEntry {
  /** Everything the entry is found by. */
  words: string;
}

/** Without accents or capitals, so a word is found however it was typed. */
function plain(text: string): string {
  return text.normalize("NFD").replaceAll(/\p{Diacritic}/gu, "").toLowerCase();
}

function containerEntries(files: Project, language: string): IndexedEntry[] {
  return listContainers(files).map((container): IndexedEntry => {
    const title = localized(container.title, language) || `#${container.id}`;
    return {
      group: "containers",
      ref: { kind: "container", type: container.type, id: container.id },
      title,
      detail: `${container.type} · ${container.id}`,
      opens: container.id,
      words: [container.type, container.id, ...Object.values(container.title), ...Object.values(container.description), ...Object.values(container.targets)].join(" "),
    };
  });
}

/** A page made of containers is told from the others by its number and by what it is made of. */
function pageEntries(files: Project): IndexedEntry[] {
  return listComposedPages(files).map(({ id, blocks }) => ({
    group: "pages",
    ref: { kind: "page", id },
    title: `#${id}`,
    detail: blocks.map(block => `${block.type} ${block.id}`).join(", "),
    opens: id,
    words: String(id),
  }));
}

function menuEntries(nodes: JsonValue[], language: string, trail: string[] = []): IndexedEntry[] {
  return nodes.filter(isJsonObject).flatMap((node): IndexedEntry[] => {
    const texts = Object.values(node).filter(isJsonObject);
    const own = isJsonObject(node[language]) ? node[language] : texts[0];
    const title = typeof own?.title === "string" ? own.title : `#${plainText(node.id)}`;
    const path = [...trail, title];
    const entry: IndexedEntry = {
      group: "menu",
      ref: { kind: "menu" },
      title: path.join(" / "),
      detail: typeof own?.pathClick === "string" ? own.pathClick : "",
      field: title,
      words: texts.map(text => `${plainText(text.title)} ${plainText(text.pathClick)}`).join(" "),
    };
    return [entry, ...(Array.isArray(node.submenus) ? menuEntries(node.submenus, language, path) : [])];
  });
}

/** A value as one line: what it is when it is short, or what it is made of. */
function preview(value: JsonValue): string {
  if (Array.isArray(value)) return `[${value.length}]`;
  if (isJsonObject(value)) return Object.keys(value).join(", ");
  return String(value);
}

/** The settings of the site, and the ones of its versions, which are on a sheet of their own. */
function settingEntries(files: Project): IndexedEntry[] {
  const entriesOf = (settings: JsonObject): IndexedEntry[] => Object.entries(settings).map(([key, value]) => ({
    group: "settings",
    ref: { kind: "site" },
    title: key,
    detail: preview(value),
    field: key,
    words: `${key} ${JSON.stringify(value)}`,
  }));
  return [...entriesOf(siteOf(files)), ...entriesOf(readVersionSettings(files)).map(entry => ({ ...entry, opensOn: "content" as const }))];
}

/** The part a file is edited as: the template of a theme is the theme, and any other is itself. */
function fileRef(path: string): PartRef {
  const theme = themeOf(path);
  return theme === undefined ? { kind: "file", path } : { kind: "theme", id: theme };
}

function fileEntries(files: Project): IndexedEntry[] {
  return Object.entries(files).map(([path, body]): IndexedEntry => ({
    group: "files",
    ref: fileRef(path),
    title: path.split("/").pop() ?? path,
    detail: path,
    file: path,
    words: path,
    ...(typeof body === "string" ? {} : { isBinary: true }),
  }));
}

function indexOf(files: Project, language: string): IndexedEntry[] {
  const config = readConfig(files, versionPath(files));
  const menus = MENU_LIST_KEYS.flatMap(key => (Array.isArray(config[key]) ? menuEntries(config[key], language) : []));
  return [...containerEntries(files, language), ...pageEntries(files), ...menus, ...settingEntries(files), ...fileEntries(files)];
}

/** Everything of the documentation that has every word of the query, in the order of the groups; everything when nothing is asked. */
export function searchProject(files: Project, query: string, language: string): SearchEntry[] {
  const asked = plain(query).split(/\s+/).filter(Boolean);
  return indexOf(files, language)
    .filter(entry => {
      const words = plain(`${entry.title} ${entry.detail} ${entry.words}`);
      return asked.every(word => words.includes(word));
    })
    .map(({ words: _words, ...entry }) => entry);
}
