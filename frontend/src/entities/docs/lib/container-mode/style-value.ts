import { splitOutside } from "@/shared/lib/css-text";
import type { ModernStyleKind } from "../../model/types/modern-style";

/** What a value of a style is: one of the kinds the Modern style is written with, or one only a theme says. */
export type StyleKind = ModernStyleKind | "border" | "time";

/** No value of a stylesheet is longer than this. */
const MAX_LENGTH = 200;

/** Letters, digits, spaces and the signs a measure, a color or a shadow is written with: nothing that ends a value or opens a text. */
const PLAIN_TEXT = /^[\w #%.,()+*/-]+$/;

/** A keyword that takes the value from around the element instead of setting one. */
const BORROWED = new Set(["inherit", "initial", "unset", "revert", "revert-layer"]);

const MEASURE_FUNCTIONS = ["calc", "min", "max", "clamp", "var"];
const COLOR_FUNCTIONS = [...MEASURE_FUNCTIONS, "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color", "color-mix", "light-dark"];
const GRADIENTS = ["linear-gradient", "radial-gradient", "conic-gradient", "repeating-linear-gradient", "repeating-radial-gradient", "repeating-conic-gradient"];

const UNITS = "px|rem|em|ch|ex|lh|vh|vw|vmin|vmax|dvh|dvw|svh|svw|lvh|lvw|cqw|cqh|pt|%";
const MEASURE = new RegExp(String.raw`^(?:0|[+-]?(?:\d+\.?\d*|\.\d+)(?:${UNITS}))$`, "i");
const COLOR_CODE = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const WORD = /^[a-z]+$/i;
/** The name of a typeface as it is written with no quotes: words of letters, which a system name starts with a hyphen. */
const TYPEFACE = /^-?[a-z][\w -]*$/i;
const SHARE = /^(?:100|\d{1,2}(?:\.\d+)?)%$/;
const TIME = /^(?:\d+(?:\.\d*)?|\.\d+)m?s$/i;
const LINES: ReadonlySet<string> = new Set(["none", "solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset"]);
/** A sign the name of a function is written with. */
const NAME_SIGN = /^[a-z\d-]$/i;

const ALIGNMENTS: ReadonlySet<string> = new Set(["left", "center", "right"]);
const DECORATIONS: ReadonlySet<string> = new Set(["none", "underline"]);

/** Whether a text is one call of one of the functions, from its name to its last parenthesis. */
function isCall(text: string, functions: readonly string[]): boolean {
  const open = text.indexOf("(");
  return open > 0 && text.endsWith(")") && functions.includes(text.slice(0, open).toLowerCase()) && splitOutside(text, " ")?.length === 1;
}

const isMeasure = (text: string): boolean => MEASURE.test(text) || isCall(text, MEASURE_FUNCTIONS);

/** A color by its code, by its name or by a function; `none` and a keyword that borrows a value are not colors. */
const isColor = (text: string): boolean =>
  COLOR_CODE.test(text) || (WORD.test(text) && text !== "none" && !BORROWED.has(text.toLowerCase())) || isCall(text, COLOR_FUNCTIONS);

/** One to `most` measures, as the sides of a box are written. */
function isMeasureList(text: string, most: number): boolean {
  const parts = splitOutside(text, " ");
  return parts !== null && parts.length >= 1 && parts.length <= most && parts.every(isMeasure);
}

/** Every layer is a color or a gradient. */
function isPaint(text: string): boolean {
  const layers = splitOutside(text, ",");
  return layers !== null && layers.length > 0 && layers.every((layer) => isColor(layer) || isCall(layer, GRADIENTS));
}

/** `none`, or shadows of two to four measures each, with a color and `inset` when they are wanted. */
function isShadow(text: string): boolean {
  if (text === "none") return true;
  const shadows = splitOutside(text, ",");
  if (!shadows || shadows.length === 0) return false;
  return shadows.every((shadow) => {
    const parts = splitOutside(shadow, " ") ?? [];
    const measures = parts.filter(isMeasure).length;
    return measures >= 2 && measures <= 4 && parts.every((part) => part === "inset" || isMeasure(part) || isColor(part));
  });
}

/** `none`, or a line with its width and its color, each written once and in any order. */
function isBorder(text: string): boolean {
  if (text === "none") return true;
  const parts = splitOutside(text, " ") ?? [];
  const lines = parts.filter((part) => LINES.has(part)).length;
  const widths = parts.filter(isMeasure).length;
  const colors = parts.filter((part) => !LINES.has(part) && !isMeasure(part) && isColor(part)).length;
  return lines === 1 && widths <= 1 && colors <= 1 && lines + widths + colors === parts.length;
}

const isTypefaceList = (text: string): boolean => text.split(",").every((name) => TYPEFACE.test(name.trim()));

const TEXT_KINDS: Readonly<Partial<Record<StyleKind, (text: string) => boolean>>> = {
  paint: isPaint,
  color: isColor,
  length: isMeasure,
  blur: isMeasure,
  lengths: (text) => isMeasureList(text, 4),
  shadow: isShadow,
  font: isTypefaceList,
  percentage: (text) => SHARE.test(text),
  alignment: (text) => ALIGNMENTS.has(text),
  placement: (text) => ALIGNMENTS.has(text),
  decoration: (text) => DECORATIONS.has(text),
  border: isBorder,
  time: (text) => TIME.test(text),
};

/** The functions a value of each kind may call; a kind that is not here calls none. */
const FUNCTIONS: Readonly<Partial<Record<StyleKind, readonly string[]>>> = {
  paint: [...COLOR_FUNCTIONS, ...GRADIENTS],
  color: COLOR_FUNCTIONS,
  shadow: COLOR_FUNCTIONS,
  border: COLOR_FUNCTIONS,
  length: MEASURE_FUNCTIONS,
  lengths: MEASURE_FUNCTIONS,
  blur: MEASURE_FUNCTIONS,
};

/** The limits a number of each kind stays within. */
const NUMBER_KINDS: Readonly<Partial<Record<StyleKind, readonly [number, number]>>> = { ratio: [1, 3], weight: [100, 900] };

/** The functions a text calls: what is written right before each parenthesis that opens. A parenthesis that only groups calls none. */
function calledFunctions(text: string): string[] {
  const names: string[] = [];
  for (let open = text.indexOf("("); open !== -1; open = text.indexOf("(", open + 1)) {
    let start = open;
    while (start > 0 && NAME_SIGN.test(text.charAt(start - 1))) start--;
    if (start < open) names.push(text.slice(start, open).toLowerCase());
  }
  return names;
}

/** Whether a text is safe to hand to a stylesheet as one value: it ends no rule, opens no text or comment and calls only the functions given. */
function isPlainValue(text: string, functions: readonly string[]): boolean {
  if (text.length > MAX_LENGTH || !PLAIN_TEXT.test(text) || text.includes("/*") || text.includes("*/")) return false;
  const parts = splitOutside(text, ",");
  if (!parts || parts.some((part) => BORROWED.has(part.toLowerCase()))) return false;
  return calledFunctions(text).every((name) => functions.includes(name));
}

/**
 * A setting as a stylesheet takes it, or null when it cannot be drawn as
 * written: a text of the wrong shape, a number out of its limits, or anything
 * that would write more than one value.
 */
export function styleValue(kind: StyleKind, value: unknown): string | null {
  const limits = NUMBER_KINDS[kind];
  if (limits) return typeof value === "number" && value >= limits[0] && value <= limits[1] ? String(value) : null;
  const accepts = TEXT_KINDS[kind];
  if (!accepts || typeof value !== "string") return null;
  const text = value.trim();
  return text && isPlainValue(text, FUNCTIONS[kind] ?? []) && accepts(text) ? text : null;
}
