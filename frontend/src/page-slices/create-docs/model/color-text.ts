import { rgbChannels } from "@/shared/lib/color-contrast";

const CODE = String.raw`#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?!\w)`;
const CHANNELS = String.raw`rgba?\(\s*\d{1,3}(?:[\s,]+\d{1,3}){2}`;
/** A color inside a text: by its code, or by its three channels, whatever comes after them. */
const COLOR = new RegExp(`${CODE}|${CHANNELS}`, "gi");
const CHANNEL = /\d+/g;
const COLOR_CODE = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
/** What a border or a shadow is written with around its color: the kind of the line, measures and how opaque the color is. */
const STYLE_WORDS: ReadonlySet<string> = new Set(["", "solid", "dashed", "dotted", "double", "inset"]);
const STYLE_NUMBER = /^-?(?:\d+(?:\.\d*)?|\.\d+)(?:px|rem|em|%)?$/;
/** What parts these words. */
const BETWEEN_WORDS = /[\s,/)]+/;
const CHANNEL_MAX = 255;
const HEX_BASE = 16;
/** How long a code that says how opaque its color is can be: `#rgba` and `#rrggbbaa`. */
const SHORT_ALPHA_LENGTH = 5;
const ALPHA_LENGTH = 9;

/** A color where a text has it. */
export interface ColorPiece {
  /** The color as it is written. */
  text: string;
  /** The channels of the color, `255, 0, 0`. */
  channels: string;
  /** What is written in its place for another color: by its code or by its channels, and as opaque, as this one is. */
  as: (color: string) => string;
}

/** Whether a text is the code of a color, whole. */
export const isColorCode = (text: unknown): text is string => typeof text === "string" && COLOR_CODE.test(text);

const codeOf = (channels: string): string =>
  `#${channels.split(", ").map(channel => Math.min(CHANNEL_MAX, Number(channel)).toString(HEX_BASE).padStart(2, "0")).join("")}`;

/** How opaque a code says its color is; empty for a code that says nothing of it. */
function alphaOf(code: string): string {
  if (code.length === ALPHA_LENGTH) return code.slice(-2);
  return code.length === SHORT_ALPHA_LENGTH ? code.slice(-1).repeat(2) : "";
}

function readColor(written: string): ColorPiece {
  if (written.startsWith("#")) {
    const channels = rgbChannels(written) ?? "";
    const alpha = alphaOf(written);
    return { text: written, channels, as: color => (alpha ? `${codeOf(rgbChannels(color) ?? channels)}${alpha}` : color) };
  }
  const channels = (written.match(CHANNEL) ?? []).join(", ");
  return {
    text: written,
    channels,
    as: (color) => {
      const next = (rgbChannels(color) ?? channels).split(", ");
      return written.replaceAll(CHANNEL, () => next.shift() ?? "");
    },
  };
}

/** A text in pieces: each color it has, and what is written between them. */
export function colorPieces(text: string): Array<string | ColorPiece> {
  const pieces: Array<string | ColorPiece> = [];
  let end = 0;
  for (const match of text.matchAll(COLOR)) {
    pieces.push(text.slice(end, match.index), readColor(match[0]));
    end = match.index + match[0].length;
  }
  return [...pieces, text.slice(end)];
}

/** The color a style is drawn with, for the color field of a browser: six digits, and the style with another in its place. */
export interface StyleColor {
  code: string;
  withCode: (code: string) => string;
}

const isOfStyle = (text: string): boolean => text.split(BETWEEN_WORDS).every(word => STYLE_WORDS.has(word) || STYLE_NUMBER.test(word));

/** The first color of a text that is a style: a color, or a border or a shadow with one. Null for a text that says anything else. */
export function styleColor(text: string): StyleColor | null {
  const pieces = colorPieces(text);
  const position = pieces.findIndex(piece => typeof piece !== "string");
  const color = pieces[position];
  if (color === undefined || typeof color === "string") return null;
  if (!pieces.every(piece => typeof piece !== "string" || isOfStyle(piece))) return null;
  const written = pieces.map(piece => (typeof piece === "string" ? piece : piece.text));
  return { code: codeOf(color.channels), withCode: code => written.map((piece, index) => (index === position ? color.as(code) : piece)).join("") };
}
