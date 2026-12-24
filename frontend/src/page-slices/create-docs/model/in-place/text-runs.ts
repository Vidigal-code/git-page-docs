import type { Range as TextRange } from "./markdown-outline";

export type { TextRange };

/** The marks a part of a text can have. */
export const TEXT_MARKS = ["strong", "em", "del", "code"] as const;
export type TextMark = (typeof TEXT_MARKS)[number];

/** A part of a text the page draws: letters, a break of line, or something that is no text. */
export interface TextRun {
  node: Node;
  /** What the part counts for among the letters of the text. */
  text: string;
  /** The elements around the part, from the outermost in. */
  around: readonly HTMLElement[];
}

/** A link of a text, and where it is written. */
export interface TextLink extends TextRange {
  address: string;
}

export interface TextPicture {
  address: string;
  /** What is said in the place of the picture where it is not seen. */
  text: string;
}

/** What stands among the letters of a text for something of it that is none. */
export const OBJECT = "\uFFFC";

/** The elements that say each mark, the one that is written first. */
const MARK_TAGS: Readonly<Record<TextMark, readonly string[]>> = { strong: ["STRONG", "B"], em: ["EM", "I"], del: ["DEL", "S"], code: ["CODE"] };
const MERGED_TAGS: ReadonlySet<string> = new Set(TEXT_MARKS.map(mark => mark.toUpperCase()));

const isLink = (element: Element): boolean => element.tagName === "A";
const hasMark = ({ around }: Pick<TextRun, "around">, mark: TextMark): boolean => around.some(element => MARK_TAGS[mark].includes(element.tagName));

/** How a document writes an element that has marks of its own. */
export function rawOf(element: HTMLElement): string | undefined {
  const { raw } = element.dataset;
  return raw === undefined ? undefined : decodeURIComponent(raw);
}

/** The address a document writes for a link or a picture: the page may draw another. */
export function addressOf(element: HTMLElement): string {
  const { address } = element.dataset;
  if (address !== undefined) return decodeURIComponent(address);
  return element.getAttribute(isLink(element) ? "href" : "src") ?? "";
}

/** The name of the footnote an element refers to; undefined for any other element. */
export function footnoteOf(element: Element): string | undefined {
  const reference = element.tagName === "SUP" ? element.querySelector("a[data-footnote-ref]")?.getAttribute("href") : undefined;
  return reference ? decodeURIComponent(reference.slice(reference.indexOf("footnote-") + "footnote-".length)) : undefined;
}

/** What an element that has no letters of its own to be written counts for; undefined for one that holds text. */
function countsFor(element: HTMLElement): string | undefined {
  if (element.tagName === "BR") return "\n";
  if (element.tagName === "IMG" || footnoteOf(element) !== undefined) return OBJECT;
  // The box of a task belongs to its item, and a remark of the document is not seen.
  const isUnseen = element.tagName === "INPUT" || (element.tagName === "SPAN" && element.dataset.raw !== undefined);
  return isUnseen ? "" : undefined;
}

/** The parts of a text, in the order they are read. */
export function readRuns(root: Node, around: readonly HTMLElement[] = []): TextRun[] {
  return [...root.childNodes].flatMap((node): TextRun[] => {
    if (node instanceof Text) return node.data ? [{ node, text: node.data, around }] : [];
    if (!(node instanceof HTMLElement)) return [];
    const text = countsFor(node);
    return text === undefined ? readRuns(node, [...around, node]) : [{ node, text, around }];
  });
}

export const lengthOf = (root: Node): number => readRuns(root).reduce((length, { text }) => length + text.length, 0);

/** How many letters of a text stand before a place of the page in it. */
export function offsetIn(root: Node, node: Node, offset: number): number {
  const range = document.createRange();
  range.setStart(root, 0);
  range.setEnd(node, offset);
  return lengthOf(range.cloneContents());
}

const placeAmong = (nodes: Iterable<Node>, node: Node): number => [...nodes].indexOf(node);

/** The place of the page after a number of letters of a text. */
export function pointAt(root: Node, offset: number): { node: Node; offset: number } {
  let left = offset;
  for (const { node, text } of readRuns(root)) {
    if (node instanceof Text && left <= text.length) return { node, offset: left };
    const { parentNode } = node;
    if (left === 0 && parentNode) return { node: parentNode, offset: placeAmong(parentNode.childNodes, node) };
    left -= text.length;
  }
  return { node: root, offset: root.childNodes.length };
}

type Leaf = Pick<TextRun, "node" | "around">;

/** Whether two elements around parts that follow one another are one: the same element, or the same mark. */
const isOne = (one: HTMLElement, other: HTMLElement): boolean => one === other || (one.tagName === other.tagName && MERGED_TAGS.has(one.tagName));

/** For how many of the parts from the first on an element goes on. */
function reachOf(leaves: readonly Leaf[], element: HTMLElement): number {
  const end = leaves.findIndex(({ around }) => !around.some(other => isOne(element, other)));
  return end < 0 ? leaves.length : end;
}

/** The parts of a text inside the elements around them. The one that goes on for longer holds the others, and a program holds none. */
function nest(leaves: readonly Leaf[]): Node[] {
  const nodes: Node[] = [];
  for (let at = 0; at < leaves.length;) {
    const { node, around } = leaves[at];
    const rest = leaves.slice(at);
    const [outer] = around
      .map(element => ({ element, reach: reachOf(rest, element), isProgram: element.tagName === "CODE" }))
      .sort((one, other) => Number(one.isProgram) - Number(other.isProgram) || other.reach - one.reach);
    if (outer) {
      const holder = outer.element.cloneNode(false) as HTMLElement;
      const held = rest.slice(0, outer.reach).map(leaf => ({ node: leaf.node, around: leaf.around.filter(element => !isOne(element, outer.element)) }));
      holder.append(...nest(held));
      nodes.push(holder);
      at += outer.reach;
    } else {
      nodes.push(node);
      at += 1;
    }
  }
  return nodes;
}

/** Parts a text in two at a place, so that a range starts or ends between two of its parts. */
function divide(root: Node, offset: number): void {
  const point = pointAt(root, offset);
  if (point.node instanceof Text && point.offset > 0 && point.offset < point.node.length) point.node.splitText(point.offset);
}

/** The parts of a text before a range, in it and after it. */
function partsOf(root: Node, { start, end }: TextRange): Record<"before" | "chosen" | "after", TextRun[]> {
  divide(root, start);
  divide(root, end);
  const parts: Record<"before" | "chosen" | "after", TextRun[]> = { before: [], chosen: [], after: [] };
  let at = 0;
  for (const run of readRuns(root)) {
    const from = at;
    at += run.text.length;
    if (at <= start) parts.before.push(run);
    else if (from >= end) parts.after.push(run);
    else parts.chosen.push(run);
  }
  return parts;
}

function draw(root: HTMLElement, leaves: readonly Leaf[]): void {
  root.replaceChildren(...nest(leaves));
  root.normalize();
}

/** Changes the elements around the parts of a range. */
function changeAround(root: HTMLElement, range: TextRange, change: (run: TextRun) => readonly HTMLElement[]): void {
  const { before, chosen, after } = partsOf(root, range);
  draw(root, [...before, ...chosen.map(run => ({ node: run.node, around: change(run) })), ...after]);
}

/** Puts something in the place of a range of a text, or nothing. */
export function replaceRange(root: HTMLElement, range: TextRange, node?: Node): void {
  const { before, chosen, after } = partsOf(root, range);
  const previous = before.at(-1)?.around ?? [];
  // What is put between two parts is inside of what holds both.
  const around = chosen[0]?.around ?? previous.filter(element => after[0]?.around.includes(element));
  draw(root, [...before, ...(node ? [{ node, around }] : []), ...after]);
}

/** Whether all that is read in a range has a mark. */
export function isMarked(root: HTMLElement, { start, end }: TextRange, mark: TextMark): boolean {
  let at = 0;
  const read = readRuns(root).filter((run) => {
    const from = at;
    at += run.text.length;
    // A place with nothing chosen has the marks of what it is in.
    return start === end ? from < start && start <= at : from < end && at > start && run.text.trim() !== "";
  });
  return read.length > 0 && read.every(run => hasMark(run, mark));
}

/** Puts a mark on a range of a text, or takes it away when all of the range has it. */
export function toggleMark(root: HTMLElement, range: TextRange, mark: TextMark): void {
  const isTaken = isMarked(root, range, mark);
  changeAround(root, range, (run) => {
    if (isTaken) return run.around.filter(element => !MARK_TAGS[mark].includes(element.tagName));
    const isKept = hasMark(run, mark) || (mark === "code" && run.text === OBJECT);
    return isKept ? run.around : [document.createElement(mark), ...run.around];
  });
}

function linksOf(root: HTMLElement): (TextRange & { element: HTMLElement })[] {
  const links: (TextRange & { element: HTMLElement })[] = [];
  let at = 0;
  for (const { text, around } of readRuns(root)) {
    const element = around.find(isLink);
    const last = links.at(-1);
    if (element && last?.element === element) last.end = at + text.length;
    else if (element) links.push({ element, start: at, end: at + text.length });
    at += text.length;
  }
  return links;
}

/** The link a place of a text is in. */
export function linkAt(root: HTMLElement, offset: number): TextLink | undefined {
  const found = linksOf(root).find(({ start, end }) => start <= offset && offset <= end);
  return found && { start: found.start, end: found.end, address: addressOf(found.element) };
}

/** Makes a range of a text a link to an address, or no link. */
export function setLink(root: HTMLElement, range: TextRange, address: string | null): void {
  const link = document.createElement("a");
  if (address !== null) {
    link.setAttribute("href", address);
    link.dataset.address = encodeURIComponent(address);
    const { title } = linksOf(root).find(({ start, end }) => start < range.end && end > range.start)?.element ?? {};
    if (title) link.title = title;
  }
  changeAround(root, range, ({ around }) => [...(address === null ? [] : [link]), ...around.filter(element => !isLink(element))]);
}

/** Puts a picture in the place of a range of a text. */
export function setPicture(root: HTMLElement, range: TextRange, { address, text }: TextPicture): void {
  const picture = document.createElement("img");
  picture.setAttribute("src", address);
  picture.setAttribute("alt", text);
  picture.dataset.address = encodeURIComponent(address);
  replaceRange(root, range, picture);
}
