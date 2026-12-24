import { CONTENT_TYPE_IDS } from "@gitpagedocs/tools/config-format";
import { JSON_CONTEXT_VERSIONS, JSON_CONTEXT_VIEWS, type JsonContextSettings } from "@gitpagedocs/tools/json-context/viewer";
import {
  CONTAINER_BUTTON_PLACEMENTS,
  CONTAINER_MODES,
  type AccessibilitySettings,
  type AudioTrackConfig,
  type BackToTopOptions,
  type ContainerActionsOptions,
  type ContainerBackToTopOptions,
  type ContainerButtonsDefaults,
  type ContainerModeOptions,
  type ContainerPaginationOptions,
  type DocumentNavigationOptions,
  type FocusModeOptions,
  type HeaderControlsOptions,
  type MarkdownMarkersOptions,
  type PdfOptions,
  type SiteBackgroundEffectsConfig,
  type SiteConfig,
} from "@/entities/docs";
import type siteBaseline from "@/shared/config/site-baseline.json";
import { AUDIO_EMBED_TYPES, NATIVE_AUDIO_TYPES, NATIVE_VIDEO_AS_AUDIO_TYPES } from "@/shared/lib/media-types";
import { byLanguage } from "./containers";
import { choicesOf, placeName, valueAt, type Choice, type FieldPath, type FormHints } from "./form";
import { isJsonObject, type JsonObject, type JsonValue } from "./project";
import { sectionOf, type SiteSection } from "./site-sections";
import { themeHints } from "./theme-hints";

type Started = typeof siteBaseline;
/** The options a group takes and a site starts without. */
type Unsaid<Group, Start> = Readonly<Record<Exclude<keyof Required<Group>, keyof Start>, JsonValue>>;
/** The icons are a group of their own, and the texts of the site are in the files of its languages. */
type PlainSettings = Omit<SiteConfig, `Icon${string}` | "langmenu" | "supportedLanguages" | "languages">;

/** The groups of the settings of a site, by their name. */
interface Groups {
  accessibility: AccessibilitySettings;
  backgroundEffects: SiteBackgroundEffectsConfig;
  backToTop: BackToTopOptions;
  containerActions: ContainerActionsOptions;
  containerBackToTop: ContainerBackToTopOptions;
  containerButtons: ContainerButtonsDefaults;
  containerMode: ContainerModeOptions;
  containerPagination: ContainerPaginationOptions;
  docsAccess: NonNullable<SiteConfig["docsAccess"]>;
  documentNavigation: DocumentNavigationOptions;
  focusMode: FocusModeOptions;
  headerControls: HeaderControlsOptions;
  jsonContext: JsonContextSettings;
  markdownMarkers: MarkdownMarkersOptions;
  pdf: PdfOptions;
}

const PAGE_LABELS = ["first", "previous", "next", "last", "pages"];

/** What a site takes and starts without, group by group: each with what it is when nothing is said, or with nothing written. */
function unsaidSettings(languages: readonly string[]): Readonly<Record<string, JsonObject>> {
  const texts = byLanguage(languages, "");
  const server = { url: "", model: "default", tokenStorageKey: "", tokenEndpoint: "", loginUrl: "" } satisfies Unsaid<NonNullable<SiteConfig["aiChatServer"]>, object>;
  const settings: Unsaid<PlainSettings, Started> = {
    aiChatServer: { url: "" },
    audioAllowUserChoice: true,
    audioPopoverSourceCustomLabel: texts,
    docsVersion: "",
    routeGuideBrandAlignmentDefault: "left",
  };
  const groups: { readonly [Name in keyof Groups]: Unsaid<Groups[Name], Started[Name]> } = {
    accessibility: {},
    backgroundEffects: {},
    backToTop: {},
    containerActions: {},
    containerBackToTop: {},
    containerButtons: {},
    containerMode: {},
    containerPagination: { labels: {}, replaceDocumentNavigation: false },
    docsAccess: {},
    documentNavigation: { mode: "linear" },
    focusMode: {},
    headerControls: {},
    jsonContext: {},
    markdownMarkers: {},
    pdf: {},
  };
  return {
    ...groups,
    "": settings,
    aiChatServer: server,
    audioPopoverSourceCustomLabel: texts,
    "containerPagination.labels": Object.fromEntries(PAGE_LABELS.map(name => [name, texts])),
    ...Object.fromEntries(PAGE_LABELS.map(name => [`containerPagination.labels.${name}`, texts])),
    "audioTracks.*": { title: texts, sourceLabel: texts, captions: texts } satisfies Record<Exclude<keyof AudioTrackConfig, "url" | "type">, JsonValue>,
    "languages.*": { enabled: true },
  };
}

const POSITIONS = ["left", "center", "right"];
const DISPLAYS = ["icon", "text"];
const LINK_LINES = ["none", "underline"];
const TRACK_TYPES = [...AUDIO_EMBED_TYPES, ...NATIVE_AUDIO_TYPES, ...NATIVE_VIDEO_AS_AUDIO_TYPES];

/** The settings with a fixed set of values, by where each is in the settings of a site. */
const CHOICES: Readonly<Record<string, readonly string[]>> = {
  defaultThemeMode: ["light", "dark"],
  footerDateMode: ["browser", "year", "custom"],
  routeGuideBrandPositionDefault: POSITIONS,
  routeGuideBrandAlignmentDefault: POSITIONS,
  "audioTracks.*.type": TRACK_TYPES,
  "containerActions.alignment": POSITIONS,
  "containerBackToTop.alignment": POSITIONS,
  "containerBackToTop.display": DISPLAYS,
  "containerButtons.alignment": POSITIONS,
  "containerButtons.placement": CONTAINER_BUTTON_PLACEMENTS,
  "containerMode.defaultMode": CONTAINER_MODES,
  "containerMode.allowedModes.*": CONTAINER_MODES,
  "containerMode.modern.guide.alignment": POSITIONS,
  "containerMode.modern.link.decoration": LINK_LINES,
  "containerMode.modern.link.hoverDecoration": LINK_LINES,
  "containerMode.modern.menu.itemAlignment": POSITIONS,
  "containerPagination.alignment": POSITIONS,
  "containerPagination.display": DISPLAYS,
  "containerPagination.placement": CONTAINER_BUTTON_PLACEMENTS,
  "documentNavigation.display": DISPLAYS,
  "documentNavigation.mode": ["linear", "pagination", "markdown"],
  "documentNavigation.position": POSITIONS,
  "jsonContext.contentTypes.*": CONTENT_TYPE_IDS,
  "jsonContext.versions": JSON_CONTEXT_VERSIONS,
  "jsonContext.view": JSON_CONTEXT_VIEWS,
};

/** Where a site keeps its icons, and the values every one of them shares. */
const ICONS = "icons";
const ICON_DEFAULTS = "defaults";
/** The names of the fields that say which icon is drawn. */
const ICON = "icon";
const ICON_TAG = "tag";
/** Where a site changes the background of its themes: of all of them, or of one by its id. */
const BACKGROUND = "backgroundEffects";

/** Where a setting of the background of a site is in a theme, which says the same things; null for anything else. */
function placeInTheme(path: FieldPath): FieldPath | null {
  if (path[0] !== BACKGROUND) return null;
  if (path[1] === "overrides") return [BACKGROUND, ...path.slice(2)];
  return path[1] === "themes" && path.length > 2 ? [BACKGROUND, ...path.slice(3)] : null;
}

export interface SiteFormSources {
  /** The part of the settings that is edited alone; left out for all of them. */
  section?: SiteSection;
  languages: readonly string[];
  /** The settings a site takes, with what each starts as. */
  siteDefaults: JsonObject;
  /** The themes the site can be drawn with. */
  themes: readonly Choice[];
  versions: readonly string[];
}

/** What the form of the settings of a site, or of a part of them, is helped with. */
export function siteHints({ section, languages, siteDefaults, themes, versions }: SiteFormSources): Pick<FormHints, "choices" | "options" | "template" | "icon" | "range"> {
  const unsaid = unsaidSettings(languages);
  const every: JsonObject = { ...siteDefaults, ...unsaid[""] };
  const offered = section ? sectionOf(every, section) : every;
  const sharedIcon = valueAt(siteDefaults, [ICONS, ICON_DEFAULTS]);
  const theme = themeHints();

  /** Whether a group is of the part that is edited. */
  const isTaken = ([setting]: FieldPath): boolean => typeof setting === "string" && Object.hasOwn(offered, setting);

  /** What a site starts a group of its settings with: the group may be given any of it, and what a site starts it without. The items of a list are not a group. */
  const groupAt = (path: FieldPath): JsonObject => {
    const isNamed = path.every(step => typeof step === "string");
    const started = isNamed ? valueAt(offered, path) : undefined;
    // An icon may be given anything the icons share, besides what it starts with.
    const isIcon = isNamed && path.length === 2 && path[0] === ICONS && path[1] !== ICON_DEFAULTS;
    return {
      ...(isIcon && isJsonObject(sharedIcon) ? sharedIcon : {}),
      ...(isJsonObject(started) ? started : {}),
      ...(path.length > 0 && isTaken(path) ? unsaid[placeName(path)] : {}),
    };
  };
  /** The settings chosen from what the documentation itself has: its languages, its themes and its versions. */
  const ownChoices: Readonly<Record<string, () => readonly Choice[] | null>> = {
    defaultLanguage: () => choicesOf(languages),
    defaultTheme: () => (themes.length > 0 ? themes : null),
    docsVersion: () => choicesOf(versions),
  };

  return {
    options: (path, value) => {
      const inTheme = placeInTheme(path);
      if (inTheme) return theme.options(inTheme, value);
      if (placeName(path) === `${BACKGROUND}.themes`) return Object.fromEntries(themes.map(({ id }) => [id, { enabled: true }]));
      return groupAt(path);
    },
    template: (path, value) => {
      const inTheme = placeInTheme(path);
      if (inTheme) return theme.template(inTheme, value);
      return placeName(path) === "audioTracks" ? { url: "", type: TRACK_TYPES[0] } : "";
    },
    choices: (path, value) => {
      const inTheme = placeInTheme(path);
      if (inTheme) return theme.choices(inTheme, value);
      const place = placeName(path);
      if (Object.hasOwn(ownChoices, place)) return ownChoices[place]();
      return CHOICES[place] ? choicesOf(CHOICES[place]) : null;
    },
    /** The drawing of an icon of the site, one of a group of icons, or anything called an icon. */
    icon: (path) => {
      const key = path.at(-1);
      if (typeof key !== "string") return false;
      return key === ICON || path.at(-2) === ICONS || (key === ICON_TAG && path[0] === ICONS);
    },
    range: (path, value) => {
      const inTheme = placeInTheme(path);
      return inTheme ? theme.range(inTheme, value) : null;
    },
  };
}
