import { MENU_LIST_KEYS, ROUTE_LIST_KEY, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import { addressTargets, documentPath, openersOf, projectLanguages, showsAddress, type ContainerRef } from "./containers";
import { checkPath } from "./files";
import { changeMenuTexts, type MenuText } from "./menus";
import { StudioError, format, isJsonObject, readConfig, root, routesOf, siteOf, textsOf, versionPath, type JsonObject, type JsonValue, type Project } from "./project";
import { sectionOf, withSection, type SiteSection } from "./site-sections";
import { checkTemplate, pairOf, settleThemes, templatePath, themeOf } from "./themes";
import { VERSION_SHEET, readVersionSettings, withVersionSettings } from "./version-settings";

/** Something of the documentation that is edited at once. */
export type PartRef =
  | { kind: "container"; type: ContentTypeId; id: number }
  | { kind: "page"; id: number }
  | { kind: "menu" }
  /** The settings of the site: all of them, or the ones of one part of it. */
  | { kind: "site"; section?: SiteSection }
  /** A theme the project keeps, with the one the site goes to with its mode. */
  | { kind: "theme"; id: string }
  | { kind: "file"; path: string };

/** The parts of a site that are seen in the page that is read, and nowhere else. */
const PAGE_SECTIONS: ReadonlySet<SiteSection | undefined> = new Set<SiteSection>(["header", "footer"]);

/**
 * Whether a part is seen in the page that is read alone, which the menu covers
 * when it is open over it. The menu itself, a theme and the look of the whole
 * site are seen in the menu too.
 */
export function isPartOfPage(ref: PartRef): boolean {
  return ref.kind === "container" || ref.kind === "page" || (ref.kind === "site" && PAGE_SECTIONS.has(ref.section));
}

/** Where a version says in which order its menus come, by the type of what each opens. */
export const MENU_ORDER = "hierarchyMenu";

type ContainerPart = Extract<PartRef, { kind: "container" }>;

/** A container as something that is edited at once. */
export const containerPart = ({ type, id }: ContainerRef): ContainerPart => ({ kind: "container", type, id });

/** A text file edited with a part: what a container shows in one language, or a file on its own. */
export interface PartDocument {
  /** The language the text is written in; empty for a file on its own. */
  language: string;
  path: string;
  text: string;
}

/** What the editor shows of a part: the value its form and its JSON edit, and its text files. */
export interface Part {
  value?: JsonValue;
  documents: PartDocument[];
}

const isJsonFile = (path: string): boolean => /\.json$/i.test(path);

/** What a JSON file says; undefined for any other file, and for one that is not the JSON its name says: it is shown as the text it is, for its user to repair. */
export function documentValue({ path, text }: Pick<PartDocument, "path" | "text">): JsonValue | undefined {
  if (!isJsonFile(path)) return undefined;
  try {
    return JSON.parse(text) as JsonValue;
  } catch {
    return undefined;
  }
}

function entriesOf(config: JsonObject, key: string): JsonObject[] {
  const entries = config[key];
  return Array.isArray(entries) ? entries.filter(isJsonObject) : [];
}

/** The entry with an id in a list of a configuration. */
function entryOf(config: JsonObject, key: string, id: number): JsonObject {
  const entry = entriesOf(config, key).find(candidate => candidate.id === id);
  if (!entry) throw new StudioError("unknownPart");
  return entry;
}

/** The route of a container, as the configuration of its version keeps it. */
export const containerRoute = (config: JsonObject, { type, id }: ContainerRef): JsonObject => entryOf(config, ROUTE_LIST_KEY[type], id);

function readFile(files: Project, path: string): Part {
  const text = files[path];
  if (typeof text !== "string") throw new StudioError("unknownPart", path);
  const value = documentValue({ path, text });
  return value === undefined ? { documents: [{ language: "", path, text }] } : { value, documents: [] };
}

/**
 * The text a container shows in each language: the file its route names, and,
 * for a language of the documentation it has no file for yet, an empty one
 * where that file would be, to be written. A container that shows the page of
 * an address has no text: the address is one of its options.
 */
function documentsOf(files: Project, ref: ContainerPart, route: JsonObject): PartDocument[] {
  if (showsAddress(route)) return [];
  const paths = textsOf(route.path);
  const languages = new Set([...Object.keys(paths), ...projectLanguages(files)]);
  return [...languages].flatMap((language): PartDocument[] => {
    const path = paths[language] ?? documentPath(files, ref, route, language);
    const body = path === undefined ? undefined : files[path];
    if (path === undefined || body instanceof Uint8Array) return [];
    return [{ language, path, text: body ?? "" }];
  });
}

function readContainer(files: Project, ref: ContainerPart): Part {
  const route = containerRoute(readConfig(files, versionPath(files)), ref);
  return { value: route, documents: documentsOf(files, ref, route) };
}

/** The menus of a version: the list of each type, and the order of the lists when the version says one. */
function readMenus(config: JsonObject): JsonObject {
  const lists = Object.fromEntries(MENU_LIST_KEYS.map(key => [key, Array.isArray(config[key]) ? config[key] : []]));
  return isJsonObject(config[MENU_ORDER]) ? { ...lists, [MENU_ORDER]: config[MENU_ORDER] } : lists;
}

/** The templates of a theme and of the one that goes with it, each a file of the part. */
function readTheme(files: Project, id: string): Part {
  const documents = pairOf(files, id).map(templatePath).map((path): PartDocument => {
    const text = files[path];
    if (typeof text !== "string") throw new StudioError("unknownPart", path);
    return { language: "", path, text };
  });
  return { documents };
}

/** The settings of a site: a part of them alone, or all of them, with the ones of its versions on a sheet of their own. */
function readSite(files: Project, section?: SiteSection): Part {
  const site = siteOf(files);
  if (section) return { value: sectionOf(site, section), documents: [] };
  return { value: site, documents: [{ language: "", path: VERSION_SHEET, text: format(readVersionSettings(files)) }] };
}

export function readPart(files: Project, ref: PartRef): Part {
  if (ref.kind === "file") return readFile(files, ref.path);
  if (ref.kind === "theme") return readTheme(files, ref.id);
  if (ref.kind === "container") return readContainer(files, ref);
  if (ref.kind === "site") return readSite(files, ref.section);
  const config = readConfig(files, versionPath(files));
  if (ref.kind === "page") return { value: entryOf(config, "pages", ref.id), documents: [] };
  return { value: readMenus(config), documents: [] };
}

/** The value of a part that is kept in a list: an object whose id is still the one it was read with. */
function entryValue(value: JsonValue | undefined, id: number): JsonObject {
  if (!isJsonObject(value)) throw new StudioError("invalidValue");
  if (value.id !== id) throw new StudioError("idChanged");
  return value;
}

function withEntry(config: JsonObject, key: string, entry: JsonObject): void {
  const entries = Array.isArray(config[key]) ? config[key] : [];
  const index = entries.findIndex(candidate => isJsonObject(candidate) && candidate.id === entry.id);
  if (index < 0) throw new StudioError("unknownPart");
  config[key] = entries.map((candidate, position) => (position === index ? entry : candidate));
}

/** What a container says in each language, before and after it was edited. */
interface Change {
  before: Record<string, string>;
  after: Record<string, string>;
}

/** What the menu items that open a container follow when it is edited. */
interface Followed {
  /** What opened the container, in every language. */
  targets: ReadonlySet<string>;
  titles: Change;
  /** What a menu item named to open it and names now: the file of each language, and the address of each. */
  opened: readonly Change[];
}

/** What a menu item names once what it named is elsewhere: what its own language says of it, or else another. */
function movedTarget(pathClick: string, language: string, { before, after }: Change): string | undefined {
  const said = before[language] === pathClick ? language : Object.keys(before).find(other => before[other] === pathClick);
  return said === undefined ? undefined : after[said] || undefined;
}

/**
 * A menu item that opens a container, after the container was edited: it opens
 * the file where it is now, or the address the container shows now, and takes
 * the new title when it still carried the old one; an item named otherwise
 * keeps its name.
 */
function followed(text: MenuText, language: string, { titles, opened }: Followed): JsonObject {
  const next = { ...text };
  if (text.title === titles.before[language] && titles.after[language]) next.title = titles.after[language];
  const moved = opened.map(change => movedTarget(text.pathClick, language, change)).find(target => target !== undefined);
  if (moved !== undefined) next.pathClick = moved;
  return next;
}

function followInMenus(config: JsonObject, change: Followed): void {
  changeMenuTexts(config, (text, language) => (change.targets.has(text.pathClick) ? followed(text, language, change) : text));
}

/** Where the texts of a container go once it is saved. */
interface Placement {
  /** The texts to write, by the path of each. */
  written: Project;
  /** The path of each language the container named no file for and has a text in now. */
  named: Record<string, string>;
  /** The paths the files of the container were moved away from. */
  left: string[];
}

/**
 * Places the texts of a container. A text that was rewritten is written; one
 * whose language was told another path moves there with its file, unless that
 * path is a file already, which is then shown as it is.
 */
function placeDocuments(files: Project, part: Part, before: Part, paths: Record<string, string>): Placement {
  const placement: Placement = { written: {}, named: {}, left: [] };
  for (const document of part.documents) {
    const original = before.documents.find(candidate => candidate.language === document.language && candidate.path === document.path);
    const asked = paths[document.language] || document.path;
    const moves = asked !== document.path && !Object.hasOwn(files, asked);
    if (!moves && original?.text === document.text) continue;
    placement.written[checkPath(moves ? asked : document.path)] = document.text;
    if (moves) placement.left.push(document.path);
    if (!paths[document.language]) placement.named[document.language] = document.path;
  }
  return placement;
}

function writeContainer(files: Project, ref: ContainerPart, part: Part): Project {
  const edited = entryValue(part.value, ref.id);
  const path = versionPath(files);
  const config = readConfig(files, path);
  const before = readContainer(files, ref);
  const previous = isJsonObject(before.value) ? before.value : {};
  const placement = placeDocuments(files, part, before, textsOf(edited.path));
  const hasNewFile = Object.keys(placement.named).length > 0;
  const route: JsonObject = hasNewFile ? { ...edited, path: { ...(isJsonObject(edited.path) ? edited.path : {}), ...placement.named } } : edited;
  withEntry(config, ROUTE_LIST_KEY[ref.type], route);
  followInMenus(config, {
    targets: new Set(openersOf(ref.id, previous)),
    titles: { before: textsOf(previous.title), after: textsOf(route.title) },
    opened: [
      { before: textsOf(previous.path), after: textsOf(route.path) },
      { before: addressTargets(previous), after: addressTargets(route) },
    ],
  });
  const next: Project = { ...files, ...placement.written, [path]: format(config) };
  // A file that was moved away from stays only while another container shows it.
  const shown = new Set(routesOf(config).flatMap(other => Object.values(textsOf(other.path))));
  for (const left of placement.left) {
    if (!shown.has(left)) delete next[left];
  }
  return next;
}

function writeMenus(files: Project, value: JsonValue | undefined): Project {
  if (!isJsonObject(value)) throw new StudioError("invalidValue");
  const path = versionPath(files);
  const config = readConfig(files, path);
  for (const key of MENU_LIST_KEYS) {
    const menus = value[key];
    if (menus === undefined) continue;
    if (!Array.isArray(menus)) throw new StudioError("invalidValue", key);
    config[key] = menus;
  }
  const order = value[MENU_ORDER];
  if (order !== undefined && !isJsonObject(order)) throw new StudioError("invalidValue", MENU_ORDER);
  // A version that is told no order goes back to the one every site starts with.
  if (order === undefined) delete config[MENU_ORDER];
  else config[MENU_ORDER] = order;
  return { ...files, [path]: format(config) };
}

function writeFile(files: Project, path: string, part: Part): Project {
  if (typeof files[path] !== "string") throw new StudioError("unknownPart", path);
  const [document] = part.documents;
  // The list of the themes says of each what its file says, which may be the one that was edited.
  return settleThemes({ ...files, [path]: document ? document.text : format(part.value) });
}

/** Writes the templates of a part, and has the list of the themes say of each what its file says. */
function writeTheme(files: Project, part: Part): Project {
  const next: Project = { ...files };
  for (const { path, text } of part.documents) {
    checkTemplate(text, themeOf(path) ?? "");
    next[path] = text;
  }
  return settleThemes(next);
}

function writeSite(files: Project, { value, documents }: Part, section?: SiteSection): Project {
  if (!isJsonObject(value)) throw new StudioError("invalidValue");
  const site = section ? withSection(siteOf(files), section, value) : value;
  // The sheet of the versions is of the one that is shown, which the settings may change: it is written before them.
  const versions = documents.find(document => document.path === VERSION_SHEET);
  const next = versions ? withVersionSettings(files, versions.text) : files;
  return { ...next, [root]: format({ ...readConfig(next, root), site }) };
}

/** The documentation with a part as its editor left it. */
export function writePart(files: Project, ref: PartRef, part: Part): Project {
  if (ref.kind === "file") return writeFile(files, ref.path, part);
  if (ref.kind === "theme") return writeTheme(files, part);
  if (ref.kind === "container") return writeContainer(files, ref, part);
  if (ref.kind === "menu") return writeMenus(files, part.value);
  if (ref.kind === "site") return writeSite(files, part, ref.section);
  const path = versionPath(files);
  const config = readConfig(files, path);
  withEntry(config, "pages", entryValue(part.value, ref.id));
  return { ...files, [path]: format(config) };
}
