import { CONTENT_TYPE_IDS, MENU_LIST_KEYS, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import { JSON_CONTEXT_VERSIONS } from "@gitpagedocs/tools/json-context/viewer";
import { CONTAINER_MODES, PAGE_BLOCK_TYPES } from "@/entities/docs";
import { DEFAULT_HIERARCHY } from "@/shared/config/constants";
import { AUDIO_EMBED_TYPES, NATIVE_AUDIO_TYPES, NATIVE_VIDEO_AS_AUDIO_TYPES, NATIVE_VIDEO_TYPES } from "@/shared/lib/media-types";
import { contentHints } from "./content-hints";
import { blockName } from "./arrangement";
import { byLanguage, containerLabel, documentType, listComposedPages, listContainers, listVersions, pageTarget, projectLanguages } from "./containers";
import { PLAIN_HINTS, choicesOf, isLocalizedText, valueAt, type Choice, type FieldPath, type FormHints } from "./form";
import { SUBMENUS } from "./menus";
import { MENU_ORDER, type PartRef } from "./parts";
import { isJsonObject, type JsonObject, type JsonValue, type Project } from "./project";
import { sectionOf } from "./site-sections";

const POSITIONS = ["left", "center", "right"];
const LINK_LINES = ["none", "underline"];
/** Where a site keeps its icons, and the values every one of them shares. */
const ICONS = "icons";
const ICON_DEFAULTS = "defaults";
/** The names of the fields that say which icon is drawn. */
const ICON = "icon";
const ICON_TAG = "tag";
/** The field of a menu item that says what it opens. */
const MENU_TARGET = "pathClick";

/** The fields with a fixed set of values, by their name. */
const CHOICES_BY_KEY: Readonly<Record<string, readonly string[]>> = {
  titlePosition: POSITIONS,
  descriptionPosition: POSITIONS,
  routeGuideBrandPosition: POSITIONS,
  routeGuideBrandAlignment: POSITIONS,
  routeGuideBrandPositionDefault: POSITIONS,
  routeGuideBrandAlignmentDefault: POSITIONS,
  defaultThemeMode: ["light", "dark"],
  defaultMode: CONTAINER_MODES,
  footerDateMode: ["browser", "year", "custom"],
  placement: ["top", "bottom", "both"],
  display: ["icon", "text"],
  itemAlignment: POSITIONS,
  alignment: POSITIONS,
  decoration: LINK_LINES,
  hoverDecoration: LINK_LINES,
};

/** The fields with a fixed set of values that share their name with another field, by the group that holds them and their name. */
const CHOICES_BY_PLACE: Readonly<Record<string, readonly string[]>> = {
  "jsonContext.versions": JSON_CONTEXT_VERSIONS,
};

/** The lists whose items are chosen from a fixed set of values, by the group that holds the list and its name. */
const ITEM_CHOICES_BY_PLACE: Readonly<Record<string, readonly string[]>> = {
  "jsonContext.contentTypes": CONTENT_TYPE_IDS,
  "containerMode.allowedModes": CONTAINER_MODES,
};

/** Where a field is, as the fixed sets of values name it: what holds it, then its name. */
const placeOf = (holder: unknown, name: unknown): string => `${String(holder)}.${String(name)}`;

const VIDEO_PROVIDERS = ["youtube", "vimeo", "linkedin", "instagram", "x", "tiktok"];

/** The fields written once for each language, by the name of what holds them. */
const CHOICES_BY_HOLDER: Readonly<Record<string, readonly string[]>> = {
  videoType: [...VIDEO_PROVIDERS, ...NATIVE_VIDEO_TYPES],
  audioType: [...AUDIO_EMBED_TYPES, ...NATIVE_AUDIO_TYPES, ...NATIVE_VIDEO_AS_AUDIO_TYPES],
};

const MENU_LISTS: ReadonlySet<string> = new Set<string>([...MENU_LIST_KEYS, SUBMENUS]);

/** The options every container takes, with what each starts as. */
const COMMON_OPTIONS: JsonObject = {
  titlePosition: "center",
  titleIsVisible: true,
  titleCss: "",
  titleDarkCss: "",
  titleLightCss: "",
  descriptionPosition: "center",
  descriptionIsVisible: true,
  descriptionCss: "",
  descriptionDarkCss: "",
  descriptionLightCss: "",
  marginTop: "",
  marginBottom: "",
  fullscreenEnabled: true,
  browseAll: false,
  pagination: { enabled: true, placement: "bottom", alignment: "right", items: [] },
  backToTop: { enabled: true, alignment: "right" },
  hierarchyPage: { ...DEFAULT_HIERARCHY },
  authorization: { enabled: false, requiredRoles: [] },
};

/** The options only the containers of a type take. */
function ownOptions(type: ContentTypeId, languages: readonly string[]): JsonObject {
  if (type === "md") {
    return {
      routeGuide: true,
      routeGuideBrand: true,
      routeGuideBrandPosition: "right",
      routeGuideBrandAlignment: "left",
      routeGuideBrandContainerTop: false,
      routeGuideTags: ["h1", "h2", "h3"],
      markdownMarkers: { enabled: true, items: [] },
    };
  }
  if (type === "html") return { url: byLanguage(languages, ""), container: "full", blockLink: true };
  if (type === "video") return { videoSlug: byLanguage(languages, "") };
  if (type === "audio") return { audioSlug: byLanguage(languages, "") };
  if (type === "mmd" || type === "code") return { editable: false };
  return {};
}

export interface HintSources {
  files: Project;
  /** The part that is edited. */
  ref: PartRef;
  /** The themes the site can be drawn with. */
  themes: readonly Choice[];
  /** The settings a site takes, with what each starts as. */
  siteDefaults: JsonObject;
  /** The language of the user, for the names of what is chosen. */
  language: string;
  /** What a page made of containers is called, by its id. */
  pageName: (id: number) => string;
}

/** Every page of the documentation as a choice, by its id: each container, then each page made of several. */
function pageChoices({ files, language, pageName }: HintSources): Choice[] {
  return [
    ...listContainers(files).map(container => ({ id: String(container.id), label: containerLabel(container, language) })),
    ...listComposedPages(files).map(page => ({ id: String(page.id), label: pageName(page.id) })),
  ];
}

/** What the form of the value of a part is helped with. */
function partHints(sources: HintSources): FormHints {
  const { files, ref, themes, siteDefaults, language, pageName } = sources;
  const languages = projectLanguages(files);
  const containers = listContainers(files);
  const composed = listComposedPages(files);
  const blockTypes: readonly string[] = PAGE_BLOCK_TYPES;
  const menuItem: JsonObject = { submenus: [], ...byLanguage(languages, { title: "", pathClick: "" }) };
  const targetsByLanguage = new Map<string, Choice[]>();

  /** What a menu item of a language can open: every container, by its file or by its id, and every page made of several. */
  const targets = (targetLanguage: string): Choice[] => {
    const known = targetsByLanguage.get(targetLanguage);
    if (known) return known;
    const choices = new Map<string, string>([["", "—"]]);
    for (const container of containers) choices.set(container.targets[targetLanguage] ?? pageTarget(container.id), containerLabel(container, language));
    for (const page of composed) choices.set(pageTarget(page.id), pageName(page.id));
    const listed = [...choices].map(([id, label]) => ({ id, label }));
    targetsByLanguage.set(targetLanguage, listed);
    return listed;
  };

  /** The fields chosen from what the documentation itself has: its languages, its themes and its versions. */
  const ownChoices: Readonly<Record<string, () => readonly Choice[] | null>> = {
    defaultLanguage: () => choicesOf(languages),
    defaultTheme: () => (themes.length > 0 ? themes : null),
    docsVersion: () => choicesOf(listVersions(files)),
  };

  /** What a block of a page is chosen from: its type, and the containers of the type it has. */
  const blockChoices = (key: string, path: FieldPath, value: JsonValue): readonly Choice[] | null => {
    if (key === "type") return choicesOf(blockTypes);
    if (key !== "routeId") return null;
    const type = valueAt(value, [...path.slice(0, -1), "type"]);
    return containers.filter(container => container.type === type).map(container => ({ id: String(container.id), label: containerLabel(container, language) }));
  };

  /** What an item of a list is chosen from, when the list takes a fixed set of values. */
  const itemChoices = (path: FieldPath): readonly Choice[] | null => {
    const ofList = ITEM_CHOICES_BY_PLACE[placeOf(path.at(-3), path.at(-2))];
    return ofList ? choicesOf(ofList) : null;
  };

  const choices: FormHints["choices"] = (path, value) => {
    const key = path.at(-1);
    const holder = path.at(-2);
    if (typeof key !== "string") return itemChoices(path);
    const ofPlace = CHOICES_BY_PLACE[placeOf(holder, key)];
    if (ofPlace) return choicesOf(ofPlace);
    if (Object.hasOwn(ownChoices, key)) return ownChoices[key]();
    if (key === MENU_TARGET) return targets(typeof holder === "string" ? holder : language);
    if (typeof holder === "string" && CHOICES_BY_HOLDER[holder]) return choicesOf(CHOICES_BY_HOLDER[holder]);
    const ofBlock = path.at(-3) === "blocks" ? blockChoices(key, path, value) : null;
    if (ofBlock) return ofBlock;
    return CHOICES_BY_KEY[key] ? choicesOf(CHOICES_BY_KEY[key]) : null;
  };

  const template: FormHints["template"] = (path, value): JsonValue => {
    const key = path.at(-1);
    if (typeof key === "string" && MENU_LISTS.has(key)) return { id: 0, ...byLanguage(languages, { title: "", pathClick: "" }) };
    if (key !== "blocks") return "";
    const first = containers.find(container => blockTypes.includes(container.type));
    const blocks = valueAt(value, path);
    return { id: blockName(Array.isArray(blocks) ? blocks : []), type: first?.type ?? PAGE_BLOCK_TYPES[0], routeId: first?.id ?? 0 };
  };

  /** What the settings being edited start with: the ones of the site, or of the part of it that is edited alone. */
  const startingSettings = ref.kind === "site" && ref.section ? sectionOf(siteDefaults, ref.section) : siteDefaults;
  const sharedIcon = valueAt(siteDefaults, [ICONS, ICON_DEFAULTS]);

  /** What a site starts a group of its settings with: the group may be given any of it. The items of a list are not a group. */
  const siteGroup = (path: FieldPath): JsonObject => {
    const named = ref.kind === "site" && path.every(step => typeof step === "string");
    const group = named ? valueAt(startingSettings, path) : undefined;
    // An icon may be given anything the icons share, besides what it starts with.
    const isIcon = named && path.length === 2 && path[0] === ICONS && path[1] !== ICON_DEFAULTS;
    if (isIcon) return { ...(isJsonObject(sharedIcon) ? sharedIcon : {}), ...(isJsonObject(group) ? group : {}) };
    return isJsonObject(group) ? group : {};
  };

  const options: FormHints["options"] = (path, value) => {
    if (path.length === 0) {
      if (ref.kind === "container") return { ...COMMON_OPTIONS, ...ownOptions(ref.type, languages) };
      // A version that says no order for its menus has the one every site starts with, which it may change.
      if (ref.kind === "menu") return { [MENU_ORDER]: { ...DEFAULT_HIERARCHY } };
      return siteGroup(path);
    }
    const list = path.at(-2);
    if (typeof path.at(-1) === "number" && typeof list === "string" && MENU_LISTS.has(list)) return menuItem;
    // A text written in some languages can be written in the others.
    return isLocalizedText(valueAt(value, path), languages) ? byLanguage(languages, "") : siteGroup(path);
  };

  // What a container or a page is found by is not changed where it is edited.
  const isIdentified = ref.kind === "container" || ref.kind === "page";
  const locked: FormHints["locked"] = path => isIdentified && path.length === 1 && path[0] === "id";

  /** The items of a menu go inside one another: each keeps the ones under it. */
  const nesting: FormHints["nesting"] = (path) => {
    const key = path.at(-1);
    return ref.kind === "menu" && typeof key === "string" && MENU_LISTS.has(key) ? SUBMENUS : null;
  };

  /** A field that names an icon: the drawing of an icon of the site, one of a group of icons, or anything called an icon. */
  const icon: FormHints["icon"] = (path) => {
    const key = path.at(-1);
    if (typeof key !== "string") return false;
    return key === ICON || path.at(-2) === ICONS || (key === ICON_TAG && path.includes(ICONS));
  };

  // What a menu item opens is a page of the documentation, or an address written by hand.
  const written: FormHints["written"] = path => path.at(-1) === MENU_TARGET;

  return { choices, template, options, locked, nesting, icon, written };
}

/** What the form of the file a container shows is helped with; nothing for a type whose file is a text. */
function fileHints(sources: HintSources, type: ContentTypeId | undefined): FormHints {
  return (type && contentHints(type, pageChoices(sources))) ?? PLAIN_HINTS;
}

/**
 * What the form of the value of a part is helped with: the choices, the new
 * items and what it may be given. A file edited on its own is helped as the
 * file of the container that shows it.
 */
export function formHints(sources: HintSources): FormHints {
  const { files, ref } = sources;
  return ref.kind === "file" ? fileHints(sources, documentType(files, ref.path)) : partHints(sources);
}

/** What the forms of the files of a part are helped with: the ones a container shows in each language. */
export function documentHints(sources: HintSources): FormHints {
  return fileHints(sources, sources.ref.kind === "container" ? sources.ref.type : undefined);
}
