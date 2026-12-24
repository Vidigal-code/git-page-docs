import { addressOf, footnoteOf, rawOf } from "./text-runs";

/** How a text of the page is written as Markdown. */
export interface Writing {
  /** The letters that are written after a backslash, for none of them to be read as a mark. */
  letters?: RegExp;
  /** Whether what begins a line as the mark of a list, of a quote or of a heading does is written as the letters it is. */
  keepsLineStarts?: boolean;
  /** Whether the marks are written as elements, which are read wherever they stand. */
  usesTags?: boolean;
}

/** What is known of a text while it is written. */
export interface WrittenText extends Writing {
  /** What a break of line is written as. */
  lineBreak: string;
  /** Where the text had spaces a line is not broken at when it was opened. */
  fixedSpaces: FixedSpaces;
  /** Whether an element says what it said when the text was opened, so that it is written as it was. */
  isUntouched: (element: HTMLElement) => boolean;
}

/** The spaces of a text some of which a line is not broken at, each run told by the letter on one of its sides. */
export type FixedSpaces = ReadonlySet<string>;

const FIXED_SPACE = "\u00A0";
const SPACES = /[ \u00A0]+/g;
const MARKS: Readonly<Record<string, readonly [string, ...string[]]>> = { STRONG: ["**", "__"], EM: ["*", "_"], DEL: ["~~"] };
/** What would begin a list, a heading, a quote or a table, the line under a heading, or a list with numbers: what stands before its sign, and the sign. */
const LINE_STARTS: readonly RegExp[] = [
  /^([ \t]*)([-+])(?=\s|$)/gm,
  /^([ \t]*)(#)(?=#{0,5}(?:\s|$))/gm,
  /^([ \t]*)([>|])/gm,
  /^([ \t]*)([-=])(?=[-= \t]*$)/gm,
  /^([ \t]*\d{1,9})([.)])(?=\s|$)/gm,
];

const escapeAttribute = (value: string): string => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const escapeLineStarts = (text: string): string => LINE_STARTS.reduce((said, start) => said.replaceAll(start, String.raw`$1\$2`), text);

/** Whether what the document writes for an element is the tag that opens it: what it holds is written after it. An address between angles is none, whatever its letters. */
function isTag(raw: string, { tagName }: HTMLElement): boolean {
  const open = `<${tagName.toLowerCase()}`;
  return !["IMG", "BR"].includes(tagName) && raw.toLowerCase().startsWith(open) && /[\s/>]/.test(raw.charAt(open.length));
}

/** What a run of spaces of a text is known by: itself, with the letter before it or with the one after it. */
const knownBy = (text: string, run: string, at: number): string[] => [`${text.charAt(at - 1)}<${run}`, `${run}>${text.charAt(at + run.length)}`];

/** Where a text has spaces a line is not broken at. */
export function fixedSpacesOf(root: Node): FixedSpaces {
  const known = new Set<string>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.nodeValue ?? "";
    for (const { 0: run, index } of text.matchAll(SPACES)) if (run.includes(FIXED_SPACE)) knownBy(text, run, index).forEach(name => known.add(name));
  }
  return known;
}

/** Spaces of the page as the document writes them: the ones a browser puts to keep one that is typed beside another are the space that was typed. */
function spacesSource(text: string, run: string, { at, fixed }: { at: number; fixed: FixedSpaces }): string {
  if (!run.includes(FIXED_SPACE)) return run;
  return knownBy(text, run, at).some(name => fixed.has(name)) ? run.replaceAll(FIXED_SPACE, "&nbsp;") : " ";
}

/** Letters of the page as the document writes them. */
function lettersSource(text: string, { letters, fixedSpaces }: WrittenText): string {
  const plain = (said: string): string => (letters ? said.replaceAll(letters, String.raw`\$&`) : said);
  let source = "";
  let from = 0;
  for (const { 0: run, index } of text.matchAll(SPACES)) {
    source += plain(text.slice(from, index)) + spacesSource(text, run, { at: index, fixed: fixedSpaces });
    from = index + run.length;
  }
  return source + plain(text.slice(from));
}

/** An address as a link and a picture write it: between angles where it would end before its end. */
function writtenAddress(address: string): string {
  const plain = address.trim().replaceAll(/[\n\r]+/g, "").replaceAll("<", "%3C").replaceAll(">", "%3E");
  return plain === "" || /[\s()\\]/.test(plain) ? `<${plain}>` : plain;
}

function titleSource({ title }: HTMLElement): string {
  const said = title.replaceAll('"', String.raw`\"`);
  return said && ` "${said}"`;
}

const destination = (element: HTMLElement): string => `(${writtenAddress(addressOf(element))}${titleSource(element)})`;

/** What a link writes after its text: what it wrote before, while its address is the same. */
function linkEnd(element: HTMLElement, raw: string | undefined): string {
  if (!raw?.startsWith("[")) return destination(element);
  if (raw.endsWith(")")) return raw.slice(raw.lastIndexOf("](") + 1);
  const [, name = "", other = ""] = /^\[([\s\S]*?)\](?:\[([\s\S]*)\])?$/.exec(raw) ?? [];
  return `[${other || name}]`;
}

/** A program inside a line: between more marks than any it has in a row. */
function programSource(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map(marks => marks.length));
  const mark = "`".repeat(longest + 1);
  const room = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return mark + room + text + room + mark;
}

/** A text between marks, with the spaces at its ends outside of them. */
function around(text: string, mark: (said: string) => string): string {
  const said = text.trim();
  if (!said) return text;
  const start = text.indexOf(said);
  return text.slice(0, start) + mark(said) + text.slice(start + said.length);
}

function pictureSource(element: HTMLElement): string {
  const text = (element.getAttribute("alt") ?? "").replaceAll(/[[\]\\]/g, String.raw`\$&`);
  return `![${text}]${destination(element)}`;
}

function markedSource(element: HTMLElement, raw: string | undefined, writing: WrittenText): string {
  const tag = element.tagName.toLowerCase();
  if (element.tagName === "CODE" && !writing.usesTags) return around(element.textContent ?? "", programSource);
  const said = childrenSource(element, writing);
  if (element.tagName === "A") {
    const title = element.title ? ` title="${escapeAttribute(element.title)}"` : "";
    const open = `<a href="${escapeAttribute(addressOf(element))}"${title}>`;
    return around(said, text => (writing.usesTags ? `${open}${text}</a>` : `[${text}]${linkEnd(element, raw)}`));
  }
  if (writing.usesTags) return around(said, text => `<${tag}>${text}</${tag}>`);
  const marks = MARKS[element.tagName];
  const mark = marks.find(own => raw?.startsWith(own)) ?? marks[0];
  return around(said, text => mark + text + mark);
}

function elementSource(element: HTMLElement, writing: WrittenText): string {
  const raw = rawOf(element);
  // An element the document writes as one keeps what it says of itself.
  if (raw !== undefined && isTag(raw, element)) return `${raw}${childrenSource(element, writing)}</${element.tagName.toLowerCase()}>`;
  if (raw !== undefined && writing.isUntouched(element)) return raw;
  if (element.tagName === "BR") return writing.lineBreak;
  if (element.tagName === "IMG") return pictureSource(element);
  const footnote = footnoteOf(element);
  if (footnote !== undefined) return `[^${footnote}]`;
  if (element.tagName === "A" || element.tagName === "CODE" || element.tagName in MARKS) return markedSource(element, raw, writing);
  // Anything else is around the text for the page alone.
  return childrenSource(element, writing);
}

function childrenSource(root: Node, writing: WrittenText): string {
  return [...root.childNodes].map((node) => {
    if (node instanceof HTMLElement) return elementSource(node, writing);
    return node instanceof Text ? lettersSource(node.data, writing) : "";
  }).join("");
}

/** What a text of the page is written as in its document. */
export function inlineSource(root: HTMLElement, writing: WrittenText): string {
  const text = childrenSource(root, writing).trim();
  return writing.keepsLineStarts ? escapeLineStarts(text) : text;
}
