import type { ContentTypeId } from "@gitpagedocs/tools/config-format";
import {
  CONTAINER_ACTIONS,
  CONTAINER_BUTTON_ICON_POSITIONS,
  CONTAINER_BUTTON_PLACEMENTS,
  DEFAULT_CARD_PAGE_SIZE,
  DEFAULT_HOME_LAYOUT,
  FULLSCREEN_BY_DEFAULT,
  HOME_ACTION_STYLES,
  HOME_MEDIA_POSITIONS,
  PAGE_BLOCK_TYPES,
  modernLayout,
  resolveCardColumns,
  resolveRouteGuideAlignment,
  type ContainerAction,
  type ContainerMode,
  type RouteGuideAlignment,
} from "@/entities/docs";
import { projectLanguages, type ContainerRef } from "../containers";
import { valueAt, withSettingAt, type FieldPath } from "../form";
import { containerPart, documentValue, readPart, writePart } from "../parts";
import { StudioError, asObject, format, isJsonObject, isOneOf, plainText, siteOf, type JsonObject, type JsonValue, type Project } from "../project";
import { writtenSiteDefaults } from "../site-sections";
import { optionsReader, toldOptions, withEveryOption, withOwnOption, type ContainerOptions, type DrawnContainer, type ShownContainer } from "./container-options";
import { saidIn, withSaidIn } from "./said-in-languages";

/** What a page draws that is changed where it is, by the name the page gives it in `data-part`. */
export const PAGE_PARTS = [
  "brand", "title", "description", "breadcrumb", "guide", "actions", "container", "buttons", "pagination", "containerBackToTop", "documentNavigation", "backToTop", "footer",
] as const;
export type PagePart = (typeof PAGE_PARTS)[number];

/** Something a page draws, and the container it is of. */
export interface PagePartRef extends DrawnContainer {
  part: PagePart;
  /** Which one it is of the several a container has: the name of an action, or the place of a button in its list. */
  name?: string;
}

/** What is set of a part, by the name its text is kept under. */
export const SETTING_IDS = [
  "visible", "text", "address", "position", "align", "textAlign", "headings", "entries", "display", "mode", "placement", "showCount", "icon", "doneIcon",
  "firstIcon", "previousIcon", "nextIcon", "lastIcon", "iconSize", "iconSide", "style", "screens", "linkName", "dateMode", "dateText", "projectLink",
  "coverAlign", "mediaSide", "fullHeight", "columns", "pageSize", "height", "muted", "editable", "preview", "download", "newTab",
] as const;
export type SettingId = (typeof SETTING_IDS)[number];

/** For which pages something is set: the one being read, or every one of the site. */
export type SettingReach = "page" | "site";

/** How a setting is changed. */
export type SettingKind = "switch" | "align" | "choice" | "icon" | "size" | "number" | "text" | "address" | "headings" | "entries";

/**
 * Where a setting is kept: in the route of the container, in the settings of
 * the site or in the files the container shows. One kept in two places is what
 * the route says, or else the site.
 */
interface SettingPlaces {
  route?: FieldPath;
  site?: FieldPath;
  document?: FieldPath;
}

interface Setting extends SettingPlaces {
  id: SettingId;
  kind: SettingKind;
  /** What it is chosen from. */
  choices?: readonly string[];
  /** What it is while nothing says it. */
  start?: JsonValue | ((sources: Sources) => JsonValue);
  /** Whether the page may be left to draw it its own way, which it does while nothing says it. */
  isAutomatic?: boolean;
  /** Whether it is written once for each language. */
  isLocalized?: boolean;
  /** Whether it can be the same for every page although the site has no option for it: their version says it then. */
  isForEvery?: boolean;
  /** Another switch of the route, which has to be on for this one to be, and what it is while nobody says it. */
  alsoOn?: { path: FieldPath; start: boolean };
  /** Whether something else the page draws leaves nothing for this one to change. */
  isIdle?: (sources: Sources) => boolean;
  /** A choice that is what it says only with a switch on; with it off, the page draws another one. Any other choice is what it says with the switch off. */
  needs?: { choice: string; on: SettingPlaces; otherwise: string };
  /** What some of the values are called where the setting is kept, by the name they are offered with. */
  keptAs?: Readonly<Record<string, string>>;
}

/** A setting of a part as the documentation has it now. */
export interface PageSetting extends Pick<Setting, "id" | "kind" | "choices" | "isAutomatic"> {
  value: JsonValue | undefined;
  /** For which pages it says what it says. */
  reach: SettingReach;
  /** For which it can be set. */
  reaches: readonly SettingReach[];
}

export interface PageSettingChange {
  id: SettingId;
  /** Null leaves the page to draw it its own way, where it may be. */
  value: JsonValue;
  /** The one being read: what each language says its own way is changed in it. */
  language: string;
  /** The page being read alone, unless the setting is one every page shares. */
  reach?: SettingReach;
}

/** The icon a site keeps under a name. */
const siteIcon = (name: string): FieldPath => ["icons", name, "tag"];
/** An option of a container, which its route names in one group and the site in another. */
const inGroups = (route: string, site: string) => (...path: string[]): SettingPlaces => ({ route: [route, ...path], site: [site, ...path] });
const ofActions = inGroups("actions", "containerActions");
const ofPagination = inGroups("pagination", "containerPagination");
const ofBackToTop = inGroups("backToTop", "containerBackToTop");
const ofButtons = inGroups("buttons", "containerButtons");

/** What a part of a page is read from. */
interface Sources {
  options: ContainerOptions;
  site: JsonObject;
  document: JsonObject | undefined;
  /** The style the containers are drawn with. */
  style: ContainerMode;
}

const SIDES = ["left", "center", "right"] as const;
const GUIDE_POSITION: SettingPlaces = { route: ["routeGuideBrandPosition"], site: ["routeGuideBrandPositionDefault"] };

/** Where the style of the containers places the entries of a guide, for a style that does. */
function alignmentOfStyle({ site, style }: Sources): RouteGuideAlignment | undefined {
  return style === "modern" ? modernLayout(asObject(valueAt(site, ["containerMode", "modern"]))).guideAlignment : undefined;
}

/** Where the entries of a guide stand while nothing says it: where the style of the containers places them. */
function guideAlignment(sources: Sources): RouteGuideAlignment {
  const { own, shared } = readPlaces(GUIDE_POSITION, sources);
  const position = [own, shared].find(value => isOneOf(SIDES, value)) ?? "center";
  return resolveRouteGuideAlignment({ position, style: alignmentOfStyle(sources) }).wide;
}

/** Whether the pages of a container are listed at its end: what is beside them there stands as they do. */
function endsWithPages(sources: Sources): boolean {
  const pages = valueAt(sources.options.told, ["pagination", "items"]);
  const isListed = Array.isArray(pages) && pages.length > 0 && saidNow(ofPagination("enabled"), sources) !== false;
  return isListed && saidNow(ofPagination("placement"), sources) !== "top";
}

/** An address is what a container shows only while it has no file. */
const hasFile = ({ options }: Sources): boolean => valueAt(options.told, ["path"]) !== undefined;

const DISPLAYS = ["icon", "text"];
const PLACEMENTS = ["top", "bottom", "both"];

const headerText = (name: "title" | "description"): Setting[] => [
  { id: "text", kind: "text", route: [name], isLocalized: true },
  { id: "align", kind: "align", route: [`${name}Position`], start: "center", isForEvery: true },
  { id: "visible", kind: "switch", route: [`${name}IsVisible`], start: false, isForEvery: true },
];

function actionSettings(name: ContainerAction, container: ContainerRef | undefined): Setting[] {
  const startsFullscreen = isOneOf(PAGE_BLOCK_TYPES, container?.type) && FULLSCREEN_BY_DEFAULT[container.type];
  return [
    { id: "icon", kind: "icon", ...ofActions("icons", name) },
    ...(name === "copy" ? [{ id: "doneIcon", kind: "icon", ...ofActions("icons", "copied") } satisfies Setting] : []),
    { id: "align", kind: "align", ...ofActions("alignment") },
    { id: "iconSize", kind: "size", ...ofActions("iconSize") },
    // The route keeps a switch of its own for the full screen, older than the bar it is in.
    { id: "visible", kind: "switch", ...ofActions("controls", name), ...(name === "fullscreen" && { alsoOn: { path: ["fullscreenEnabled"], start: startsFullscreen } }) },
  ];
}

function buttonSettings(position: number): Setting[] {
  const own = (field: string): FieldPath => ["buttons", "items", position, field];
  return [
    { id: "text", kind: "text", route: own("label"), isLocalized: true },
    { id: "icon", kind: "icon", route: own("icon") },
    { id: "iconSide", kind: "choice", choices: CONTAINER_BUTTON_ICON_POSITIONS, route: own("iconPosition"), start: "start" },
    { id: "style", kind: "choice", choices: HOME_ACTION_STYLES, route: own("style"), start: "primary" },
    { id: "align", kind: "align", ...ofButtons("alignment") },
    { id: "placement", kind: "choice", choices: CONTAINER_BUTTON_PLACEMENTS, ...ofButtons("placement") },
  ];
}

const NO_SETTINGS: readonly Setting[] = [];

/** What is set of a list of cards. While nothing says it, a page has as many beside each other as their number asks for. */
const CARD_SETTINGS: readonly Setting[] = [
  { id: "columns", kind: "number", document: ["columns"], start: ({ document }) => resolveCardColumns(Array.isArray(document?.items) ? document.items.length : 0) },
  { id: "pageSize", kind: "number", document: ["pageSize"], start: DEFAULT_CARD_PAGE_SIZE },
];

/** What is set of a container besides what stands around what it shows: where what it shows is, and how it shows it. */
const CONTAINER_SETTINGS: Readonly<Record<ContentTypeId, readonly Setting[]>> = {
  md: NO_SETTINGS,
  "source-viewer": [{ id: "address", kind: "address", route: ["sourceViewerPath"], isLocalized: true }],
  // The page of a file is written in its editor; an address is of a page that is elsewhere.
  html: [{ id: "address", kind: "address", route: ["url"], isLocalized: true, isIdle: hasFile }, { id: "height", kind: "number", route: ["container"], isAutomatic: true }],
  video: [{ id: "address", kind: "address", route: ["video", "pathVideo"], isLocalized: true }, { id: "muted", kind: "switch", route: ["video", "muted"], start: false }],
  audio: [{ id: "address", kind: "address", route: ["audio", "pathAudio"], isLocalized: true }],
  pdf: [
    { id: "address", kind: "address", route: ["pdf", "pathPdf"], isLocalized: true },
    { id: "preview", kind: "switch", route: ["pdf", "previewEnabled"], site: ["pdf", "previewEnabled"], start: true },
    { id: "download", kind: "switch", route: ["pdf", "downloadEnabled"], site: ["pdf", "downloadEnabled"], start: true },
    { id: "newTab", kind: "switch", route: ["pdf", "openInNewTabEnabled"], site: ["pdf", "openInNewTabEnabled"], start: true },
  ],
  mmd: [{ id: "editable", kind: "switch", route: ["editable"], start: false }],
  code: [{ id: "editable", kind: "switch", route: ["editable"], start: false }],
  downloads: CARD_SETTINGS,
  links: CARD_SETTINGS,
  home: [
    // A cover that names no side is aligned by what it shows.
    { id: "coverAlign", kind: "align", document: ["align"], start: DEFAULT_HOME_LAYOUT.align, keptAs: { left: "start", right: "end" } },
    { id: "mediaSide", kind: "choice", choices: HOME_MEDIA_POSITIONS, document: ["mediaPosition"], start: DEFAULT_HOME_LAYOUT.mediaPosition },
    { id: "fullHeight", kind: "switch", document: ["fullHeight"], start: DEFAULT_HOME_LAYOUT.fullHeight },
  ],
};

/** What is set of the parts every container has alike, and of what the page draws once. */
const PART_SETTINGS: Readonly<Record<Exclude<PagePart, "actions" | "buttons" | "container">, readonly Setting[]>> = {
  title: headerText("title"),
  description: headerText("description"),
  guide: [
    {
      id: "position", kind: "align", ...GUIDE_POSITION,
      needs: { choice: "center", on: { route: ["routeGuideBrandContainerTop"], site: ["routeGuideBrandContainerTopDefault"] }, otherwise: "right" },
    },
    { id: "textAlign", kind: "align", route: ["routeGuideBrandAlignment"], site: ["routeGuideBrandAlignmentDefault"], start: guideAlignment },
    { id: "headings", kind: "headings", route: ["routeGuideTags"], isForEvery: true },
    { id: "entries", kind: "entries", route: ["routeGuideSpecificBrand"] },
    { id: "visible", kind: "switch", route: ["routeGuideBrand"], start: false, isForEvery: true },
  ],
  breadcrumb: [
    { id: "icon", kind: "icon", site: siteIcon("routeGuide") },
    { id: "visible", kind: "switch", route: ["routeGuide"], site: ["routeGuide"] },
  ],
  pagination: [
    { id: "align", kind: "align", ...ofPagination("alignment") },
    { id: "placement", kind: "choice", choices: PLACEMENTS, ...ofPagination("placement") },
    { id: "display", kind: "choice", choices: DISPLAYS, ...ofPagination("display") },
    { id: "firstIcon", kind: "icon", ...ofPagination("icons", "first") },
    { id: "previousIcon", kind: "icon", ...ofPagination("icons", "previous") },
    { id: "nextIcon", kind: "icon", ...ofPagination("icons", "next") },
    { id: "lastIcon", kind: "icon", ...ofPagination("icons", "last") },
    { id: "iconSize", kind: "size", ...ofPagination("iconSize") },
    { id: "showCount", kind: "switch", ...ofPagination("showCount") },
    { id: "visible", kind: "switch", ...ofPagination("enabled") },
  ],
  containerBackToTop: [
    { id: "icon", kind: "icon", ...ofBackToTop("icon") },
    { id: "align", kind: "align", ...ofBackToTop("alignment"), isIdle: endsWithPages },
    { id: "display", kind: "choice", choices: DISPLAYS, ...ofBackToTop("display") },
    { id: "iconSize", kind: "size", ...ofBackToTop("iconSize") },
    { id: "screens", kind: "number", ...ofBackToTop("minPageHeightViewports") },
    { id: "visible", kind: "switch", ...ofBackToTop("enabled") },
  ],
  documentNavigation: [
    { id: "previousIcon", kind: "icon", site: siteIcon("documentPrevious") },
    { id: "nextIcon", kind: "icon", site: siteIcon("documentNext") },
    { id: "align", kind: "align", site: ["documentNavigation", "position"] },
    { id: "display", kind: "choice", choices: DISPLAYS, site: ["documentNavigation", "display"] },
    { id: "mode", kind: "choice", choices: ["linear", "pagination", "markdown"], site: ["documentNavigation", "mode"], start: "linear" },
    { id: "visible", kind: "switch", site: ["documentNavigation", "enabled"] },
  ],
  backToTop: [
    { id: "screens", kind: "number", site: ["backToTop", "minPageHeightViewports"] },
    { id: "visible", kind: "switch", site: ["backToTop", "enabled"] },
  ],
  footer: [
    { id: "linkName", kind: "text", site: ["footerLinkName"] },
    { id: "address", kind: "address", site: ["footerLinkUrl"] },
    { id: "dateMode", kind: "choice", choices: ["browser", "year", "custom"], site: ["footerDateMode"] },
    { id: "dateText", kind: "text", site: ["footerDateCustom"] },
    { id: "visible", kind: "switch", site: ["footerEnabled"] },
  ],
  brand: [
    { id: "text", kind: "text", site: ["headerName"] },
    { id: "icon", kind: "icon", site: siteIcon("imageMenuHeader") },
    { id: "projectLink", kind: "address", site: ["projectLink"] },
  ],
};

/** The buttons of a container are shown or left out as a whole; one of them is changed by its place. */
const BUTTONS_VISIBLE: readonly Setting[] = [{ id: "visible", kind: "switch", ...ofButtons("enabled") }];

function settingsOf({ part, name, container }: PagePartRef): readonly Setting[] {
  if (part === "actions") return isOneOf(CONTAINER_ACTIONS, name) ? actionSettings(name, container) : NO_SETTINGS;
  if (part === "buttons") return name === undefined ? BUTTONS_VISIBLE : buttonSettings(Number(name));
  if (part === "container") return container ? CONTAINER_SETTINGS[container.type] : NO_SETTINGS;
  return PART_SETTINGS[part];
}

let startingSite: JsonObject | undefined;
/** The settings every site starts with, read once. */
const siteStart = (): JsonObject => (startingSite ??= writtenSiteDefaults());

/** The file a container shows in a language, for the settings that are kept there. */
function documentOf(files: Project, { container }: DrawnContainer, language: string): JsonObject | undefined {
  const document = container && readPart(files, containerPart(container)).documents.find(each => each.language === language);
  return document && asObject(documentValue(document));
}

function reachesOf({ route, document, site, isForEvery }: Setting): SettingReach[] {
  return [...(route || document ? ["page" as const] : []), ...(site || isForEvery ? ["site" as const] : [])];
}

/** What the places a setting is kept in say: the containers and their files, and the site for all of them. */
function readPlaces({ route: inRoute, site: inSite, document: inDocument }: SettingPlaces, { options, site, document }: Sources): { own: JsonValue | undefined; shared: JsonValue | undefined } {
  return {
    own: (inRoute && valueAt(options.told, inRoute)) ?? (inDocument && valueAt(document, inDocument)),
    shared: inSite && (valueAt(site, inSite) ?? valueAt(siteStart(), inSite)),
  };
}

/** Whether another switch of the route turns a setting off, whatever the setting itself says. */
const isTurnedOff = ({ alsoOn }: Setting, told: JsonObject): boolean => alsoOn !== undefined && (valueAt(told, alsoOn.path) ?? alsoOn.start) === false;

/** What a value is offered as, for one that is kept under another name. */
const offeredAs = ({ keptAs = {} }: Setting, value: JsonValue | undefined): JsonValue | undefined =>
  Object.keys(keptAs).find(name => keptAs[name] === value) ?? value;

/** What a setting is now, and for which pages it is said. */
function readSetting(setting: Setting, sources: Sources): { value: JsonValue | undefined; reach: SettingReach } {
  const { alsoOn, needs, start } = setting;
  const { options } = sources;
  const { own, shared } = readPlaces(setting, sources);
  const said = own ?? shared ?? (typeof start === "function" ? start(sources) : start);
  const isOff = isTurnedOff(setting, options.told);
  const value = needs && needs.choice === said && !isOn(needs.on, sources) ? needs.otherwise : said;
  const saidAt = isOff ? alsoOn?.path : setting.route;
  const isOfPage = (own !== undefined || isOff) && !(saidAt && options.isOfEvery(saidAt));
  return { value: isOff ? false : offeredAs(setting, value), reach: isOfPage || !reachesOf(setting).includes("site") ? "page" : "site" };
}

/** What the places a setting is kept in come to say. */
function saidNow(places: SettingPlaces, sources: Sources): JsonValue | undefined {
  const { own, shared } = readPlaces(places, sources);
  return own ?? shared;
}

const isOn = (places: SettingPlaces, sources: Sources): boolean => saidNow(places, sources) === true;

/**
 * Reads what is set of the things a page draws with a style of its
 * containers, each in the order it is offered. The documentation is read once
 * for all of them.
 */
export function pageSettingsReader(files: Project, language: string, style: ContainerMode = "classic"): (ref: PagePartRef) => PageSetting[] {
  const optionsOf = optionsReader(files);
  const site = siteOf(files);
  return (ref) => {
    const settings = settingsOf(ref);
    const document = settings.some(setting => setting.document) ? documentOf(files, ref, language) : undefined;
    const sources: Sources = { options: optionsOf(ref), site, document, style };
    return settings.filter(({ isIdle }) => !isIdle?.(sources)).map((setting) => {
      const { value, reach } = readSetting(setting, sources);
      const { id, kind, choices, isAutomatic } = setting;
      return { id, kind, choices, isAutomatic, value: setting.isLocalized ? saidIn(value, language) : value, reach, reaches: reachesOf(setting) };
    });
  };
}

/** A setting of a part on its way to another value. */
interface SettingChange extends Required<Omit<PageSettingChange, "id">> {
  ref: PagePartRef;
  setting: Setting;
}

/** The documentation with one thing of a page set to something else, for that page or for every page of the site. */
export function withPageSetting(files: Project, ref: PagePartRef, { id, value, language, reach = "page" }: PageSettingChange): Project {
  const setting = settingsOf(ref).find(candidate => candidate.id === id);
  if (!setting) throw new StudioError("unknownPart", id);
  const change: SettingChange = { ref, setting, language, reach, value: setting.keptAs?.[plainText(value)] ?? value };
  return withNeededSwitch(withSetting(files, change), change);
}

/** The documentation with the switch a choice needs on for that choice, and off for any other. */
function withNeededSwitch(files: Project, { value, setting: { id, needs }, ...change }: SettingChange): Project {
  if (!needs) return files;
  const { on, choice } = needs;
  const isNeeded = choice === value;
  const isSaid = isOn(on, { options: optionsReader(files)(change.ref), site: siteOf(files), document: undefined, style: "classic" });
  const isSaidByOthers = change.reach === "site" && on.route !== undefined && withEveryOption(files, on.route) !== files;
  return isSaid === isNeeded && !isSaidByOthers ? files : withSetting(files, { ...change, setting: { id, kind: "switch", ...on }, value: isNeeded });
}

function withSetting(files: Project, change: SettingChange): Project {
  const { setting, reach, value } = change;
  const [first, ...others] = reachesOf(setting);
  if ((others.includes(reach) ? reach : first) === "site") return isOfEveryPage(files, change) ? files : withSettingForEvery(files, setting, value);
  return setting.document ? withDocumentSetting(files, change.ref, { path: setting.document, value }) : withSettingForPage(files, change);
}

/** Whether every page has a setting at a value already: this one has it, and none says its own. */
function isOfEveryPage(files: Project, { ref, setting: { id, route, alsoOn }, language, value }: SettingChange): boolean {
  const isUnsaid = [route, alsoOn?.path].every(path => !path || withEveryOption(files, path) === files);
  return isUnsaid && pageSettingsReader(files, language)(ref).some(setting => setting.id === id && setting.value === value);
}

/** The documentation with a setting the same for every page, also for the ones that said their own. */
function withSettingForEvery(files: Project, { route, site, alsoOn }: Setting, value: JsonValue): Project {
  const told = site ? withSiteOption(files, site, value) : files;
  // What the site says is followed by a page that says nothing of its own.
  const ofPages = site ? undefined : value;
  const followed = route ? withEveryOption(told, route, ofPages) : told;
  return alsoOn && value === true ? withEveryOption(followed, alsoOn.path, true) : followed;
}

function withSiteOption(files: Project, path: FieldPath, value: JsonValue): Project {
  return writePart(files, { kind: "site" }, { value: withSettingAt(siteOf(files), path, value), documents: [] });
}

/** The documentation with a setting in the file a container shows, in every language it has one for. */
function withDocumentSetting(files: Project, { container }: PagePartRef, { path, value }: { path: FieldPath; value: JsonValue }): Project {
  if (!container) throw new StudioError("unknownPart", path.join("."));
  const ref = containerPart(container);
  const part = readPart(files, ref);
  const documents = part.documents.map((document) => {
    const said = documentValue(document);
    return isJsonObject(said) ? { ...document, text: format(withSettingAt(said, path, value)) } : document;
  });
  return writePart(files, ref, { ...part, documents });
}

function withSettingForPage(files: Project, { ref, setting, language, value }: SettingChange): Project {
  const { route: path = [], isLocalized, isAutomatic = false, kind, alsoOn } = setting;
  const told = toldOptions(files, ref);
  // An address that is the same in several languages goes to another in all of these at once.
  const next = isLocalized ? withSaidIn(valueAt(told, path), { language, value, languages: projectLanguages(files), isTogether: kind === "address" }) : value;
  const written = withOwnOption(files, ref, { path, value: next, isUsual: isAutomatic && value === null });
  return alsoOn && value === true && isTurnedOff(setting, told) ? withOwnOption(written, ref, { path: alsoOn.path, value: true }) : written;
}

/** The types whose page has nothing around what they show but what the cover itself says. */
const hasHeaderText = (type: ContentTypeId): boolean => type !== "home";
/** The types whose container shows a text of its own, which is copied and downloaded as it is written. */
const SOURCE_TYPES: ReadonlySet<ContentTypeId> = new Set(["md", "mmd", "code"]);
const SOURCE_ACTIONS: ReadonlySet<ContainerAction> = new Set(["copy", "download"]);

/** The actions a container of a type offers. */
function actionsOf(type: ContentTypeId): readonly ContainerAction[] {
  return CONTAINER_ACTIONS.filter(action => (SOURCE_ACTIONS.has(action) ? SOURCE_TYPES.has(type) : action !== "fullscreen" || type !== "source-viewer"));
}

/** Everything a page shows around a container or leaves out, each turned on and off by its own setting. */
export function visibleParts({ container, owner, block }: ShownContainer): PagePartRef[] {
  const { type } = container;
  const own = (part: PagePart, name?: string): PagePartRef => ({ part, ...(name !== undefined && { name }), container, ...(owner && { owner }) });
  return [
    ...(hasHeaderText(type) ? [own("title"), own("description")] : []),
    ...(type === "md" ? [own("breadcrumb"), own("guide")] : []),
    ...actionsOf(type).map(action => own("actions", action)),
    own("buttons"),
    // What goes through the pages of a container, and back to its top, is of the container that shows them. Only what shares a page has pages.
    ...(isOneOf(PAGE_BLOCK_TYPES, type) ? [{ part: "pagination" as const, container: owner ?? container }] : []),
    { part: "containerBackToTop", container: owner ?? container, ...(block && { block }) },
    { part: "documentNavigation" },
    { part: "backToTop" },
    { part: "footer" },
  ];
}
