import type { ContentTypeId } from "@gitpagedocs/tools/config-format";
import {
  CARD_BUTTON_WIDTHS,
  DEFAULT_CARD_BUTTON,
  DEFAULT_CARD_PAGE_SIZE,
  DEFAULT_HOME_LAYOUT,
  DEFAULT_HOME_MOTION,
  DEFAULT_HOME_NAVIGATION,
  DEFAULT_HOME_SIDE_MARGIN,
  DEFAULT_LINK_TARGET,
  HOME_ACTION_STYLES,
  HOME_ALIGNMENTS,
  HOME_LINK_OPENS,
  HOME_MEDIA_POSITIONS,
  HOME_MEDIA_PROVIDERS,
  HOME_MOTION_EASINGS,
  HOME_MOTION_EFFECTS,
  HOME_NAVIGATION_ALIGNMENTS,
  HOME_NAVIGATION_DISPLAYS,
  HOME_NAVIGATION_PLACEMENTS,
  HOME_SECTION_TYPES,
  LINK_TARGETS,
  resolveCardColumns,
} from "@/entities/docs";
import { choicesOf, type Choice, type FieldPath, type FormHints } from "./form";
import type { JsonObject } from "./project";

/** One kind of entry of a file: what a new one cannot do without, and what it may be given besides. */
interface Shape {
  start: JsonObject;
  options: JsonObject;
}

/** What a file a container shows is made of, when it is written as JSON. */
interface Format {
  /** The file itself. */
  file: Shape;
  /** What an item of a list is, by the name of the list. */
  items: Readonly<Record<string, Shape>>;
  /** What an object is, by the key that holds it. */
  objects: Readonly<Record<string, Shape>>;
  /** The fields with a fixed set of values, by their name. */
  choices: Readonly<Record<string, readonly string[]>>;
}

/** The CSS an entry may be drawn with: in both modes, or in one of them. */
const STYLES: JsonObject = { css: "", darkCss: "", lightCss: "" };

const BUTTON: Shape = { start: {}, options: { label: "", icon: "", iconVisible: DEFAULT_CARD_BUTTON.iconVisible, width: DEFAULT_CARD_BUTTON.width, ...STYLES } };

/** A list of cards: the files to download, or the links. Each card names its file or its address in `item`. */
function cardListFormat(item: Shape, options: JsonObject = {}): Format {
  const list: JsonObject = { title: "", description: "", columns: resolveCardColumns(DEFAULT_CARD_PAGE_SIZE), pageSize: DEFAULT_CARD_PAGE_SIZE, button: BUTTON.start, ...options };
  return { file: { start: {}, options: list }, items: { items: item }, objects: { button: BUTTON }, choices: { width: CARD_BUTTON_WIDTHS, target: LINK_TARGETS } };
}

const DOWNLOADS = cardListFormat({ start: { title: "", file: "" }, options: { description: "", size: "", url: "", fileName: "", button: BUTTON.start } });
const LINKS = cardListFormat({ start: { title: "", url: "" }, options: { description: "", target: DEFAULT_LINK_TARGET, button: BUTTON.start } }, { target: DEFAULT_LINK_TARGET });

/** A cover. What goes to a page starts at `firstPage`, the first one the documentation has. */
function coverFormat(firstPage: number): Format {
  const action: Shape = { start: { label: "", route: firstPage }, options: { url: "", style: HOME_ACTION_STYLES[0], open: HOME_LINK_OPENS[0], icon: "", ...STYLES } };
  const audio: Shape = { start: { url: "" }, options: { file: "", provider: HOME_MEDIA_PROVIDERS[0], title: "" } };
  const video: Shape = { start: audio.start, options: { ...audio.options, poster: "", captions: "" } };
  const image: Shape = { start: { file: "", alt: "" }, options: { url: "", caption: "" } };
  const motion: Shape = { start: { ...DEFAULT_HOME_MOTION }, options: {} };
  const sideMargin: Shape = { start: { ...DEFAULT_HOME_SIDE_MARGIN }, options: {} };
  const navigation: Shape = { start: { next: action.start }, options: { previous: action.start, ...DEFAULT_HOME_NAVIGATION, iconSize: "", ...STYLES } };
  const media: JsonObject = { video: video.start, audio: audio.start };
  const section: Shape = { start: { type: HOME_SECTION_TYPES[0], title: "", text: "" }, options: { ...STYLES, motion: motion.start, images: [], ...media, links: [], cards: [] } };
  const card: Shape = { start: { title: "" }, options: { description: "", icon: "", image: "", alt: "", route: firstPage, url: "", open: HOME_LINK_OPENS[0] } };
  const { align, mediaPosition, fullHeight } = DEFAULT_HOME_LAYOUT;
  const texts: JsonObject = { eyebrow: "", title: "", subtitle: "", introduction: "", command: "" };
  const lists: JsonObject = { actions: [], features: [], sections: [] };
  return {
    file: { start: {}, options: { ...texts, ...STYLES, align, mediaPosition, fullHeight, motion: motion.start, sideMargin: sideMargin.start, ...lists, ...media, image: image.start, navigation: navigation.start } },
    items: { actions: action, links: action, features: { start: { title: "" }, options: { description: "", icon: "" } }, sections: section, images: image, cards: card },
    objects: { video, audio, image, navigation, previous: action, next: action, motion, sideMargin },
    choices: {
      style: HOME_ACTION_STYLES,
      open: HOME_LINK_OPENS,
      provider: HOME_MEDIA_PROVIDERS,
      effect: HOME_MOTION_EFFECTS,
      ease: HOME_MOTION_EASINGS,
      type: HOME_SECTION_TYPES,
      align: HOME_ALIGNMENTS,
      mediaPosition: HOME_MEDIA_POSITIONS,
      alignment: HOME_NAVIGATION_ALIGNMENTS,
      placement: HOME_NAVIGATION_PLACEMENTS,
      display: HOME_NAVIGATION_DISPLAYS,
    },
  };
}

/** The format of the file a container of a type shows; undefined when that file is a text, or when the type shows none. */
function formatOf(type: ContentTypeId, firstPage: number): Format | undefined {
  if (type === "home") return coverFormat(firstPage);
  if (type === "downloads") return DOWNLOADS;
  return type === "links" ? LINKS : undefined;
}

/** The list a container of cards keeps its cards in. */
const CARD_LIST = "items";

/** What a new card of the list a container shows starts as; undefined for a type that shows no list of cards. */
export function newCard(type: ContentTypeId): JsonObject | undefined {
  return formatOf(type, 0)?.items[CARD_LIST]?.start;
}

/** The field of a card, an action or a feature that names its icon. */
const ICON_FIELD = "icon";

function shapeAt(format: Format, path: FieldPath): Shape | undefined {
  if (path.length === 0) return format.file;
  const last = path.at(-1);
  const list = path.at(-2);
  if (typeof last === "string") return format.objects[last];
  return typeof list === "string" ? format.items[list] : undefined;
}

/**
 * What the form of the file a container shows is helped with: what a new card,
 * action or section starts as, what each may be given, and the values a field
 * is chosen from, the pages of the documentation among them. Null for a type
 * whose file is not written through a form.
 */
export function contentHints(type: ContentTypeId, pages: readonly Choice[]): FormHints | null {
  const format = formatOf(type, Number(pages[0]?.id ?? 0));
  if (!format) return null;
  return {
    choices: (path) => {
      const key = path.at(-1);
      if (key === "route") return pages;
      return typeof key === "string" && format.choices[key] ? choicesOf(format.choices[key]) : null;
    },
    template: path => format.items[String(path.at(-1))]?.start ?? "",
    options: path => shapeAt(format, path)?.options ?? {},
    locked: () => false,
    nesting: () => null,
    icon: path => path.at(-1) === ICON_FIELD,
    written: () => false,
    range: () => null,
  };
}
