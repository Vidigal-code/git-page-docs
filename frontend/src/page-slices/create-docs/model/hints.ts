import { MENU_LIST_KEYS, type ContentTypeId } from "@gitpagedocs/tools/config-format";
import { PAGE_BLOCK_TYPES } from "@/entities/docs";
import { DEFAULT_HIERARCHY } from "@/shared/config/constants";
import { AUDIO_EMBED_TYPES, NATIVE_AUDIO_TYPES, NATIVE_VIDEO_AS_AUDIO_TYPES, NATIVE_VIDEO_TYPES } from "@/shared/lib/media-types";
import { contentHints } from "./content-hints";
import { blockName } from "./arrangement";
import { byLanguage, containerLabel, documentType, listComposedPages, listContainers, listVersions, pageTarget, projectLanguages } from "./containers";
import { PLAIN_HINTS, choicesOf, isLocalizedText, valueAt, type Choice, type FieldPath, type FormHints } from "./form";
import { layoutRange } from "./layout-guard";
import { SUBMENUS } from "./menus";
import { MENU_ORDER, type PartRef } from "./parts";
import { plainText, type JsonObject, type JsonValue, type Project } from "./project";
import { routeHints } from "./route-form";
import { siteHints } from "./site-form";
import { themeHints } from "./theme-hints";
import { pairOf } from "./themes";
import { versionHints } from "./version-settings";

/** The field of a menu item that says what it opens. */
const MENU_TARGET = "pathClick";

const VIDEO_PROVIDERS = ["youtube", "vimeo", "linkedin", "instagram", "x", "tiktok"];

/** The fields written once for each language, by the name of what holds them. */
const CHOICES_BY_HOLDER: Readonly<Record<string, readonly string[]>> = {
  videoType: [...VIDEO_PROVIDERS, ...NATIVE_VIDEO_TYPES],
  audioType: [...AUDIO_EMBED_TYPES, ...NATIVE_AUDIO_TYPES, ...NATIVE_VIDEO_AS_AUDIO_TYPES],
};

const MENU_LISTS: ReadonlySet<string> = new Set<string>([...MENU_LIST_KEYS, SUBMENUS]);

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

type PageSources = Pick<HintSources, "files" | "language" | "pageName">;

/** The containers of one type as choices, by their id. */
const containerChoices = ({ files, language }: PageSources, type: string): Choice[] =>
  listContainers(files).filter(container => container.type === type).map(container => ({ id: String(container.id), label: containerLabel(container, language) }));

/**
 * Every page of the documentation as a choice, by its id: the ones of its
 * containers, then the ones made of several. Containers with the same id are
 * read on one page, which is offered once, under the name of the first.
 */
export function pageChoices({ files, language, pageName }: PageSources): Choice[] {
  const pages = [
    ...listContainers(files).map(container => ({ id: String(container.id), label: containerLabel(container, language) })),
    ...listComposedPages(files).map(page => ({ id: String(page.id), label: pageName(page.id) })),
  ];
  const known = new Set<string>();
  return pages.filter(({ id }) => {
    const isNew = !known.has(id);
    known.add(id);
    return isNew;
  });
}

/** What the forms of pages are helped with: the pages there are are read once, when a field first asks for them. */
function pageSources(sources: HintSources) {
  const known = new Map<string, readonly Choice[]>();
  const pages = (type?: ContentTypeId): readonly Choice[] => {
    const key = type ?? "";
    const listed = known.get(key) ?? (type ? containerChoices(sources, type) : pageChoices(sources));
    known.set(key, listed);
    return listed;
  };
  return { languages: projectLanguages(sources.files), siteDefaults: sources.siteDefaults, pages };
}

/** What the form of the menus is helped with. */
function menuHints({ files, language, pageName }: HintSources): FormHints {
  const languages = projectLanguages(files);
  const containers = listContainers(files);
  const composed = listComposedPages(files);
  const text: JsonObject = { title: "", pathClick: "" };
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
  const isMenuList = (step: string | number | undefined): boolean => typeof step === "string" && MENU_LISTS.has(step);

  return {
    ...PLAIN_HINTS,
    choices: path => (path.at(-1) === MENU_TARGET ? targets(String(path.at(-2))) : null),
    template: path => (isMenuList(path.at(-1)) ? { id: 0, ...byLanguage(languages, text) } : ""),
    options: (path): JsonObject => {
      // A version that says no order for its menus has the one every site starts with, which it may change.
      if (path.length === 0) return { [MENU_ORDER]: { ...DEFAULT_HIERARCHY } };
      return typeof path.at(-1) === "number" && isMenuList(path.at(-2)) ? { [SUBMENUS]: [], ...byLanguage(languages, text) } : {};
    },
    /** The items of a menu go inside one another: each keeps the ones under it. */
    nesting: path => (isMenuList(path.at(-1)) ? SUBMENUS : null),
    // What a menu item opens is a page of the documentation, or an address written by hand.
    written: path => path.at(-1) === MENU_TARGET,
  };
}

/** Whether a field is what a container or a page is found by, which is not changed where it is edited. */
const isIdentity = (path: FieldPath): boolean => path.length === 1 && path[0] === "id";

/** What the form of a page made of containers is helped with. */
function composedHints(sources: HintSources): FormHints {
  const blockTypes: readonly string[] = PAGE_BLOCK_TYPES;
  return {
    ...PLAIN_HINTS,
    /** What a block of a page is chosen from: its type, and the containers of the type it has. */
    choices: (path, value) => {
      if (path.at(-3) !== "blocks") return null;
      const key = path.at(-1);
      if (key === "type") return choicesOf(blockTypes);
      return key === "routeId" ? containerChoices(sources, plainText(valueAt(value, [...path.slice(0, -1), "type"]))) : null;
    },
    template: (path, value): JsonValue => {
      if (path.at(-1) !== "blocks") return "";
      const first = listContainers(sources.files).find(container => blockTypes.includes(container.type));
      const blocks = valueAt(value, path);
      return { id: blockName(Array.isArray(blocks) ? blocks : []), type: first?.type ?? PAGE_BLOCK_TYPES[0], routeId: first?.id ?? 0 };
    },
    locked: isIdentity,
  };
}

/** What the form of a container is helped with. */
function containerHints(sources: HintSources, type: ContentTypeId): FormHints {
  const pages = pageSources(sources);
  const page = routeHints({ ...pages, type });
  return {
    ...PLAIN_HINTS,
    ...page,
    choices: (path, value) => {
      const holder = path.at(-2);
      return typeof holder === "string" && CHOICES_BY_HOLDER[holder] ? choicesOf(CHOICES_BY_HOLDER[holder]) : page.choices(path, value);
    },
    // A text written in some languages can be written in the others.
    options: (path, value) => (isLocalizedText(valueAt(value, path), pages.languages) ? byLanguage(pages.languages, "") : page.options(path, value)),
    locked: isIdentity,
  };
}

/** What the form of the settings of the site, or of a part of them, is helped with. */
function settingHints({ files, themes, siteDefaults }: HintSources, section: Extract<PartRef, { kind: "site" }>["section"]): FormHints {
  const languages = projectLanguages(files);
  const site = siteHints({ section, languages, siteDefaults, themes, versions: listVersions(files) });
  return {
    ...PLAIN_HINTS,
    ...site,
    options: (path, value) => (isLocalizedText(valueAt(value, path), languages) ? byLanguage(languages, "") : site.options(path, value)),
  };
}

/** What the form of the file a container shows is helped with; nothing for a type whose file is a text. */
function fileHints(sources: HintSources, type: ContentTypeId | undefined): FormHints {
  return (type && contentHints(type, pageChoices(sources))) ?? PLAIN_HINTS;
}

/** What a page breaks past its limits is moved between them, whatever part says it. */
const withinLayout = (hints: FormHints): FormHints => ({ ...hints, range: (path, value) => layoutRange(path, value) ?? hints.range(path, value) });

/** What the form of the value of a part is helped with, by the kind of the part. */
function valueHints(sources: HintSources): FormHints {
  const { files, ref } = sources;
  switch (ref.kind) {
    case "container":
      return containerHints(sources, ref.type);
    case "page":
      return composedHints(sources);
    case "menu":
      return menuHints(sources);
    case "site":
      return settingHints(sources, ref.section);
    case "file":
      return fileHints(sources, documentType(files, ref.path));
    // What a theme says is in its files.
    case "theme":
      return PLAIN_HINTS;
  }
}

/**
 * What the form of the value of a part is helped with: the choices, the new
 * items and what it may be given. A file edited on its own is helped as the
 * file of the container that shows it.
 */
export const formHints = (sources: HintSources): FormHints => withinLayout(valueHints(sources));

/** What the forms of the files of a part are helped with, by the kind of the part. */
function sheetHints(sources: HintSources): FormHints {
  const { files, ref } = sources;
  if (ref.kind === "theme") return themeHints({ isPair: pairOf(files, ref.id).length > 1 });
  if (ref.kind === "site") return versionHints(pageSources(sources));
  return fileHints(sources, ref.kind === "container" ? ref.type : undefined);
}

/** What the forms of the files of a part are helped with: the ones a container shows in each language, the templates of a theme, or the settings of the versions, beside the ones of the site. */
export const documentHints = (sources: HintSources): FormHints => withinLayout(sheetHints(sources));
