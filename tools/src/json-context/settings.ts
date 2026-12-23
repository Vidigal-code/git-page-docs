import { isConfigRecord, type ConfigRecord } from "../config-format/config-part";
import { CONTENT_TYPE_IDS, type ContentTypeId } from "../config-format/content-keys";
import { isWebAddress } from "./links";
import { isJsonContextFileName } from "./location";

/** Which versions of a site get a JSON context: the newest one, or every one the site lists. */
export const JSON_CONTEXT_VERSIONS = ["latest", "all"] as const;
export type JsonContextVersions = (typeof JSON_CONTEXT_VERSIONS)[number];

/**
 * How a site shows a JSON context when an address asks for it: `file` is the
 * text of the file and nothing else, as a browser shows a JSON file; `page` is
 * a page of the site with the same text under its title, what it holds and the
 * ways to copy it and save it.
 */
export const JSON_CONTEXT_VIEWS = ["file", "page"] as const;
export type JsonContextView = (typeof JSON_CONTEXT_VIEWS)[number];

/** What a JSON context carries. */
export interface JsonContextInclude {
  /** The name of the site, its address, its languages and its versions. */
  site: boolean;
  /** The settings of the site and of the version, and the ones of each page. */
  configuration: boolean;
  /** The layouts the project keeps. */
  layouts: boolean;
  /** The menus and their submenus, in the order the site shows them. */
  menus: boolean;
  /** One entry for each page. */
  pages: boolean;
  /** What the files of a page say. */
  text: boolean;
  /** The addresses a page names: links, pictures, media and files to download. */
  links: boolean;
  /** The pages only some readers may open. Off, since the file is open to everyone who reaches the site. */
  protectedPages: boolean;
}

/** `site.jsonContext`: the file that carries a whole documentation in one language, to be handed to a model. */
export interface JsonContextSettings {
  /** The files are written, and the site shows one when its address asks for it. */
  enabled: boolean;
  /** Name of the file written in each language. */
  fileName: string;
  /** The address the site is served at, which its pages are linked from; empty takes the one the site is published or rendered at. */
  siteAddress: string;
  versions: JsonContextVersions;
  /** Spaces each level is indented with; none writes the file in one line. */
  indent: number;
  /** A file longer than this is listed without what it says. */
  maxFileCharacters: number;
  /** How the site shows the file; an address may ask for the other way. */
  view: JsonContextView;
  include: JsonContextInclude;
  /** The kinds of content whose pages and menus are described. */
  contentTypes: readonly ContentTypeId[];
}

const MAX_INDENT = 8;

export const DEFAULT_JSON_CONTEXT_SETTINGS: Readonly<JsonContextSettings> = Object.freeze({
  enabled: true,
  fileName: "contextjsondocs.json",
  siteAddress: "",
  versions: "latest",
  indent: 2,
  maxFileCharacters: 200_000,
  view: "file",
  include: Object.freeze({ site: true, configuration: true, layouts: true, menus: true, pages: true, text: true, links: true, protectedPages: false }),
  contentTypes: Object.freeze([...CONTENT_TYPE_IDS]),
});

const MAX_ADDRESS_LENGTH = 2000;

/** Whether a value is one of the known ones. */
const isOneOf = <T>(known: readonly T[], value: unknown): value is T => (known as readonly unknown[]).includes(value);
const isSwitch = (value: unknown): value is boolean => typeof value === "boolean";
const isSiteAddress = (value: unknown): value is string => value === "" || (isWebAddress(value) && value.length <= MAX_ADDRESS_LENGTH);
const isVersions = (value: unknown): value is JsonContextVersions => isOneOf(JSON_CONTEXT_VERSIONS, value);
const isIndent = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_INDENT;
const isLimit = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0;
export const isJsonContextView = (value: unknown): value is JsonContextView => isOneOf(JSON_CONTEXT_VIEWS, value);
const isContentType = (value: unknown): value is ContentTypeId => isOneOf(CONTENT_TYPE_IDS, value);

/** What is written when it can be used, or else what a site starts with. */
function valueOr<T>(written: unknown, accepts: (value: unknown) => value is T, usual: T): T {
  return accepts(written) ? written : usual;
}

function readInclude(written: unknown, usual: JsonContextInclude): JsonContextInclude {
  const own: ConfigRecord = isConfigRecord(written) ? written : {};
  return {
    site: valueOr(own.site, isSwitch, usual.site),
    configuration: valueOr(own.configuration, isSwitch, usual.configuration),
    layouts: valueOr(own.layouts, isSwitch, usual.layouts),
    menus: valueOr(own.menus, isSwitch, usual.menus),
    pages: valueOr(own.pages, isSwitch, usual.pages),
    text: valueOr(own.text, isSwitch, usual.text),
    links: valueOr(own.links, isSwitch, usual.links),
    protectedPages: valueOr(own.protectedPages, isSwitch, usual.protectedPages),
  };
}

/** Why a site is written no JSON context. */
export type JsonContextAbsence = "disabled" | "passwordProtected";

/** Whether a site asks for a password before it shows its documentation. */
function asksForPassword(site: ConfigRecord): boolean {
  const access = isConfigRecord(site.docsAccess) ? site.docsAccess : {};
  return access.enabled === true && typeof access.publicKey === "string" && access.publicKey.trim().length > 0;
}

/**
 * Why a site is written no JSON context (`site` is the `site` of its
 * configuration), or nothing when it is written one. The files are open to
 * everyone who reaches the site, so a site that asks for a password gets none
 * unless its settings include the pages only some readers may open.
 */
export function jsonContextAbsence(site: unknown): JsonContextAbsence | undefined {
  const own: ConfigRecord = isConfigRecord(site) ? site : {};
  const settings = readJsonContextSettings(own.jsonContext);
  if (!settings.enabled) return "disabled";
  return asksForPassword(own) && !settings.include.protectedPages ? "passwordProtected" : undefined;
}

/**
 * The settings of the JSON context as a site writes them under
 * `site.jsonContext`. A value that cannot be used keeps what a site starts with.
 */
export function readJsonContextSettings(written: unknown, usual: Readonly<JsonContextSettings> = DEFAULT_JSON_CONTEXT_SETTINGS): JsonContextSettings {
  const own: ConfigRecord = isConfigRecord(written) ? written : {};
  return {
    enabled: valueOr(own.enabled, isSwitch, usual.enabled),
    fileName: valueOr(own.fileName, isJsonContextFileName, usual.fileName),
    siteAddress: valueOr(own.siteAddress, isSiteAddress, usual.siteAddress),
    versions: valueOr(own.versions, isVersions, usual.versions),
    indent: valueOr(own.indent, isIndent, usual.indent),
    maxFileCharacters: valueOr(own.maxFileCharacters, isLimit, usual.maxFileCharacters),
    view: valueOr(own.view, isJsonContextView, usual.view),
    include: readInclude(own.include, usual.include),
    contentTypes: Array.isArray(own.contentTypes) ? own.contentTypes.filter(isContentType) : usual.contentTypes,
  };
}
