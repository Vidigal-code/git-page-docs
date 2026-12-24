import { splitOutside } from "@/shared/lib/css-text";
import type { FieldPath, NumberRange } from "./form";
import { limitsIn, readMeasure, staysWithin, type LengthLimits } from "./measures";
import { isJsonObject, type JsonValue } from "./project";

/** What each number of a page is kept between, for the page to keep its layout whatever is chosen. */
export const NUMBER_LIMITS = {
  /** How many screens tall a page is for a way back to its top: less than one and a half would show it with nothing to go back over. */
  screens: { min: 1.5, max: 10, step: 0.5 },
  columns: { min: 1, max: 4, step: 1 },
  pageSize: { min: 1, max: 24, step: 1 },
  height: { min: 160, max: 1600, step: 20 },
  picture: { min: 8, max: 64, step: 1 },
  lineHeight: { min: 1.2, max: 2.5, step: 0.05 },
} as const satisfies Readonly<Record<string, NumberRange>>;

/** The sizes an icon of a control is drawn in: large enough to be seen, and with room around it inside the control. */
const ICON: LengthLimits = { min: 12, max: 28 };
const DEFAULT_ICON_SIZE = 20;
/** The room beside a text: on a phone, what is left between the two sides is still wide enough to be read. */
const BESIDE: LengthLimits = { min: 0, max: 64, share: 20 };
/** The room above a text and under it. */
const ABOVE: LengthLimits = { min: 0, max: 120, share: 20 };

/** What one text says of the four sides of a box: the ones above and under it, and the ones beside it. */
interface BoxLimits extends LengthLimits {
  above: LengthLimits;
}
const box = ({ beside, above, least = 0 }: { beside: number; above: number; least?: number }): BoxLimits => ({ ...BESIDE, min: least, max: beside, above: { ...ABOVE, min: least, max: above } });
const PAGE_ROOM = box({ beside: 64, above: ABOVE.max });
const ROOM = box({ beside: 64, above: 64 });
/** The room in a card, whose line would touch its texts with none. */
const CARD_ROOM = box({ beside: 64, above: 64, least: 8 });
/** The room in the bar at the top, which stays over the page while it is read. */
const BAR_ROOM = box({ beside: 64, above: 32 });
/** The room in what stands in a row with others: an entry of a menu, a button. */
const ITEM_ROOM = box({ beside: 40, above: 24 });
const LINE: LengthLimits = { min: 0, max: 8 };
/** The line around a control, which stands inside it with its icon. */
const CONTROL_LINE: LengthLimits = { min: 0, max: 4 };
/** The corners of what holds texts: rounder ones would cut what stands in them. */
const CORNER: LengthLimits = { min: 0, max: 48, share: 10 };
const TEXT: LengthLimits = { min: 12, max: 24 };
/** A text beside the ones that are read: an entry of a menu, of a guide or of a trail. */
const SMALL_TEXT: LengthLimits = { min: 10, max: 20 };
const ANY_TEXT: LengthLimits = { min: 10, max: 96, share: 400 };
const LIST_HEIGHT: LengthLimits = { min: 80, max: 1600, share: 100 };

/** Any one key, or any position of a list, in the name of a place. */
const ANY = "*";

/** The limits of one length that is of every side of a box at once. */
const ofEverySide = (limits: LengthLimits | BoxLimits): LengthLimits => ("above" in limits && limits.above.max < limits.max ? limits.above : limits);

/** The limits the first of the lengths of a text goes past; undefined when each stays between its own. Several go around a box from its top. */
function limitsPassed(text: string, limits: LengthLimits | BoxLimits): LengthLimits | undefined {
  const parts = splitOutside(text, " ") ?? [];
  const limitsOf = (side: number): LengthLimits => {
    if (parts.length === 1) return ofEverySide(limits);
    return "above" in limits && side % 2 === 0 ? limits.above : limits;
  };
  const passed = parts.findIndex((part, side) => !staysWithin(part, limitsOf(side)));
  return passed < 0 ? undefined : limitsOf(passed);
}

/** What each length of a configuration is kept between, by the end of the place it is at; a longer name is told before a shorter one. */
const LENGTHS: Readonly<Record<string, LengthLimits | BoxLimits>> = {
  iconSize: ICON,
  "icons.*.size": ICON,
  marginTop: ABOVE,
  marginBottom: ABOVE,
  tocScrollMaxHeightDesktop: LIST_HEIGHT,
  tocScrollMaxHeightMobile: LIST_HEIGHT,
  padding: ROOM,
  itemPadding: ITEM_ROOM,
  cellPadding: box({ beside: 32, above: 32 }),
  itemGap: { min: 0, max: 32 },
  borderWidth: LINE,
  ruleWidth: LINE,
  markerWidth: LINE,
  border: LINE,
  borderTop: LINE,
  borderBottom: LINE,
  itemFontSize: SMALL_TEXT,
  "modern.*.fontSize": SMALL_TEXT,
  "modern.page.fontSize": TEXT,
  "modern.header.padding": BAR_ROOM,
  "modern.control.borderWidth": CONTROL_LINE,
  "modern.container.radius": CORNER,
  "modern.surface.radius": CORNER,
  "modern.code.radius": CORNER,
  "modern.alert.radius": CORNER,
  "modern.page.contentMaxWidth": { min: 640, max: 2400, share: 100 },
  "modern.page.contentPadding": PAGE_ROOM,
  "modern.header.blur": { min: 0, max: 40 },
  "modern.menu.width": { min: 200, max: 480, share: 100 },
  "modern.heading.h1Size": { min: 16, max: 96 },
  "modern.heading.h2Size": { min: 14, max: 72 },
  "modern.heading.h3Size": { min: 12, max: 56 },
  "typography.fontSize.small": SMALL_TEXT,
  "typography.fontSize.base": TEXT,
  "typography.fontSize.medium": { min: 12, max: 28 },
  "typography.fontSize.large": { min: 14, max: 40 },
  "typography.fontSize.xlarge": { min: 16, max: 72 },
  "components.button.padding": ITEM_ROOM,
  "components.button.border": CONTROL_LINE,
  "components.select.padding": ITEM_ROOM,
  "components.select.border": CONTROL_LINE,
  "components.card.padding": CARD_ROOM,
  "components.card.borderRadius": CORNER,
  "components.header.height": { min: 40, max: 120 },
  "components.footer.height": { min: 40, max: 200 },
  "components.checkbox.width": ICON,
  "components.checkbox.height": ICON,
};

/** The numbers a page breaks past, by their name, and the ones that are only moved between their limits. */
const NUMBERS: Readonly<Record<string, NumberRange>> = {
  container: NUMBER_LIMITS.height,
  columns: NUMBER_LIMITS.columns,
  imgWidth: NUMBER_LIMITS.picture,
  imgHeight: NUMBER_LIMITS.picture,
  lineHeight: NUMBER_LIMITS.lineHeight,
};
const MOVED_NUMBERS: Readonly<Record<string, NumberRange>> = { ...NUMBERS, minPageHeightViewports: NUMBER_LIMITS.screens, pageSize: NUMBER_LIMITS.pageSize };

interface Place {
  steps: readonly string[];
  limits: LengthLimits | BoxLimits;
}

/** How exactly a place is told: by its steps, and less by one that takes any key. */
const precision = ({ steps }: Place): number => steps.length - (steps.includes(ANY) ? 0.5 : 0);

/** The places of the lengths, by the last step of each: the ones told more exactly come first. */
const PLACES: ReadonlyMap<string, readonly Place[]> = Object.entries(LENGTHS)
  .map(([name, limits]): Place => ({ steps: name.split("."), limits }))
  .sort((one, other) => precision(other) - precision(one))
  .reduce((places, place) => {
    const last = place.steps.at(-1) ?? ANY;
    return places.set(last, [...(places.get(last) ?? []), place]);
  }, new Map<string, Place[]>());

function limitsAt(path: FieldPath): LengthLimits | BoxLimits | undefined {
  const isAt = ({ steps }: Place): boolean => steps.every((step, position) => {
    const here = path[path.length - steps.length + position];
    return here !== undefined && (step === ANY || step === String(here));
  });
  return [...(PLACES.get(String(path.at(-1))) ?? []), ...(PLACES.get(ANY) ?? [])].find(isAt)?.limits;
}

/** The styles that take a text out of its place, whatever they say, by the start of their name. */
const REFUSED = /^(?:float|inset|top|right|bottom|left|z-index|transform|translate|scale|rotate|zoom|perspective|height|max-height|block-size|max-block-size|writing-mode|columns|column-count)(?:-|$)/;
/** The values that do, of styles that have others. */
const REFUSED_VALUES: Readonly<Record<string, RegExp>> = {
  position: /absolute|fixed|sticky/i,
  "white-space": /nowrap|pre(?!-)/i,
  "text-wrap": /nowrap/i,
  "text-wrap-mode": /nowrap/i,
};
/** What holds a text is beside others in a wide window, and less than half as wide as a phone is tall. */
const WIDTH: LengthLimits = { min: 0, max: 280, share: 100, window: 40 };
/** The styles kept between limits, by their name. */
const LIMITED: ReadonlyArray<readonly [name: RegExp, limits: LengthLimits | BoxLimits]> = [
  [/^(?:margin|padding)-(?:top|bottom|block)/, ABOVE],
  [/^(?:margin|padding)$/, PAGE_ROOM],
  [/^(?:margin|padding)/, BESIDE],
  [/^(?:min-)?(?:width|inline-size)$/, WIDTH],
  [/^max-(?:width|inline-size)$/, { min: 128, max: Number.POSITIVE_INFINITY }],
  [/^min-(?:height|block-size)$/, { min: 0, max: 640, share: 100 }],
  [/^font(?:-size)?$/, ANY_TEXT],
  [/^line-height$/, { min: 8, max: 160, share: 300, times: { min: 0.9, max: 3 } }],
  [/^(?:letter|word)-spacing$/, { min: -1, max: 24 }],
  [/^text-indent$/, { min: 0, max: 120, share: 20 }],
  [/^border(?!-radius|-image|-spacing|.*-radius)/, LINE],
];

/** Whether a style keeps a text in its place and inside its page. */
function keepsLayout(name: string, value: string): boolean {
  if (name.startsWith("--")) return true;
  if (REFUSED.test(name) || REFUSED_VALUES[name]?.test(value)) return false;
  const limits = LIMITED.find(([limited]) => limited.test(name))?.[1];
  if (!limits) return true;
  // A typeface is written with its size and the height of its lines parted by a slash.
  return !limitsPassed(value.replaceAll("/", " "), limits);
}

/** The styles of a list of them that would break the layout, each as it is written. */
function breakingStyles(css: string): string[] {
  return (splitOutside(css, ";") ?? []).filter((declaration) => {
    const colon = declaration.indexOf(":");
    return colon > 0 && !keepsLayout(declaration.slice(0, colon).trim().toLowerCase(), declaration.slice(colon + 1).trim());
  });
}

/** Something that would break the layout of a page. */
export interface LayoutProblem {
  /** Where it is said. */
  path: FieldPath;
  /** What says it: a style, or the whole of a measure or of a number. */
  detail: string;
  /** What a measure or a number is kept between, as it is written; a style that is refused has none. */
  limits?: { min: string; max: string };
}

const CSS_FIELD = /css$/i;

function lengthProblem(path: FieldPath, text: string): LayoutProblem | null {
  const known = limitsAt(path);
  const limits = known && limitsPassed(text, known);
  if (!limits) return null;
  const { unit = "px" } = readMeasure(text) ?? {};
  // What is written in a unit no slider moves is told its limits in pixels.
  const inUnit = limitsIn(unit, limits);
  const { min, max } = inUnit ?? limits;
  const shown = inUnit ? unit : "px";
  return { path, detail: text, limits: { min: `${min}${shown}`, max: `${max}${shown}` } };
}

function numberProblem(path: FieldPath, value: number): LayoutProblem | null {
  const name = String(path.at(-1));
  const range = Object.hasOwn(NUMBERS, name) ? NUMBERS[name] : undefined;
  if (!range || (value >= range.min && value <= range.max)) return null;
  return { path, detail: String(value), limits: { min: String(range.min), max: String(range.max) } };
}

function textProblems(path: FieldPath, text: string): LayoutProblem[] {
  const name = path.at(-1);
  if (typeof name === "string" && CSS_FIELD.test(name)) return breakingStyles(text).map(detail => ({ path, detail }));
  const problem = lengthProblem(path, text);
  return problem ? [problem] : [];
}

/**
 * What of a configuration would break the layout of the page it draws: a style
 * that takes a text out of its place or out of the page, and a measure too
 * small to be seen or too large for its place. Everything else is the choice
 * of its author.
 */
export function layoutProblems(value: JsonValue, path: FieldPath = []): LayoutProblem[] {
  if (Array.isArray(value)) return value.flatMap((item, position) => layoutProblems(item, [...path, position]));
  if (isJsonObject(value)) return Object.entries(value).flatMap(([key, item]) => layoutProblems(item, [...path, key]));
  if (typeof value === "string") return textProblems(path, value);
  const problem = typeof value === "number" ? numberProblem(path, value) : null;
  return problem ? [problem] : [];
}

/** What the number or the one measure at a place is moved between, for the page to keep its layout; null for one with no limits, or that is a formula. */
export function layoutRange(path: FieldPath, value: JsonValue): NumberRange | null {
  const name = String(path.at(-1));
  if (typeof value === "number") return Object.hasOwn(MOVED_NUMBERS, name) ? MOVED_NUMBERS[name] : null;
  const measure = readMeasure(value);
  const limits = measure && limitsAt(path);
  return limits ? limitsIn(measure.unit, ofEverySide(limits)) : null;
}

/** What the size of an icon is moved between, in the unit it is written in; one that is not a size is written in pixels from then on. */
export function iconSizeRange(size: unknown): { range: NumberRange; unit: string; amount: number } {
  const measure = readMeasure(size);
  const range = measure && limitsIn(measure.unit, ICON);
  if (!measure || !range) return { range: { min: ICON.min, max: ICON.max, step: 1 }, unit: "px", amount: DEFAULT_ICON_SIZE };
  return { range, unit: measure.unit, amount: Math.min(Math.max(measure.amount, range.min), range.max) };
}
