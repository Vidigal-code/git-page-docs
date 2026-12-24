/** A tag of a piece of HTML. */
export interface HtmlTag {
  name: string;
  /** What it does to an element. One of an element that holds nothing, as a picture, stands for the whole of it. */
  kind: "opens" | "closes" | "stands";
  /** How the piece writes it, and where. */
  raw: string;
  start: number;
}

/** What an attribute of a tag says, and where the tag writes it: from the space before its name. */
interface HtmlAttribute {
  value: string;
  start: number;
  end: number;
}

/** The elements that hold nothing, and so are never closed. */
const VOID_ELEMENTS: ReadonlySet<string> = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
/** The elements that count for one letter of the text they are in. */
const DRAWN_AS_LETTER: ReadonlySet<string> = new Set(["br", "img"]);

const REMARK = String.raw`<!--[\s\S]*?(?:-->|$)`;
const TAG = String.raw`<\/?[a-z][a-z0-9-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>`;
const ENTITY = String.raw`&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);`;
/** A tag, or a remark, for no tag to be read in it. */
const TAGS = new RegExp(`${REMARK}|${TAG}`, "gi");
/** Whatever a piece is made of: what the page draws nothing of, and each letter it draws. */
const PIECES = new RegExp(String.raw`${REMARK}|${TAG}|${ENTITY}|[\s\S]`, "gi");
const TAG_NAME = /^<(\/?)([a-z][a-z0-9-]*)/i;
const VALUE = String.raw`"[^"]*"|'[^']*'|[^\s"'<>]+`;
const ATTRIBUTE = new RegExp(String.raw`\s([^\s"'=<>/]+)(?:\s*=\s*(${VALUE}))?`, "g");

function readTag(raw: string, start: number): HtmlTag | undefined {
  const [, slash, name = ""] = TAG_NAME.exec(raw) ?? [];
  if (!name) return undefined;
  const own = name.toLowerCase();
  if (slash) return { name: own, kind: "closes", raw, start };
  return { name: own, kind: VOID_ELEMENTS.has(own) || raw.endsWith("/>") ? "stands" : "opens", raw, start };
}

/** The tags of a piece of HTML, in the order they are written. */
export function htmlTags(html: string): HtmlTag[] {
  return [...html.matchAll(TAGS)].flatMap(({ 0: raw, index }) => readTag(raw, index) ?? []);
}

/** What a tag says with an attribute; undefined when it does not have it. */
export function attributeOf({ raw }: Pick<HtmlTag, "raw">, name: string): HtmlAttribute | undefined {
  for (const { 0: whole, 1: own, 2: said = "", index } of raw.matchAll(ATTRIBUTE)) {
    if (own.toLowerCase() !== name) continue;
    return { value: said.replace(/^(["'])(.*)\1$/s, "$2"), start: raw.slice(0, index).trimEnd().length, end: index + whole.length };
  }
  return undefined;
}

/** A piece of HTML with an attribute of one of its tags as `value` says it, or without the attribute where it says nothing. */
export function withAttributeOf(html: string, tag: HtmlTag, name: string, value: string | undefined): string {
  const { start, end } = attributeOf(tag, name) ?? { start: TAG_NAME.exec(tag.raw)?.[0].length ?? 0, end: 0 };
  const own = tag.raw.slice(0, start) + (value === undefined ? "" : ` ${name}="${value}"`) + tag.raw.slice(Math.max(start, end));
  return html.slice(0, tag.start) + own + html.slice(tag.start + tag.raw.length);
}

/** Where a piece of HTML writes the end of one of the letters the page draws of it, told by how many there are up to it; before the first of them for none. */
export function placeInHtml(html: string, letters: number): number {
  let left = letters;
  for (const { 0: piece, index } of html.matchAll(PIECES)) {
    const tag = piece.length > 1 && piece.startsWith("<") ? TAG_NAME.exec(piece)?.[2].toLowerCase() ?? "" : undefined;
    if (tag !== undefined && !DRAWN_AS_LETTER.has(tag)) continue;
    if (left === 0) return index;
    left -= 1;
    if (left === 0) return index + piece.length;
  }
  return html.length;
}
