import { CONTENT_TYPE_IDS, MENU_LIST_KEY, MENU_LIST_KEYS, ROUTE_LIST_KEY, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import { SITE_CONFIG_DEFAULTS } from "@/entities/docs";
import {
  folder,
  format,
  isJsonObject,
  isOneOf,
  listOf,
  localized,
  nextId,
  readConfig,
  root,
  routesOf,
  siteOf,
  slugOf,
  StudioError,
  textsOf,
  versionDirectory,
  versionPath,
  type JsonObject,
  type JsonValue,
  type Project,
} from "./project";

/** A container of the documentation: the route of one type that a page shows. */
export interface ContainerRef {
  type: ContentTypeId;
  id: number;
}

/** What is added to a documentation: a container of one type, a page made of containers that already exist, a version, or a language. */
export const COMPOSED_PAGE = "page";
export const VERSION = "version";
export const LANGUAGE = "language";
export type AddableType = ContentTypeId | typeof COMPOSED_PAGE | typeof VERSION | typeof LANGUAGE;
export const ADDABLE_TYPES: readonly AddableType[] = [...CONTENT_TYPE_IDS, COMPOSED_PAGE, VERSION, LANGUAGE];

/** The file a container shows in each language: where it is written and what a new one says. */
interface ContainerFile {
  folder: string;
  extension: string;
  body: (title: string) => string;
}

/** What a new container of a type starts with. */
interface ContainerKind {
  file?: ContainerFile;
  /** Whether a menu opens the container by its file; the others are opened by their id. */
  opensByPath?: boolean;
  /** What the route has that the routes of the other types have not. */
  fields?: (languages: readonly string[]) => JsonObject;
}

/** One value for each language, as something written in every one of them starts. */
export const byLanguage = (languages: readonly string[], value: JsonValue): JsonObject => Object.fromEntries(languages.map(language => [language, value]));

const escapeHtml = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const CONTAINER_KINDS: Readonly<Record<ContentTypeId, ContainerKind>> = {
  md: { file: { folder: "md", extension: "md", body: title => `# ${title}\n` }, opensByPath: true },
  "source-viewer": { fields: () => ({ sourceViewer: true, sourceViewerPath: "" }) },
  html: {
    file: {
      folder: "html",
      extension: "html",
      body: title => `<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<title>${escapeHtml(title)}</title>\n</head>\n<body>\n<h1>${escapeHtml(title)}</h1>\n</body>\n</html>\n`,
    },
    opensByPath: true,
  },
  video: { fields: languages => ({ video: { videoType: byLanguage(languages, "youtube"), pathVideo: byLanguage(languages, "") } }) },
  audio: { fields: languages => ({ audio: { audioType: byLanguage(languages, "youtube"), pathAudio: byLanguage(languages, "") } }) },
  pdf: { fields: languages => ({ pdf: { pathPdf: byLanguage(languages, "") } }) },
  mmd: { file: { folder: "mmd", extension: "mmd", body: () => 'flowchart LR\n  first["1"] --> second["2"]\n' } },
  code: { file: { folder: "code", extension: "js", body: title => `// ${title.replaceAll(/\s+/g, " ")}\nconsole.log("1");\n` } },
  downloads: { file: { folder: "downloads", extension: "json", body: title => format({ title, items: [] }) } },
  home: { file: { folder: "home", extension: "json", body: title => format({ title }) } },
  links: { file: { folder: "links", extension: "json", body: title => format({ title, items: [] }) } },
};

/** The language the site of a documentation names as its own, or else the one a site has when it names none. */
function namedLanguage(site: JsonObject): string {
  return typeof site.defaultLanguage === "string" && site.defaultLanguage ? site.defaultLanguage : SITE_CONFIG_DEFAULTS.defaultLanguage;
}

/** The languages a documentation is written in: the ones its site turns on, or else its own language. */
export function projectLanguages(files: Project): string[] {
  const site = siteOf(files);
  const toggles = isJsonObject(site.languages) ? site.languages : {};
  const enabled = Object.entries(toggles)
    .filter(([, toggle]) => toggle === true || (isJsonObject(toggle) && toggle.enabled !== false))
    .map(([language]) => language);
  return enabled.length > 0 ? enabled : [namedLanguage(site)];
}

/** The language a documentation opens in: the one its site names when it is written in it, or else the first it is written in. */
export function openingLanguage(files: Project): string {
  const languages = projectLanguages(files);
  const named = namedLanguage(siteOf(files));
  return languages.includes(named) ? named : languages[0];
}

interface Registration {
  type: ContentTypeId;
  id: number;
  titles: Record<string, string>;
  /** The file of each language, for a type that shows one. */
  paths?: Record<string, string>;
  fields?: JsonObject;
}

/** What writes a container into the configuration of its version. */
type Writer = (config: JsonObject, registration: Registration) => void;

/** What a menu item names to open a page by its id. */
export const pageTarget = (id: number): string => `page:${id}`;

/** The address a container shows in place of a file, in each language, as a menu item names it. */
export function addressTargets(route: JsonObject): Record<string, string> {
  return Object.fromEntries(Object.entries(textsOf(route.url)).map(([language, address]) => [language, `url:${address}`]));
}

/**
 * Whether a container shows the page of an address in place of a file: it
 * names an address in some language and has no `path`, which the site reads
 * first even when that names the file of no language.
 */
export function showsAddress(route: JsonObject): boolean {
  return !route.path && Object.values(textsOf(route.url)).some(address => address.trim() !== "");
}

/** Everything a menu item may name to open a container: its id, each of its files and each address it shows in place of one. */
export function openersOf(id: number, route: JsonObject): string[] {
  return [pageTarget(id), ...Object.values(textsOf(route.path)), ...Object.values(addressTargets(route))];
}

const writeRoute: Writer = (config, { type, id, titles, paths, fields }) => {
  listOf(config, ROUTE_LIST_KEY[type]).push({ id, title: titles, ...(paths ? { path: paths } : {}), ...fields, fullscreenEnabled: true });
};

/** Writes a route and the menu item that opens it. */
const register: Writer = (config, registration) => {
  const { type, id, titles, paths } = registration;
  const opensByPath = CONTAINER_KINDS[type].opensByPath === true && paths !== undefined;
  writeRoute(config, registration);
  listOf(config, MENU_LIST_KEY[type]).push({
    id,
    ...Object.fromEntries(Object.entries(titles).map(([language, title]) => [language, { title, pathClick: opensByPath ? paths[language] : pageTarget(id) }])),
  });
};

interface Page {
  title: string;
  file: string;
  language: string;
  body: string;
}

export function registerPage(files: Project, { title, file, language, body }: Page): Project {
  const path = versionPath(files);
  const config = readConfig(files, path);
  if (Object.hasOwn(files, file)) throw new StudioError("pageExists", file);
  register(config, { type: "md", id: nextId(config), titles: { [language]: title }, paths: { [language]: file } });
  return { ...files, [path]: format(config), [file]: body };
}

export interface NewContainer {
  type: ContentTypeId | typeof COMPOSED_PAGE;
  title: string;
  /** The languages it is written in. */
  languages: readonly string[];
}

/** The documentation with what was added, and the id that opens it. */
export interface Added {
  files: Project;
  id: number;
}

/** Adds a page made of containers that already exist; it starts with none. */
function addComposedPage(files: Project, { title, languages }: NewContainer): Added {
  const path = versionPath(files);
  const config = readConfig(files, path);
  const id = nextId(config);
  listOf(config, "pages").push({ id, blocks: [] });
  listOf(config, MENU_LIST_KEY.md).push({ id, ...Object.fromEntries(languages.map(language => [language, { title, pathClick: pageTarget(id) }])) });
  return { files: { ...files, [path]: format(config) }, id };
}

/** A container of one type that is added: no page made of others. */
type NewRoute = NewContainer & { type: ContentTypeId };

/** Refuses what cannot be added: a title with no letter to name its files by, or no language to write it in. */
function checkNew({ title, languages }: NewContainer): void {
  if (!slugOf(title) || languages.length === 0) throw new StudioError("invalidTitle");
}

/** Adds a container of any type, with its file in every language and the menu item that opens it. */
export function addContainer(files: Project, container: NewContainer): Added {
  checkNew(container);
  const { type } = container;
  return type === COMPOSED_PAGE ? addComposedPage(files, container) : placeContainer(files, { ...container, type }, register);
}

/** Adds a container no menu opens: one that another container, or a page made of several, shows. */
export function addShownContainer(files: Project, container: NewRoute): Added {
  checkNew(container);
  return placeContainer(files, container, writeRoute);
}

function placeContainer(files: Project, { type, title, languages }: NewRoute, write: Writer): Added {
  const slug = slugOf(title);
  const path = versionPath(files);
  const config = readConfig(files, path);
  const { file, fields } = CONTAINER_KINDS[type];
  const written: Project = {};
  const paths: Record<string, string> = {};
  for (const language of file ? languages : []) {
    const name = `${versionDirectory(files)}${language}/${file?.folder}/${slug}.${file?.extension}`;
    if (Object.hasOwn(files, name)) throw new StudioError("pageExists", name);
    paths[language] = name;
    written[name] = file?.body(title) ?? "";
  }
  const id = nextId(config);
  write(config, {
    type,
    id,
    titles: Object.fromEntries(languages.map(language => [language, title])),
    paths: file ? paths : undefined,
    fields: { description: byLanguage(languages, ""), ...fields?.(languages) },
  });
  return { files: { ...files, ...written, [path]: format(config) }, id };
}

/** The count a copy carries at the end of its name. */
const COPY_COUNT = / \((\d+)\)$/;
/** How the name of a file ends: its extension, with what says that a configuration is written as a script. */
const FILE_ENDING = /(?:\.config)?\.[^./]+$/;

/** What a copy is called in each language and where it keeps the file of each, when it is the copy of a given count. */
interface CopyNames {
  titles: Record<string, string>;
  paths: Record<string, string>;
}

function copyNames(type: ContentTypeId, route: JsonObject, count: number): CopyNames {
  const titles = Object.fromEntries(Object.entries(textsOf(route.title)).map(([language, title]) => [language, `${title.replace(COPY_COUNT, "")} (${count})`]));
  const paths = Object.fromEntries(Object.entries(textsOf(route.path)).map(([language, path]) => {
    const directory = path.slice(0, path.lastIndexOf("/") + 1);
    const ending = FILE_ENDING.exec(path)?.[0] ?? "";
    // A container that has no title is named by its type: the count tells its copies apart.
    const name = slugOf(localized(titles, language)) || `${type}-${count}`;
    return [language, `${directory}${name}${ending}`];
  }));
  return { titles, paths };
}

/** The pages a container shows one at a time, with the container itself named by the id of its copy. */
function copiedPagination(pagination: JsonValue | undefined, from: number, to: number): JsonObject {
  if (!isJsonObject(pagination) || !Array.isArray(pagination.items)) return {};
  const items = pagination.items.map(item => (isJsonObject(item) && item.routeId === from ? { ...item, routeId: to } : item));
  return { pagination: { ...pagination, items } };
}

/**
 * Adds a copy of a container, right after it: its route under an id of its own,
 * named as the next of its name, with a copy of each of its files. No menu
 * opens the copy: it is for what shows it to say where.
 */
export function copyContainer(files: Project, { type, id }: ContainerRef): Added {
  const path = versionPath(files);
  const config = readConfig(files, path);
  const routes = routesOfType(config, type);
  const route = routes.find(candidate => candidate.id === id);
  if (!route) throw new StudioError("unknownPart");
  const taken = new Set(routes.flatMap(other => Object.entries(textsOf(other.title)).map(([language, title]) => `${language}:${title}`)));
  const isFree = ({ titles, paths }: CopyNames): boolean =>
    !Object.entries(titles).some(([language, title]) => taken.has(`${language}:${title}`)) && !Object.values(paths).some(file => Object.hasOwn(files, file));
  let count = 2;
  while (!isFree(copyNames(type, route, count))) count++;
  const { titles, paths } = copyNames(type, route, count);
  const copyId = nextId(config);
  const copy: JsonObject = {
    ...route,
    id: copyId,
    title: { ...textsOf(route.title), ...titles },
    ...(isJsonObject(route.path) ? { path: { ...route.path, ...paths } } : {}),
    ...copiedPagination(route.pagination, id, copyId),
  };
  const list = listOf(config, ROUTE_LIST_KEY[type]);
  list.splice(list.indexOf(route) + 1, 0, copy);
  const next: Project = { ...files, [path]: format(config) };
  for (const [language, file] of Object.entries(textsOf(route.path))) {
    if (Object.hasOwn(files, file)) next[paths[language]] = files[file];
  }
  return { files: next, id: copyId };
}

/** A container as the search and the lists of choices name it. */
export interface ContainerSummary extends ContainerRef {
  title: Record<string, string>;
  description: Record<string, string>;
  /** What a menu item opens it with, in each language. */
  targets: Record<string, string>;
}

/**
 * Where a container keeps the file of a language it has none for yet: in the
 * folder of that language, under the name its other files have. Undefined for
 * a type that shows no file. A name another file already has is not taken.
 */
export function documentPath(files: Project, { type, id }: ContainerRef, route: JsonObject, language: string): string | undefined {
  const file = CONTAINER_KINDS[type].file;
  if (!file) return undefined;
  const [known] = Object.values(textsOf(route.path));
  const name = known?.split("/").pop() ?? `${slugOf(localized(textsOf(route.title), language)) || type}.${file.extension}`;
  const directory = `${versionDirectory(files)}${language}/${file.folder}/`;
  return Object.hasOwn(files, directory + name) ? `${directory}${id}-${name}` : directory + name;
}

/** The routes of one type a version has. */
export function routesOfType(config: JsonObject, type: ContentTypeId): JsonObject[] {
  const routes = config[ROUTE_LIST_KEY[type]];
  return Array.isArray(routes) ? routes.filter(isJsonObject) : [];
}

/**
 * What a menu item opens a container by, in each language: its file where the
 * type is opened by it, the address it shows in place of one, or else its id.
 * A language with no file or address of its own is opened by the one of
 * another, as the site reads them.
 */
function targetsOf({ type, id }: ContainerRef, route: JsonObject, languages: readonly string[]): Record<string, string> {
  const opensByPath = CONTAINER_KINDS[type].opensByPath === true;
  const paths = opensByPath ? textsOf(route.path) : {};
  const addresses = opensByPath ? addressTargets(route) : {};
  return Object.fromEntries(languages.map(language => [language, localized(paths, language) || localized(addresses, language) || pageTarget(id)]));
}

/** Every container of the active version, in the order of the types. */
export function listContainers(files: Project): ContainerSummary[] {
  const config = readConfig(files, versionPath(files));
  const languages = projectLanguages(files);
  return CONTENT_TYPE_IDS.flatMap(type => routesOfType(config, type).flatMap((route): ContainerSummary[] => {
    const { id } = route;
    if (typeof id !== "number") return [];
    const title = textsOf(route.title);
    const targets = targetsOf({ type, id }, route, [...new Set([...languages, ...Object.keys(title)])]);
    return [{ type, id, title, description: textsOf(route.description), targets }];
  }));
}

/** How a version is named: letters, numbers, dots and hyphens, as a folder and an address can both be called. */
const VERSION_NAME = /^\w(?:[\w.-]*\w)?$/;

/**
 * Adds a version that starts as a copy of the one being written, and makes it
 * the one the documentation opens in, so it is the one written from then on.
 * It comes first in the list, as the newest does.
 */
export function addVersion(files: Project, id: string): Project {
  if (!VERSION_NAME.test(id)) throw new StudioError("invalidVersion", id);
  const from = versionDirectory(files);
  const to = `${folder}${id}/`;
  if (listVersions(files).includes(id) || Object.keys(files).some(path => path.startsWith(to))) throw new StudioError("versionExists", id);
  const configPath = versionPath(files);
  const copyPath = to + configPath.slice(from.length);
  const next: Project = { ...files };
  for (const [path, body] of Object.entries(files)) {
    if (!path.startsWith(from)) continue;
    // What the version says of its own files names them where the copy keeps them.
    next[to + path.slice(from.length)] = path === configPath && typeof body === "string" ? body.replaceAll(from, to) : body;
  }
  const config = readConfig(files, root);
  const control = isJsonObject(config.versionControl) ? config.versionControl : {};
  const site = isJsonObject(config.site) ? config.site : {};
  const versions = Array.isArray(control.versions) ? control.versions : [];
  const copied = versions.find(entry => isJsonObject(entry) && entry.path === configPath);
  next[root] = format({
    ...config,
    site: { ...site, docsVersion: id },
    versionControl: { ...control, versions: [{ ...(isJsonObject(copied) ? copied : {}), id, path: copyPath }, ...versions] },
  });
  return next;
}

/** A container as a list of choices names it: its title in a language, its type and its id. */
export function containerLabel(container: ContainerSummary, language: string): string {
  return `${localized(container.title, language) || "—"} · ${container.type} ${container.id}`;
}

/** The type of the container that shows a file; undefined for a file no container shows. */
export function documentType(files: Project, path: string): ContentTypeId | undefined {
  const config = readConfig(files, versionPath(files));
  return CONTENT_TYPE_IDS.find(type => routesOfType(config, type).some(route => Object.values(textsOf(route.path)).includes(path)));
}

/** The versions a documentation has, by their id. */
export function listVersions(files: Project): string[] {
  const control = files[root] ? readConfig(files, root).versionControl : undefined;
  const versions = isJsonObject(control) && Array.isArray(control.versions) ? control.versions : [];
  return versions.flatMap(version => (isJsonObject(version) && typeof version.id === "string" ? [version.id] : []));
}

function composedPagesOf(config: JsonObject): JsonObject[] {
  return Array.isArray(config.pages) ? config.pages.filter(isJsonObject) : [];
}

/** A page made of several containers: its id and what it shows, in order. */
export interface ComposedPage {
  id: number;
  blocks: ContainerRef[];
}

const isContentType = (value: JsonValue | undefined): value is ContentTypeId => isOneOf(CONTENT_TYPE_IDS, value);

function blocksOf(page: JsonObject): ContainerRef[] {
  return (Array.isArray(page.blocks) ? page.blocks : []).flatMap((block): ContainerRef[] =>
    (isJsonObject(block) && isContentType(block.type) && typeof block.routeId === "number" ? [{ type: block.type, id: block.routeId }] : []));
}

function composedPagesIn(config: JsonObject): ComposedPage[] {
  return composedPagesOf(config).flatMap((page): ComposedPage[] => (typeof page.id === "number" ? [{ id: page.id, blocks: blocksOf(page) }] : []));
}

/** The pages made of several containers, each with the containers it shows. */
export function listComposedPages(files: Project): ComposedPage[] {
  return composedPagesIn(readConfig(files, versionPath(files)));
}

const opensSomething = (value: JsonValue): boolean => isJsonObject(value) && typeof value.pathClick === "string" && value.pathClick !== "";

/**
 * The menu items left once nothing opens `targets` any more. An item with items
 * under it stays, as their heading, until the last of them is gone.
 */
function withoutTargets(nodes: JsonValue[], targets: ReadonlySet<string>): JsonValue[] {
  return nodes.flatMap((node): JsonValue[] => {
    if (!isJsonObject(node)) return [node];
    const before = Array.isArray(node.submenus) ? node.submenus : undefined;
    const submenus = before && withoutTargets(before, targets);
    let opensTarget = false;
    const kept: JsonObject = {};
    for (const [key, value] of Object.entries(node)) {
      if (key === "submenus") continue;
      const isOpener = isJsonObject(value) && typeof value.pathClick === "string" && targets.has(value.pathClick);
      opensTarget ||= isOpener;
      kept[key] = isOpener ? { ...value, pathClick: "" } : value;
    }
    const lostItsItems = before !== undefined && before.length > 0 && submenus?.length === 0;
    if (submenus?.length) return [{ ...kept, submenus }];
    if (opensTarget || (lostItsItems && !Object.values(kept).some(opensSomething))) return [];
    return [submenus ? { ...kept, submenus } : node];
  });
}

function removeFromMenus(config: JsonObject, targets: ReadonlySet<string>): void {
  for (const key of MENU_LIST_KEYS) {
    const menus = config[key];
    if (Array.isArray(menus)) config[key] = withoutTargets(menus, targets);
  }
}

const isUsedId = (config: JsonObject, id: number): boolean =>
  routesOf(config).some(route => route.id === id) || composedPagesOf(config).some(page => page.id === id);

/** Everything a menu item can still open: what each container answers to, and the id of each page made of several. */
function openedTargets(config: JsonObject): Set<string> {
  return new Set([
    ...routesOf(config).flatMap(route => (typeof route.id === "number" ? openersOf(route.id, route) : [])),
    ...composedPagesOf(config).flatMap(page => (typeof page.id === "number" ? [pageTarget(page.id)] : [])),
  ]);
}

/** Where a container keeps the pages it shows one at a time, among what it says of them. */
const PAGE_ITEMS = "items";

/**
 * Takes a container out of the pages of the ones that showed it one at a
 * time. A container left with itself alone shows itself as it did before it
 * was given pages, and keeps whatever else it says of them.
 */
function leavePages(routes: readonly JsonObject[], id: number): void {
  for (const route of routes) {
    const { pagination } = route;
    if (!isJsonObject(pagination) || !Array.isArray(pagination[PAGE_ITEMS])) continue;
    const listed = pagination[PAGE_ITEMS];
    const items = listed.filter(item => !isJsonObject(item) || item.routeId !== id);
    if (items.length === listed.length) continue;
    const isAlone = items.every(item => isJsonObject(item) && item.routeId === route.id);
    const others = Object.fromEntries(Object.entries(pagination).filter(([key]) => key !== PAGE_ITEMS));
    if (!isAlone) route.pagination = { ...pagination, [PAGE_ITEMS]: items };
    else if (Object.keys(others).length > 0) route.pagination = others;
    else delete route.pagination;
  }
}

/**
 * Removes a container, the files only it shows, the menu items that open
 * nothing else and its place among the pages of a container that showed it. A
 * menu item stays while another container answers to what it names: the id,
 * a file or an address they share. A container a page is made of is not
 * removed: the page would show less than it says.
 */
export function removeContainer(files: Project, { type, id }: ContainerRef): Project {
  const path = versionPath(files);
  const config = readConfig(files, path);
  const routes = routesOfType(config, type);
  const route = routes.find(candidate => candidate.id === id);
  if (!route) throw new StudioError("unknownPart");
  const madeOfIt = composedPagesIn(config).find(page => page.blocks.some(block => block.type === type && block.id === id));
  if (madeOfIt) throw new StudioError("referenced", `#${madeOfIt.id}`);
  const kept = routes.filter(candidate => candidate !== route);
  leavePages(kept, id);
  config[ROUTE_LIST_KEY[type]] = kept;
  const stillOpened = openedTargets(config);
  removeFromMenus(config, new Set(openersOf(id, route).filter(opener => !stillOpened.has(opener))));
  const next: Project = { ...files, [path]: format(config) };
  for (const file of Object.values(textsOf(route.path))) {
    if (!stillOpened.has(file)) delete next[file];
  }
  return next;
}

/** Removes a page made of containers and the menu items that open it; its containers stay. */
export function removeComposedPage(files: Project, id: number): Project {
  const path = versionPath(files);
  const config = readConfig(files, path);
  const pages = composedPagesOf(config);
  if (!pages.some(page => page.id === id)) throw new StudioError("unknownPart");
  config.pages = pages.filter(page => page.id !== id);
  if (!isUsedId(config, id)) removeFromMenus(config, new Set([pageTarget(id)]));
  return { ...files, [path]: format(config) };
}
