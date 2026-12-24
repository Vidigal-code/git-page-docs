import { splitOutside } from "@/shared/lib/css-text";
import type { NumberRange } from "./form";

const DIGITS = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
/** A measure as a stylesheet writes it: a number and its unit. */
const MEASURE = new RegExp(`^(-?${DIGITS})(px|rem|em|ms|s|%)$`);

/** What a measure of each unit is moved between when what it measures says nothing else. */
const UNIT_RANGES: Readonly<Record<string, NumberRange>> = {
  px: { min: 0, max: 80, step: 1 },
  rem: { min: 0.5, max: 5, step: 0.025 },
  em: { min: 0.5, max: 5, step: 0.025 },
  s: { min: 0, max: 2, step: 0.01 },
  ms: { min: 0, max: 2000, step: 10 },
  "%": { min: 0, max: 100, step: 1 },
};

export interface Measure {
  amount: number;
  unit: string;
}

/** A text as one measure; null for one that says several, or anything else. */
export function readMeasure(text: unknown): Measure | null {
  const [, amount, unit] = (typeof text === "string" && MEASURE.exec(text.trim())) || [];
  return amount === undefined ? null : { amount: Number(amount), unit };
}

/** Limits that reach what is already there, however far it is. */
const reaching = (range: NumberRange, amount: number): NumberRange => ({ ...range, min: Math.min(range.min, amount), max: Math.max(range.max, amount) });

/** What a measure is moved between, by its unit; `most` is the most pixels what it measures takes. Null for a text that is not one measure. */
export function measureRange(text: unknown, most?: number): NumberRange | null {
  const measure = readMeasure(text);
  if (!measure) return null;
  const range = UNIT_RANGES[measure.unit];
  return reaching(measure.unit === "px" && most !== undefined ? { ...range, max: most } : range, measure.amount);
}

/** How far each step of a number goes: as fine as its limits are close. A number that starts at a half goes by halves, so it can be whole. */
function stepOf(min: number, max: number): number {
  if (max - min <= 1) return 0.01;
  if (max - min <= 10) return 0.05;
  return Number.isInteger(min) ? 1 : 0.5;
}

export const rangeBetween = ({ min, max }: Readonly<{ min: number; max: number }>): NumberRange => ({ min, max, step: stepOf(min, max) });

/** What a length is kept between, in the pixels of a page whose text is of the usual size. */
export interface LengthLimits {
  min: number;
  max: number;
  /** The most it takes of what holds it, or of the window, in percent; without it, a share is not what the length is limited by. */
  share?: number;
  /** The most it takes of the window, in percent, for what holds it may be much narrower; without it, as much as of what holds it. */
  window?: number;
  /** What a number with no unit is kept between, where one says how many times something is taken; without it, only a zero is a length. */
  times?: { min: number; max: number };
}

/** How many pixels each unit is, in a page whose text is of the usual size. */
const PIXELS: Readonly<Record<string, number>> = {
  px: 1, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, q: 96 / 101.6, pt: 96 / 72, pc: 16,
  em: 16, rem: 16, ic: 16, ric: 16, cap: 12, rcap: 12, ex: 8, rex: 8, ch: 8, rch: 8, lh: 24, rlh: 24,
};
/** The units that are a share of the window, and the ones of what holds the length. */
const OF_WINDOW = /^[dsl]?v(?:w|h|i|b|min|max)$/;
const OF_HOLDER = /^(?:%|cq(?:w|h|i|b|min|max))$/;
const LENGTH = new RegExp(String.raw`^([+-]?${DIGITS}(?:e[+-]?\d+)?)([a-z]+|%)?$`, "i");
/** As wide as what is written asks for, with no line broken. */
const UNBROKEN = /^(?:-\w+-)?max-content$/i;
const CALL = /^(min|max|clamp|calc)\((.*)\)$/is;
/** What stands between the lengths of a formula. */
const OPERATORS = /\s[+-]\s|[*/()]/;

const isBetween = (amount: number, { min, max }: Pick<LengthLimits, "min" | "max">): boolean => amount >= min && amount <= max;

function lengthFits(text: string, limits: LengthLimits): boolean {
  const { min, max, share, window = share, times } = limits;
  const [, digits, written] = LENGTH.exec(text) ?? [];
  if (digits === undefined) return !UNBROKEN.test(text) || max === Number.POSITIVE_INFINITY;
  const amount = Number(digits);
  if (written === undefined) return times ? isBetween(amount, times) : amount !== 0 || min <= 0;
  const unit = written.toLowerCase();
  const ofWindow = OF_WINDOW.test(unit);
  if (ofWindow || OF_HOLDER.test(unit)) return isBetween(amount, { min: Math.min(min, 0), max: (ofWindow ? window : share) ?? Number.POSITIVE_INFINITY });
  // How long a unit that is not known is cannot be told either.
  return Object.hasOwn(PIXELS, unit) && isBetween(amount * PIXELS[unit], limits);
}

/**
 * Whether a length stays between its limits, however it is written: a formula
 * is as large as what it chooses among, and what a page only knows once it is
 * drawn, as a variable, is taken as it is.
 */
export function staysWithin(text: string, limits: LengthLimits): boolean {
  const [, name, inside] = CALL.exec(text.trim()) ?? [];
  if (name === undefined) return lengthFits(text.trim(), limits);
  const parts = splitOutside(inside, ",") ?? [];
  if (name.toLowerCase() === "min") return parts.some(part => staysWithin(part, limits));
  if (name.toLowerCase() !== "calc") return parts.every(part => staysWithin(part, limits));
  // What is added or taken away is no length of the page: only one that is too large for it can break it.
  const { max } = limits;
  return inside.split(OPERATORS).every(part => !/[a-z%]/i.test(part) || lengthFits(part.trim(), { ...limits, min: -max }));
}

/** Limits in the unit a length is written in, as a slider moves it; null for a unit no slider moves. */
export function limitsIn(unit: string, { min, max }: LengthLimits): NumberRange | null {
  if (unit === "px") return { min, max, step: 1 };
  return unit === "rem" || unit === "em" ? { min: min / PIXELS[unit], max: max / PIXELS[unit], step: UNIT_RANGES[unit].step } : null;
}
