import { CONTENT_TYPE_IDS, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import {
  CONTAINER_BUTTON_ICON_POSITIONS,
  CONTAINER_BUTTON_OPENS,
  CONTAINER_BUTTON_PLACEMENTS,
  FULLSCREEN_BY_DEFAULT,
  HOME_ACTION_STYLES,
  PAGE_BLOCK_TYPES,
  type ContentTypeRouteConfig,
  type ExternalAuthProviderType,
} from "@/entities/docs";
import { DEFAULT_HIERARCHY, DEFAULT_RUN_TIMEOUT_MS } from "@/shared/config/constants";
import { AUDIO_EMBED_TYPES, NATIVE_AUDIO_TYPES, NATIVE_VIDEO_AS_AUDIO_TYPES } from "@/shared/lib/media-types";
import { byLanguage } from "./containers";
import { choicesOf, placeName, type Choice, type FormHints } from "./form";
import { isJsonObject, isOneOf, type JsonObject, type JsonValue } from "./project";

/** Every option a page may say, but the number it is found by. */
type RouteOption = Exclude<keyof ContentTypeRouteConfig, "id">;

const EVERY: readonly ContentTypeId[] = CONTENT_TYPE_IDS;
/** The types drawn as a container of a page; the viewer of a repository is the only one that is not. */
const BLOCKS: readonly ContentTypeId[] = PAGE_BLOCK_TYPES;
/** The types that show a file of the documentation. */
const FILED: readonly ContentTypeId[] = ["md", "html", "mmd", "code", "downloads", "home", "links"];
/** The types drawn with the title and the description of their route: a cover has texts of its own, and only shows the title when it has none. */
const TITLED: readonly ContentTypeId[] = EVERY.filter(type => type !== "home");
/** The ones among them whose title and description may stand in another place. */
const FRAMED: readonly ContentTypeId[] = BLOCKS.filter(type => TITLED.includes(type));
/** The types that go through every page of their own type. */
const BROWSED: readonly ContentTypeId[] = ["md", "html", "video", "audio", "pdf"];

/** The types of container that take each option of a page. */
const TAKEN_BY = {
  title: EVERY,
  titlePosition: TITLED,
  titleIsVisible: TITLED,
  titleCss: TITLED,
  titleDarkCss: TITLED,
  titleLightCss: TITLED,
  description: TITLED,
  descriptionPosition: TITLED,
  descriptionIsVisible: TITLED,
  descriptionCss: TITLED,
  descriptionDarkCss: TITLED,
  descriptionLightCss: TITLED,
  layout: FRAMED,
  path: FILED,
  url: ["html"],
  sourceViewer: ["source-viewer"],
  sourceViewerPath: ["source-viewer"],
  video: ["video"],
  pdf: ["pdf"],
  audio: ["audio", "md", "html", "video"],
  videoSlug: ["video"],
  audioSlug: ["audio"],
  editable: ["mmd", "code"],
  runner: ["code"],
  blockLink: ["html"],
  container: ["md", "html"],
  routeGuide: ["md"],
  routeGuideBrand: ["md"],
  routeGuideTags: ["md"],
  routeGuideSpecificBrand: ["md"],
  routeGuideBrandPosition: ["md"],
  routeGuideBrandAlignment: ["md"],
  routeGuideBrandContainerTop: ["md"],
  markdownMarkers: ["md"],
  actions: EVERY,
  buttons: EVERY,
  pagination: BLOCKS,
  backToTop: EVERY,
  browseAll: BROWSED,
  fullscreenEnabled: BLOCKS,
  marginTop: EVERY,
  marginBottom: EVERY,
  hierarchyPage: EVERY,
  authorization: EVERY,
} as const satisfies Readonly<Record<RouteOption, readonly ContentTypeId[]>>;

/** What each page is found and named by, and what it shows: a version says none of it for all of its pages. */
const OWN_OPTIONS: ReadonlySet<string> = new Set<RouteOption>([
  "title", "description", "path", "url", "sourceViewer", "sourceViewerPath", "video", "pdf", "audio", "videoSlug", "audioSlug", "pagination",
]);

const POSITIONS = ["left", "center", "right"];
const DISPLAYS = ["icon", "text"];
const HEADINGS = ["h1", "h2", "h3", "h4", "h5", "h6"];
/** The services that say who a reader is. */
export const AUTH_PROVIDERS = ["authjs", "clerk", "firebase", "jwt"] as const satisfies readonly ExternalAuthProviderType[];
const TRACK_TYPES = [...AUDIO_EMBED_TYPES, ...NATIVE_AUDIO_TYPES, ...NATIVE_VIDEO_AS_AUDIO_TYPES];
const [FIRST_PROVIDER] = AUDIO_EMBED_TYPES;

/** The options with a fixed set of values, by where each is in a page. */
const CHOICES: Readonly<Record<string, readonly string[]>> = {
  titlePosition: POSITIONS,
  descriptionPosition: POSITIONS,
  "layout.title.placement": ["outside", "inside"],
  "layout.title.position": ["before", "after"],
  "layout.description.placement": ["outside", "inside"],
  "layout.description.position": ["before", "after"],
  routeGuideBrandPosition: POSITIONS,
  routeGuideBrandAlignment: POSITIONS,
  "routeGuideTags.*": HEADINGS,
  "actions.alignment": POSITIONS,
  "buttons.alignment": POSITIONS,
  "buttons.placement": CONTAINER_BUTTON_PLACEMENTS,
  "buttons.items.*.open": CONTAINER_BUTTON_OPENS,
  "buttons.items.*.iconPosition": CONTAINER_BUTTON_ICON_POSITIONS,
  "buttons.items.*.style": HOME_ACTION_STYLES,
  "pagination.alignment": POSITIONS,
  "pagination.placement": CONTAINER_BUTTON_PLACEMENTS,
  "pagination.display": DISPLAYS,
  "backToTop.alignment": POSITIONS,
  "backToTop.display": DISPLAYS,
  "audio.tracks.*.type": TRACK_TYPES,
  "authorization.allowedProviders.*": AUTH_PROVIDERS,
};

export interface RouteFormSources {
  /** The type of the container; left out for what a version says for all of its pages. */
  type?: ContentTypeId;
  languages: readonly string[];
  /** The settings a site takes, with what each starts as: what a page says is over them. */
  siteDefaults: JsonObject;
  /** The pages of the documentation, or the containers of one type. */
  pages: (type?: ContentTypeId) => readonly Choice[];
}

/** What a page may say, group by group, by where each group is in it. */
type Groups = Readonly<Record<string, JsonObject>>;

const ICON_FIELD = "icon";
const ICONS_GROUP = "icons";

/** A copy of what a site starts a group of its settings with. */
function startOf(siteDefaults: JsonObject, group: string): JsonObject {
  const start = siteDefaults[group];
  return isJsonObject(start) ? structuredClone(start) : {};
}

function groupsOf({ type, languages, siteDefaults, pages }: RouteFormSources): Groups {
  const texts = (value: JsonValue = ""): JsonObject => byLanguage(languages, value);
  const firstOf = (choices: readonly Choice[]): number => Number(choices[0]?.id ?? 0);
  // The texts of a document always stand outside of its frame.
  const place: JsonObject = type === "md" ? { position: "before" } : { placement: "outside", position: "before" };
  const pdf = startOf(siteDefaults, "pdf");
  const markers = startOf(siteDefaults, "markdownMarkers");
  const actions = startOf(siteDefaults, "containerActions");
  const buttons = startOf(siteDefaults, "containerButtons");
  const backToTop = startOf(siteDefaults, "containerBackToTop");
  const paged = startOf(siteDefaults, "containerPagination");
  const isTrack = type === "audio";

  const root: Record<RouteOption, JsonValue> = {
    title: texts(),
    titlePosition: "center",
    titleIsVisible: true,
    titleCss: "",
    titleDarkCss: "",
    titleLightCss: "",
    description: texts(),
    descriptionPosition: "center",
    descriptionIsVisible: true,
    descriptionCss: "",
    descriptionDarkCss: "",
    descriptionLightCss: "",
    layout: { title: { ...place } },
    path: texts(),
    url: texts(),
    sourceViewer: true,
    sourceViewerPath: "",
    video: { videoType: texts(FIRST_PROVIDER), pathVideo: texts() },
    pdf: { pathPdf: texts() },
    // A container of audio plays its own; any other has music behind it.
    audio: isTrack ? { audioType: texts(FIRST_PROVIDER), pathAudio: texts() } : { enabled: true, tracks: [] },
    videoSlug: texts(),
    audioSlug: texts(),
    editable: false,
    runner: { url: "" },
    blockLink: true,
    container: "full",
    routeGuide: true,
    routeGuideBrand: true,
    routeGuideTags: [...HEADINGS],
    routeGuideSpecificBrand: [],
    routeGuideBrandPosition: "right",
    routeGuideBrandAlignment: "left",
    routeGuideBrandContainerTop: false,
    markdownMarkers: { enabled: true, items: [] },
    actions: { alignment: actions.alignment ?? "right" },
    buttons: { items: [] },
    pagination: { enabled: true, items: [] },
    backToTop: { enabled: true },
    browseAll: false,
    fullscreenEnabled: isOneOf(PAGE_BLOCK_TYPES, type) ? FULLSCREEN_BY_DEFAULT[type] : true,
    marginTop: "0px",
    marginBottom: "0px",
    hierarchyPage: { ...DEFAULT_HIERARCHY },
    authorization: { enabled: false, requiredRoles: [] },
  };
  const takers: Readonly<Record<string, readonly ContentTypeId[]>> = TAKEN_BY;
  const isOffered = (name: string): boolean => (type ? takers[name].includes(type) : !OWN_OPTIONS.has(name));
  const labels = Object.fromEntries(["first", "previous", "next", "last", "pages"].map(name => [name, texts()]));

  return {
    "": Object.fromEntries(Object.entries(root).filter(([name]) => isOffered(name))),
    layout: { title: { ...place }, description: { ...place } },
    "layout.title": place,
    "layout.description": place,
    video: { muted: false, captions: texts() },
    pdf: { previewEnabled: pdf.previewEnabled ?? true, downloadEnabled: pdf.downloadEnabled ?? true, openInNewTabEnabled: pdf.openInNewTabEnabled ?? true },
    audio: isTrack ? { captions: texts() } : { enabled: true, autoPlayOnLoad: false, loopEnabled: false, allowUserChoice: true, sequentialPlayback: false, tracks: [] },
    "audio.tracks.*": { title: texts(), sourceLabel: texts(), captions: texts() },
    runner: { url: "", timeoutMs: DEFAULT_RUN_TIMEOUT_MS },
    markdownMarkers: { enabled: true, style: markers.style ?? {}, items: [] },
    "markdownMarkers.style": startOf(markers, "style"),
    "markdownMarkers.items.*": { enabled: true, label: texts(), text: texts(), selector: "", occurrence: 1, style: markers.style ?? {} },
    "markdownMarkers.items.*.style": startOf(markers, "style"),
    actions,
    "actions.controls": startOf(actions, "controls"),
    "actions.icons": startOf(actions, "icons"),
    buttons: { ...buttons, items: [] },
    "buttons.items.*": {
      enabled: true, label: texts(), icon: "", iconPosition: "start", style: HOME_ACTION_STYLES[0], open: CONTAINER_BUTTON_OPENS[0], route: firstOf(pages()), anchor: "", url: "",
    },
    pagination: { ...paged, replaceDocumentNavigation: false, labels: {}, items: [] },
    "pagination.controls": startOf(paged, "controls"),
    "pagination.icons": startOf(paged, "icons"),
    "pagination.labels": labels,
    "pagination.items.*": { title: texts(), description: texts() },
    backToTop,
    authorization: { enabled: true, accessKeyId: "", requiredRoles: [], requireExternalAuth: false, allowedProviders: [] },
    hierarchyPage: { ...DEFAULT_HIERARCHY },
  };
}

/** What a new item of each list of a page starts as, by where the list is. */
function itemsOf({ type, languages, pages }: RouteFormSources): Readonly<Record<string, JsonValue>> {
  const firstOf = (choices: readonly Choice[]): number => Number(choices[0]?.id ?? 0);
  return {
    "buttons.items": { label: byLanguage(languages, ""), route: firstOf(pages()) },
    "pagination.items": { routeId: firstOf(pages(type)) },
    "audio.tracks": { url: "", type: FIRST_PROVIDER },
    "markdownMarkers.items": { id: "marker", text: byLanguage(languages, "") },
    "authorization.allowedProviders": AUTH_PROVIDERS[0],
    routeGuideTags: HEADINGS[0],
  };
}

/** What the form of a page is helped with: a part of what any form is. */
export type RouteHints = Pick<FormHints, "choices" | "options" | "template" | "icon" | "written">;

/**
 * What the form of a container is helped with, or the one of what a version
 * says for all of its pages: every option a page takes, each group with what it
 * is made of, and what each is chosen from.
 */
export function routeHints(sources: RouteFormSources): RouteHints {
  const groups = groupsOf(sources);
  const items = itemsOf(sources);
  return {
    options: path => groups[placeName(path)] ?? {},
    template: path => items[placeName(path)] ?? "",
    choices: (path) => {
      const place = placeName(path);
      if (place === "buttons.items.*.route") return sources.pages();
      if (place === "pagination.items.*.routeId") return sources.pages(sources.type);
      return CHOICES[place] ? choicesOf(CHOICES[place]) : null;
    },
    icon: path => typeof path.at(-1) === "string" && (path.at(-1) === ICON_FIELD || path.at(-2) === ICONS_GROUP),
    // A guide may be made of any element of a page, besides its headings.
    written: path => placeName(path) === "routeGuideTags.*",
  };
}
