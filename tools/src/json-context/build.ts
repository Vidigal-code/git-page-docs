import { resolveConfigExtends, resolveConfigRelativePath } from "../config-format/config-extends";
import { isConfigFilePath, isConfigRecord, readConfigFile, type ConfigRecord } from "../config-format/config-part";
import { CONTENT_TYPE_IDS, HIERARCHY_KEY, MENU_LIST_KEY, ROUTE_LIST_KEY, type ContentTypeId } from "../config-format/content-keys";
import { ConfigModuleError } from "../config-format/parse-config-module";
import { ROUTE_DEFAULTS_KEY, applyRouteDefaults } from "../config-format/route-defaults";
import { getEnabledLanguages, parseLanguageToggles } from "../i18n/language-bundles";
import {
  JSON_CONTEXT_FORMAT,
  JSON_CONTEXT_FORMAT_VERSION,
  type JsonContextBlock,
  type JsonContextConfiguration,
  type JsonContextDocument,
  type JsonContextFile,
  type JsonContextLayout,
  type JsonContextLink,
  type JsonContextLinkKind,
  type JsonContextMenu,
  type JsonContextOmission,
  type JsonContextPage,
  type JsonContextSite,
} from "./document";
import { describeMedia, servedAddress } from "./addresses";
import { dataLinks, htmlLinks, isWebAddress, markdownLinks, toLink, uniqueLinks } from "./links";
import type { JsonContextSettings } from "./settings";

/** Reads a file by the path a configuration gives it; null when it is not there. */
export type JsonContextReader = (path: string) => Promise<string | null>;

/** One version of a documentation: how the site lists it and what its configuration holds. */
export interface JsonContextVersion {
  id: string;
  /** Path of its configuration, as the site writes it. */
  path: string;
  config: ConfigRecord;
}

/** What a JSON context is made from. */
export interface JsonContextSource {
  /** The configuration of the site, with the files it extends joined in. */
  site: ConfigRecord;
  version: JsonContextVersion;
  language: string;
  readText: JsonContextReader;
  /** The layouts index of the project, as its file holds it; left out where the project keeps none. */
  layouts?: unknown;
  /** The address the site is published at, when whoever writes the context knows it. */
  siteAddress?: string;
}

const FALLBACK_LANGUAGE = "en";
/** The Markdown list of a configuration written before each kind of content had its own. */
const MARKDOWN_ALIAS = { routes: "routes", menus: "menusHeader" } as const;
const COMPOSITIONS_KEY = "pages";
const HIERARCHY_MENU_KEY = "hierarchyMenu";
/** What a version says for all its pages. */
const VERSION_SETTINGS = [ROUTE_DEFAULTS_KEY, "hierarchyPage", HIERARCHY_MENU_KEY] as const;
/** What the entry of a page already says, so its settings need not repeat it. */
const DESCRIBED_ROUTE_KEYS: ReadonlySet<string> = new Set(["id", "title", "description", "path", "url"]);
/** The settings that say who may open the documentation: never part of a file open to everyone. */
const ACCESS_SETTINGS: ReadonlySet<string> = new Set(["docsAccess", "auth", "authorization"]);
/** What opens a door, as a setting names it, one or many: alone, or as the last word of a camelCase name. */
const SECRET_WORDS: readonly string[] = ["key", "secret", "token", "password", "credential"].flatMap((word) => [word, `${word}s`]);
const SECRET_NAMES: ReadonlySet<string> = new Set(SECRET_WORDS);
const SECRET_ENDINGS: readonly string[] = SECRET_WORDS.map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`);
/** What a camelCase name has right before its last word. */
const WORD_END = /^[a-z\d]$/;
const PAGE_TARGET = /^page:(\d+)$/;
const ADDRESS_TARGET = "url:";
/** The kind of media a route plays when it names none, as the site reads it. */
const DEFAULT_MEDIA_KIND = "youtube";
/** The keys of a route that hold addresses by language, with the group they are in. */
const ADDRESS_FIELDS: readonly (readonly string[])[] = [["path"], ["url"], ["video", "pathVideo"], ["audio", "pathAudio"], ["pdf", "pathPdf"]];

/** What the builders of a context share. */
interface Scope {
  /** The language of the context, then the ones a text falls back to. */
  languages: readonly string[];
  settings: JsonContextSettings;
  readText: JsonContextReader;
  /** The address the site is served at, when something tells it. */
  siteAddress: string | undefined;
  /** The address that opens a page of this version in this language. */
  addressOf: (pageId: number) => string;
  /** The settings every route of the version shares. */
  sharedSettings: ConfigRecord;
  /** Whether the site shows the buttons a page has of its own, where the page does not say. */
  showsButtons: boolean;
}

/** A route a reader opens by its number. */
type ShownRoute = ConfigRecord & { id: number };

/** What a kind of content adds to its page. */
type PageContent = Partial<Pick<JsonContextPage, "file" | "url" | "media" | "text" | "textOmitted" | "data" | "files">> & { links?: JsonContextLink[] };

type RouteReader = (route: ConfigRecord, title: string | undefined, scope: Scope) => Promise<PageContent> | PageContent;

function recordOf(value: unknown): ConfigRecord {
  return isConfigRecord(value) ? value : {};
}

function recordsOf(value: unknown): ConfigRecord[] {
  return Array.isArray(value) ? value.filter(isConfigRecord) : [];
}

function textOf(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

/** A value written once or once for each language, in the language of the context or the first one it is written in. */
function localized<T>(value: unknown, { languages }: Scope, accepts: (candidate: unknown) => T | undefined): T | undefined {
  const whole = accepts(value);
  if (whole !== undefined || !isConfigRecord(value)) return whole;
  const candidates = [...languages.map((language) => value[language]), ...Object.values(value)];
  for (const candidate of candidates) {
    const accepted = accepts(candidate);
    if (accepted !== undefined) return accepted;
  }
  return undefined;
}

const localizedText = (value: unknown, scope: Scope): string | undefined => localized(value, scope, textOf);

/** The list a version gives, or else the one of the site: a version replaces only what it holds. */
function listOf(source: JsonContextSource, keys: readonly string[]): ConfigRecord[] {
  for (const config of [source.version.config, source.site]) {
    for (const key of keys) {
      const list = recordsOf(config[key]);
      if (list.length > 0) return list;
    }
  }
  return [];
}

function routesOf(source: JsonContextSource, type: ContentTypeId): ConfigRecord[] {
  return listOf(source, type === "md" ? [ROUTE_LIST_KEY.md, MARKDOWN_ALIAS.routes] : [ROUTE_LIST_KEY[type]]);
}

function menusOf(source: JsonContextSource, type: ContentTypeId): ConfigRecord[] {
  return listOf(source, type === "md" ? [MENU_LIST_KEY.md, MARKDOWN_ALIAS.menus] : [MENU_LIST_KEY[type]]);
}

/** Whether a name tells its value opens a door: a key, a secret, a token, a password or a credential. */
function isSecretName(name: string): boolean {
  if (SECRET_NAMES.has(name)) return true;
  return SECRET_ENDINGS.some((ending) => {
    if (!name.endsWith(ending)) return false;
    const before = name.charAt(name.length - ending.length - 1);
    return before === "" || WORD_END.test(before);
  });
}

/** A configuration without what says who may open the documentation, or what opens it. */
function withoutSecrets<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item: unknown) => withoutSecrets(item)) as T;
  if (!isConfigRecord(value)) return value;
  const kept = Object.entries(value).filter(([key]) => !ACCESS_SETTINGS.has(key) && !isSecretName(key));
  return Object.fromEntries(kept.map(([key, held]) => [key, withoutSecrets(held)])) as T;
}

/** Whether only some readers may open a route. */
function isProtected(route: ConfigRecord): boolean {
  return isConfigRecord(route.authorization) && route.authorization.enabled !== false;
}

/** What a file says, or why it is listed without it. */
function shownText(raw: string | null, { settings }: Scope): { text?: string; textOmitted?: JsonContextOmission } {
  if (raw === null) return { textOmitted: "unreadable" };
  return raw.length > settings.maxFileCharacters ? { textOmitted: "tooLong" } : { text: raw };
}

/** A page whose file is read as it is written. */
async function readTextPage(route: ConfigRecord, scope: Scope, linksOf: (text: string) => JsonContextLink[]): Promise<PageContent> {
  const file = localizedText(route.path, scope);
  if (!file) return {};
  const raw = await scope.readText(file);
  return { file, ...shownText(raw, scope), links: raw === null ? [] : linksOf(raw) };
}

/** A page that shows something kept at an address. */
function addressPage(address: string | undefined, title: string | undefined): PageContent {
  return address ? { url: address, links: toLink(address, "link", title) } : {};
}

/** A page that plays or shows one thing: what it is, and the address a reader opens for it. */
function mediaPage(kind: string, named: string | undefined, link: { kind: JsonContextLinkKind; title: string | undefined }, { siteAddress }: Scope): PageContent {
  if (!named) return {};
  const media = describeMedia(kind, named, siteAddress);
  return { media, links: toLink(media.url ?? media.file, link.kind, link.title) };
}

/** What a configuration holds, with the files it extends joined in; null when it cannot be read in its format. */
async function readData(text: string, file: string, scope: Scope): Promise<ConfigRecord | null> {
  const own = readConfigFile(text, file);
  if (!isConfigRecord(own)) return null;
  try {
    return (await resolveConfigExtends(own, file, scope.readText)).config;
  } catch (error) {
    if (!(error instanceof ConfigModuleError)) throw error;
    // A part that cannot be joined leaves the file as it is written, which still says most of the page.
    return own;
  }
}

/** The files a configuration names beside itself, with what they say. */
async function readNamedFiles(data: ConfigRecord, file: string, keys: readonly string[], scope: Scope): Promise<JsonContextFile[]> {
  const paths = keys.flatMap((key) => {
    const named = textOf(data[key]);
    const path = named ? resolveConfigRelativePath(file, named) : undefined;
    return path ? [path] : [];
  });
  return Promise.all(paths.map(async (path) => ({ path, ...shownText(await scope.readText(path), scope) })));
}

/** The address of each file to download: one beside the configuration, or one kept elsewhere. */
function downloadLinks(data: ConfigRecord, file: string, { siteAddress }: Scope): JsonContextLink[] {
  return recordsOf(data.items).flatMap((item) => {
    const named = textOf(item.file);
    const kept = named ? resolveConfigRelativePath(file, named) : undefined;
    // A file kept beside the page is served by the site; any other one is named by its address.
    const address = kept ? (servedAddress(kept, siteAddress) ?? kept) : item.url;
    return toLink(address, "download", item.title);
  });
}

/** What a page of one file per language is read with: the keys that name files beside it, and whether it lists files to download. */
interface DocumentShape {
  namedFiles?: readonly string[];
  downloads?: boolean;
}

/** A page whose file is a configuration, or a diagram written as it is. */
async function readDocumentPage(route: ConfigRecord, scope: Scope, shape: DocumentShape = {}): Promise<PageContent> {
  const file = localizedText(route.path, scope);
  if (!file) return {};
  const raw = await scope.readText(file);
  const data = raw !== null && isConfigFilePath(file) ? await readData(raw, file, scope) : null;
  if (raw === null || data === null) return { file, ...shownText(raw, scope) };
  const files = await readNamedFiles(data, file, shape.namedFiles ?? [], scope);
  const links = [...(shape.downloads ? downloadLinks(data, file, scope) : []), ...dataLinks(data)];
  return raw.length > scope.settings.maxFileCharacters ? { file, textOmitted: "tooLong", files, links } : { file, data, files, links };
}

function readMedia(route: ConfigRecord, scope: Scope, keys: { group: string; kind: string; address: string; link: JsonContextLinkKind }, title: string | undefined): PageContent {
  const group = recordOf(route[keys.group]);
  const kind = localizedText(group[keys.kind], scope) ?? DEFAULT_MEDIA_KIND;
  return mediaPage(kind, localizedText(group[keys.address], scope), { kind: keys.link, title }, scope);
}

const ROUTE_READERS: Readonly<Record<ContentTypeId, RouteReader>> = {
  md: (route, _title, scope) => readTextPage(route, scope, markdownLinks),
  "source-viewer": (route, title, scope) => addressPage(localizedText(route.sourceViewerPath, scope), title),
  html: (route, title, scope) => (route.path === undefined ? addressPage(localizedText(route.url, scope), title) : readTextPage(route, scope, htmlLinks)),
  video: (route, title, scope) => readMedia(route, scope, { group: "video", kind: "videoType", address: "pathVideo", link: "video" }, title),
  audio: (route, title, scope) => readMedia(route, scope, { group: "audio", kind: "audioType", address: "pathAudio", link: "audio" }, title),
  pdf: (route, title, scope) => mediaPage("pdf", localizedText(recordOf(route.pdf).pathPdf, scope), { kind: "pdf", title }, scope),
  mmd: (route, _title, scope) => readDocumentPage(route, scope, { namedFiles: ["diagram"] }),
  code: (route, _title, scope) => readDocumentPage(route, scope, { namedFiles: ["file"] }),
  downloads: (route, _title, scope) => readDocumentPage(route, scope, { downloads: true }),
  home: (route, _title, scope) => readDocumentPage(route, scope),
  links: (route, _title, scope) => readDocumentPage(route, scope),
};

/** Leaves out what a page does not have, so its entry says only what it carries. */
function withoutEmpty<T extends object>(entry: T): T {
  const kept = Object.entries(entry).filter(([, value]) => value !== undefined && !(Array.isArray(value) && value.length === 0));
  return Object.fromEntries(kept) as T;
}

/** A page with only the parts the site asks for. */
function finishPage(page: JsonContextPage, { settings }: Scope): JsonContextPage {
  const { include } = settings;
  const links = include.links && page.links ? uniqueLinks(page.links) : undefined;
  if (include.text) return withoutEmpty({ ...page, links });
  const files = page.files?.map(({ path }) => ({ path }));
  return withoutEmpty({ ...page, text: undefined, textOmitted: undefined, data: undefined, files, links });
}

function isShown(entry: ConfigRecord, { settings }: Scope): entry is ShownRoute {
  return typeof entry.id === "number" && (settings.include.protectedPages || !isProtected(entry));
}

/** The settings of a route itself: what its entry does not say yet and the version does not say for every page. */
function ownSettings(route: ConfigRecord, { settings, sharedSettings }: Scope): ConfigRecord | undefined {
  if (!settings.include.configuration) return undefined;
  const own = Object.entries(route).filter(([key, value]) => !DESCRIBED_ROUTE_KEYS.has(key) && JSON.stringify(value) !== JSON.stringify(sharedSettings[key]));
  const kept = withoutSecrets(Object.fromEntries(own));
  return Object.keys(kept).length > 0 ? kept : undefined;
}

/** Where a button leads: the address it names, or the one of the page it opens, or else of the page it is on, at the heading it goes to. */
function buttonAddress(button: ConfigRecord, pageId: number, scope: Scope): string | undefined {
  const url = localizedText(button.url, scope);
  const anchor = localizedText(button.anchor, scope);
  const { route } = button;
  if (typeof route !== "number" && (url !== undefined || anchor === undefined)) return url;
  const address = scope.addressOf(typeof route === "number" ? route : pageId);
  return anchor === undefined ? address : `${address}#${encodeURIComponent(anchor)}`;
}

/** The links of the buttons the author of a page put on it. */
function buttonLinks({ id, buttons }: ShownRoute, scope: Scope): JsonContextLink[] {
  const { enabled = scope.showsButtons, items } = recordOf(buttons);
  if (enabled === false) return [];
  const shown = recordsOf(items).filter((button) => button.enabled !== false);
  return shown.flatMap((button) => toLink(buttonAddress(button, id, scope), "link", localizedText(button.label, scope)));
}

async function describeRoute(type: ContentTypeId, route: ShownRoute, scope: Scope): Promise<JsonContextPage> {
  const title = localizedText(route.title, scope);
  const content = await ROUTE_READERS[type](route, title, scope);
  const page: JsonContextPage = {
    id: route.id,
    type,
    title,
    description: localizedText(route.description, scope),
    address: scope.addressOf(route.id),
    ...content,
    links: [...content.links ?? [], ...buttonLinks(route, scope)],
    settings: ownSettings(route, scope),
  };
  return finishPage(page, scope);
}

/** A page made of the contents of other pages: the ones of the kinds the context describes. */
function describeComposition(composition: ShownRoute, scope: Scope): JsonContextPage[] {
  const shown: readonly string[] = scope.settings.contentTypes;
  const blocks = recordsOf(composition.blocks).flatMap((block): JsonContextBlock[] => {
    const { type, routeId } = block;
    return typeof type === "string" && typeof routeId === "number" && shown.includes(type) ? [{ type, pageId: routeId }] : [];
  });
  if (blocks.length === 0) return [];
  const page: JsonContextPage = {
    id: composition.id,
    type: "composed",
    title: localizedText(composition.title, scope),
    description: localizedText(composition.description, scope),
    address: scope.addressOf(composition.id),
    blocks,
  };
  return [withoutEmpty(page)];
}

async function describePages(source: JsonContextSource, scope: Scope): Promise<JsonContextPage[]> {
  const routes = scope.settings.contentTypes.flatMap((type) => routesOf(source, type).map((route) => ({ type, route })));
  const described = await Promise.all(routes.map(async ({ type, route }) => (isShown(route, scope) ? [await describeRoute(type, route, scope)] : [])));
  const composed = listOf(source, [COMPOSITIONS_KEY]).flatMap((composition) => (isShown(composition, scope) ? describeComposition(composition, scope) : []));
  const pages = [...described.flat(), ...composed];
  // By the number of the page; the contents of one page keep the order of their kinds.
  pages.sort((first, second) => first.id - second.id);
  return pages;
}

/** The addresses a route is opened by, whatever the language they are written for. */
function addressesOf(route: ConfigRecord): string[] {
  return ADDRESS_FIELDS.flatMap((keys) => {
    const held = keys.reduce<unknown>((value, key) => recordOf(value)[key], route);
    return Object.values(recordOf(held)).filter((address): address is string => typeof address === "string");
  });
}

/** The page each address of a route opens: the first route that names an address keeps it. */
function indexRoutes(source: JsonContextSource): Map<string, number> {
  const index = new Map<string, number>();
  for (const route of CONTENT_TYPE_IDS.flatMap((type) => routesOf(source, type))) {
    const { id } = route;
    if (typeof id !== "number") continue;
    for (const address of addressesOf(route)) {
      if (!index.has(address)) index.set(address, id);
    }
  }
  return index;
}

/** What an entry of a menu opens: a page of the documentation, or an address outside it. */
function targetOf(pathClick: string | undefined, index: ReadonlyMap<string, number>): Pick<JsonContextMenu, "pageId" | "url"> {
  if (!pathClick) return {};
  const page = PAGE_TARGET.exec(pathClick);
  if (page) return { pageId: Number(page[1]) };
  const address = pathClick.startsWith(ADDRESS_TARGET) ? pathClick.slice(ADDRESS_TARGET.length) : pathClick;
  const pageId = index.get(address);
  if (pageId !== undefined) return { pageId };
  return isWebAddress(address) ? { url: address } : {};
}

function describeMenu(entry: ConfigRecord, type: ContentTypeId, index: ReadonlyMap<string, number>, scope: Scope): JsonContextMenu[] {
  const own = localized(entry, scope, (candidate) => (isConfigRecord(candidate) && textOf(candidate.title) ? candidate : undefined));
  if (!own) return [];
  const submenus = recordsOf(entry.submenus).flatMap((child) => describeMenu(child, type, index, scope));
  const id = typeof entry.id === "number" ? entry.id : undefined;
  return [withoutEmpty({ id, title: String(own.title), type, ...targetOf(textOf(own.pathClick), index), submenus })];
}

/** The kinds of content in the order the menu of the site shows them. */
function menuOrder(source: JsonContextSource, types: readonly ContentTypeId[]): ContentTypeId[] {
  const hierarchy = recordOf(source.version.config[HIERARCHY_MENU_KEY] ?? source.site[HIERARCHY_MENU_KEY]);
  const placeOf = (type: ContentTypeId): number => {
    const place = hierarchy[HIERARCHY_KEY[type]];
    return typeof place === "number" ? place : Number.MAX_SAFE_INTEGER;
  };
  const ordered = [...types];
  ordered.sort((first, second) => placeOf(first) - placeOf(second));
  return ordered;
}

function describeMenus(source: JsonContextSource, scope: Scope): JsonContextMenu[] {
  const index = indexRoutes(source);
  return menuOrder(source, scope.settings.contentTypes).flatMap((type) => menusOf(source, type).flatMap((entry) => describeMenu(entry, type, index, scope)));
}

/** The languages a site shows: the ones it switches on, or else the one it opens in. */
function siteLanguages(site: ConfigRecord): string[] {
  const enabled = getEnabledLanguages(parseLanguageToggles(site.languages));
  const opening = textOf(site.defaultLanguage);
  return enabled.length > 0 || !opening ? enabled : [opening];
}

function versionIds(config: ConfigRecord): string[] {
  return recordsOf(recordOf(config.versionControl).versions).flatMap(({ id }) => (typeof id === "string" ? [id] : []));
}

/** The address the site is served at: the one its settings name, then the one it is published at, then the one it renders at. */
function addressOfSite({ site, siteAddress }: JsonContextSource, settings: JsonContextSettings): string | undefined {
  return [settings.siteAddress, siteAddress, recordOf(site.site).rendering].find(isWebAddress);
}

function describeSite(source: JsonContextSource, settings: JsonContextSettings): JsonContextSite {
  const config = source.site;
  const site = recordOf(config.site);
  return withoutEmpty({
    name: textOf(site.name),
    address: addressOfSite(source, settings),
    projectLink: textOf(site.projectLink),
    defaultLanguage: textOf(site.defaultLanguage),
    languages: siteLanguages(site),
    versions: versionIds(config),
  });
}

/** The settings the documentation is shown with: the ones of the site, and what the version says for all its pages. */
function describeConfiguration({ site, version }: JsonContextSource): JsonContextConfiguration {
  const shared = VERSION_SETTINGS.flatMap((key) => (version.config[key] === undefined ? [] : [[key, version.config[key]] as const]));
  return { site: withoutSecrets(recordOf(site.site)), version: withoutSecrets(Object.fromEntries(shared)) };
}

/** The layouts a project keeps, as its index lists them; nothing where it lists none. */
function describeLayouts(index: unknown): JsonContextLayout[] | undefined {
  const layouts = recordsOf(recordOf(index).layouts).flatMap((layout): JsonContextLayout[] => {
    const id = textOf(layout.id);
    if (!id) return [];
    const colors = isConfigRecord(layout.colors) ? layout.colors : undefined;
    return [withoutEmpty({ id, name: textOf(layout.name), mode: textOf(layout.mode), description: textOf(layout.preview), colors })];
  });
  return layouts.length > 0 ? layouts : undefined;
}

function scopeOf(source: JsonContextSource, settings: JsonContextSettings): Scope {
  const site = recordOf(source.site.site);
  const { language, version } = source;
  const fallbacks = [textOf(site.defaultLanguage), FALLBACK_LANGUAGE].filter((candidate): candidate is string => candidate !== undefined && candidate !== language);
  const siteAddress = addressOfSite(source, settings);
  const base = siteAddress ?? "";
  return {
    languages: [language, ...new Set(fallbacks)],
    settings,
    readText: source.readText,
    siteAddress,
    addressOf: (pageId) => `${base}?${new URLSearchParams({ version: version.id, menu: language, lang: language, id: String(pageId) }).toString()}`,
    sharedSettings: recordOf(version.config[ROUTE_DEFAULTS_KEY]),
    showsButtons: recordOf(site.containerButtons).enabled !== false,
  };
}

/**
 * A whole documentation in one language of one version, as one document: the
 * site and its settings, its layouts, its menus, and every page with what its
 * files say and the addresses it names. It carries only the parts `settings`
 * asks for, and nothing that says who may open the documentation.
 */
export async function buildJsonContext(source: JsonContextSource, settings: JsonContextSettings): Promise<JsonContextDocument> {
  // A version is stored with the settings every route shares written once; its pages are read with them.
  const expanded: JsonContextSource = { ...source, version: { ...source.version, config: recordOf(applyRouteDefaults(source.version.config)) } };
  const scope = scopeOf(source, settings);
  const { include } = settings;
  const layouts = include.layouts ? describeLayouts(source.layouts) : undefined;
  return {
    format: JSON_CONTEXT_FORMAT,
    formatVersion: JSON_CONTEXT_FORMAT_VERSION,
    language: source.language,
    version: source.version.id,
    ...(include.site ? { site: describeSite(source, settings) } : {}),
    ...(include.configuration ? { configuration: describeConfiguration(source) } : {}),
    ...(layouts ? { layouts } : {}),
    ...(include.menus ? { menus: describeMenus(expanded, scope) } : {}),
    ...(include.pages ? { pages: await describePages(expanded, scope) } : {}),
  };
}
