import { Lexer, type Token, type Tokens } from "marked";
import { isOneOf } from "../project";
import { attributeOf, htmlTags, type HtmlTag } from "./html-pieces";
import { NestedText } from "./nested-text";
import { cellRanges } from "./table-cells";

export const BLOCK_ALIGNS = ["left", "center", "right"] as const;
export type BlockAlign = (typeof BLOCK_ALIGNS)[number];

/**
 * A part of a document that is written on its own: a heading, a paragraph,
 * what an item of a list says, a cell of a table, a block of code, a piece of
 * HTML, or a line across the page, which says nothing.
 */
export type BlockKind = "heading" | "paragraph" | "item" | "cell" | "code" | "html" | "divider";

/** What stands among its like: paragraphs, lists and tables in the document or in a quote, items in a list, rows in a table. */
export interface Group {
  kind: "flow" | "list" | "rows";
  units: Unit[];
  /** What holds the group; absent for the document itself. */
  holder?: Unit;
  /** The element that holds the group, when a piece of HTML opens one around it: what is done to a unit of it stays inside. */
  element?: HeldElement;
}

/** An element that holds units of the document. */
interface HeldElement {
  /** How it aligns them. */
  align?: BlockAlign;
}

export interface Range {
  start: number;
  end: number;
}

/** The lines of a document that are moved, copied and removed at once. */
export interface Unit extends Range {
  group: Group;
  /** What stands before the unit on its first line for what holds it: the marks of the quotes it is in, and the room of an item. */
  lead: string;
  /** Whether the unit starts on the line of what holds it, after its mark: its lines are not its own. */
  sharesLine: boolean;
  /** How an element around the unit alone aligns it. The unit is then the lines of that element, and `inner` its own. */
  align?: BlockAlign;
  inner?: Range;
  /** How an element the unit shares with others aligns it. */
  region?: BlockAlign;
  /** The tag the unit is, when it opens or closes an element that holds what comes after or before it. */
  tag?: LoneTag;
}

export interface Block extends Range {
  kind: BlockKind;
  /** What is moved, copied and removed with the block. */
  unit: Unit;
  /** The level of a heading. */
  level?: number;
  /** How the block is aligned, when the document says it. */
  align?: BlockAlign;
  /** The place of the column a cell is in. */
  column?: number;
  /** What a block of code says after its fence. */
  info?: string;
  /** Whether a piece of HTML opens an element it never closes, which holds all that comes after it. */
  isUnclosed?: boolean;
}

/** The blocks of a document, in the order the page draws them, and what of its syntax each was read from. */
export interface MarkdownOutline {
  blocks: Block[];
  /** The place in `blocks` of what was read from a token. */
  places: ReadonlyMap<object, number>;
}

/** An element opened or closed on lines of its own, with what it holds on the lines between. */
interface LoneTag {
  name: string;
  closes: boolean;
  align?: BlockAlign;
}

/** An element a piece of HTML opens and leaves open: the piece that closes the last of them, and how they align what is between the two. */
interface OpenedElement {
  end?: Token;
  align?: BlockAlign;
}

/** The element that ends where a text that stands on its own begins, so it holds none. */
const HOLDS_NO_BLOCK = "p";
/** The element whose side is its own, and not the one of what is in it. */
const PLACED_ELEMENT = "table";
/** What marks a quote as an alert, at the start of its first paragraph. */
const ALERT_MARK = /^\s*\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\S\n]*(?:\n|$)/;
/** What the page draws nothing of where the document writes it. */
const SILENT_TOKENS: ReadonlySet<string> = new Set(["space", "footnote"]);
/** The list of the footnotes, which stands before everything else and is written nowhere. */
const FOOTNOTE_LIST = "footnotes";
/** The one empty line a document starts with, which is read as a part of what stands before it. */
const FIRST_EMPTY_LINE = /^\n(?![ \t]*(?:\n|$))/;
/** The address a document gives a name to, which is read as nothing that is drawn. */
const DEFINITION = Lexer.rules.block.gfm.def;

const alignOf = (value: string | null | undefined): BlockAlign | undefined => (isOneOf(BLOCK_ALIGNS, value) ? value : undefined);

/** The side a tag says for its element. */
export const sideOf = (tag: HtmlTag): BlockAlign | undefined => alignOf(attributeOf(tag, "align")?.value.trim().toLowerCase());
/** The side a tag says for what its element holds. */
const innerSideOf = (tag: HtmlTag): BlockAlign | undefined => (tag.name === PLACED_ELEMENT ? undefined : sideOf(tag));

/** The tag a piece of HTML is, when there is nothing else in it. */
function onlyTag(piece: string): HtmlTag | undefined {
  const [tag] = htmlTags(piece);
  return tag?.raw === piece && tag.kind !== "stands" ? tag : undefined;
}

/** The elements opened by the pieces of HTML of a document and not closed yet. */
class OpenElements {
  private readonly opened: { tag: HtmlTag; by: Token }[] = [];
  /** How many of each name there are, for a tag that closes none to be told at once. */
  private readonly count = new Map<string, number>();

  /** Opens and closes what a piece does. Answers the pieces that have no element open any more. */
  read(piece: Token): Token[] {
    return htmlTags(piece.raw).flatMap((tag) => {
      if (tag.kind === "closes") return this.close(tag.name);
      if (tag.kind === "opens" && tag.name !== HOLDS_NO_BLOCK) this.open(tag, piece);
      return [];
    });
  }

  private open(tag: HtmlTag, by: Token): void {
    this.opened.push({ tag, by });
    this.count.set(tag.name, (this.count.get(tag.name) ?? 0) + 1);
  }

  /** Closes the last element of a name, with the ones left open in it. */
  private close(name: string): Token[] {
    const done: Token[] = [];
    while (this.count.get(name)) {
      const last = this.opened.pop();
      if (!last) break;
      this.count.set(last.tag.name, (this.count.get(last.tag.name) ?? 1) - 1);
      if (this.opened.at(-1)?.by !== last.by) done.push(last.by);
      if (last.tag.name === name) break;
    }
    return done;
  }

  /** The tags of a piece whose elements are open. The last piece has the last of them. */
  of(piece: Token): HtmlTag[] {
    const start = this.opened.findLastIndex(({ by }) => by !== piece) + 1;
    return this.opened.slice(start).map(({ tag }) => tag);
  }
}

/** What each piece of HTML that opens more elements than it closes leaves open. */
function openedElements(tokens: readonly Token[]): ReadonlyMap<Token, OpenedElement> {
  const left = new Map<Token, OpenedElement>();
  const elements = new OpenElements();
  for (const token of tokens) {
    if (token.type !== "html") continue;
    for (const piece of elements.read(token)) left.set(piece, { ...left.get(piece), end: token });
    const open = elements.of(token);
    if (open.length > 0) left.set(token, { align: open.map(innerSideOf).findLast(side => side !== undefined) });
    else left.delete(token);
  }
  return left;
}

/** How what holds a unit aligns it, when something does: an element it shares with others, or the one its group is in. */
export function regionOf({ region, group: { element, holder } }: Unit): BlockAlign | undefined {
  if (region || !element || !holder) return region;
  return element.align ?? holder.align ?? regionOf(holder);
}

/**
 * The elements of a flow that hold its other units: one that aligns a single
 * unit becomes a part of it, and one that aligns several says so to each.
 */
function readAlignment(group: Group): void {
  const isPair = (open: Unit | undefined, close: Unit | undefined): boolean =>
    Boolean(open?.tag?.align && !open.tag.closes && close?.tag?.closes && close.tag.name === open.tag.name);
  const units: Unit[] = [];
  for (let position = 0; position < group.units.length; position++) {
    const [open, unit, close] = group.units.slice(position, position + 3);
    if (unit && !unit.tag && isPair(open, close)) {
      Object.assign(unit, { align: open.tag?.align, inner: { start: unit.start, end: unit.end }, start: open.start, end: close.end });
      units.push(unit);
      position += 2;
    } else units.push(open);
  }
  group.units = units;
  const opened: LoneTag[] = [];
  for (const unit of units) {
    if (unit.tag?.closes) opened.pop();
    else if (unit.tag) opened.push(unit.tag);
    else unit.region = opened.findLast(tag => tag.align)?.align;
  }
}

/** What a token was read from. The lines of an item that follow one another are read with a break too many between them. */
const rawOf = (token: Token): string => (token.type === "text" ? token.raw.replaceAll("\n\n", "\n") : token.raw);

/** Where a text has what a token was read from, at a place or after the addresses that are given a name there; -1 when it has it in neither. */
function placeOfRaw(text: string, raw: string, from: number): number {
  let at = from;
  while (!text.startsWith(raw, at)) {
    const [definition] = DEFINITION.exec(text.slice(at)) ?? [];
    if (!definition) return -1;
    at += definition.length;
  }
  return at;
}

/** Tokens that follow one another, and how far they were read. */
interface Flow {
  tokens: readonly Token[];
  text: NestedText;
  opened: ReadonlyMap<Token, OpenedElement>;
  /** The place of the token that is read next, and where the text has it. */
  at: number;
  from: number;
}

/** A token, where the text it was read from has it, and the unit it belongs to. */
interface Placed<T extends Token = Token> {
  token: T;
  raw: string;
  from: number;
  text: NestedText;
  unit: Unit;
  /** Whether the unit is the item of a list the token is the first thing of. */
  isItem: boolean;
}

/** Reads where a document writes each of its texts, out of what its syntax was read as. */
class OutlineReader {
  readonly blocks: Block[] = [];
  readonly places = new Map<object, number>();

  constructor(private readonly document: string) {}

  /** Reads tokens that follow one another. `item` is the item of a list they are in: the first of them is the item itself. */
  readFlow(tokens: readonly Token[], text: NestedText, group: Group, item?: Unit): void {
    this.readUnits({ tokens, text, opened: openedElements(tokens), at: 0, from: 0 }, group, { item });
  }

  /** Reads the units of a group, up to the token that ends what holds them. */
  private readUnits(flow: Flow, group: Group, { item, end }: { item?: Unit; end?: Token } = {}): void {
    let own = item;
    while (flow.at < flow.tokens.length && flow.tokens[flow.at] !== end) {
      const placed = this.nextOf(flow);
      if (!placed || SILENT_TOKENS.has(placed.token.type)) continue;
      const unit = own ?? this.addUnit(group, placed);
      this.readToken({ ...placed, unit, isItem: own !== undefined });
      own = undefined;
      const opened = flow.opened.get(placed.token);
      const block = this.blockOf(placed.token);
      if (opened && block) this.readElement(flow, block, opened);
    }
    readAlignment(group);
  }

  /** The next token of a flow, where its text has it; undefined for one the page draws somewhere else, and where it cannot be told. */
  private nextOf(flow: Flow): Omit<Placed, "unit" | "isItem"> | undefined {
    const { tokens, text } = flow;
    const token = tokens[flow.at++];
    if (token.type === FOOTNOTE_LIST) {
      flow.from = FIRST_EMPTY_LINE.test(text.value) ? 1 : 0;
      return undefined;
    }
    const raw = rawOf(token);
    const from = placeOfRaw(text.value, raw, flow.from);
    // What was not read as it is written leaves no place to be told by, nor does what comes after it.
    if (from < 0) flow.at = tokens.length;
    else flow.from = from + raw.length;
    return from < 0 ? undefined : { token, raw, from, text };
  }

  /** Reads what a piece of HTML that says something of its own holds, up to the piece that ends it. */
  private readElement(flow: Flow, own: Block, { end, align }: OpenedElement): void {
    const { unit } = own;
    if (!end) {
      own.isUnclosed = true;
      return;
    }
    const count = this.blocks.length;
    this.readUnits(flow, { kind: "flow", units: [], holder: unit, element: { align } }, { end });
    const last = this.nextOf(flow);
    if (!last) return;
    const { raw, from, text } = last;
    const lastLetter = text.at(from + raw.trimEnd().length);
    unit.end = Math.max(unit.end, lastLetter);
    // With no text between them, the two are one piece.
    if (this.blocks.length === count) own.end = lastLetter;
  }

  private addUnit(group: Group, { text, from, raw }: Pick<Placed, "text" | "from" | "raw">): Unit {
    const first = text.at(from);
    // What starts after the mark of what holds it, on the same line, begins there and not with the line.
    const line = this.document.lastIndexOf("\n", first - 1) + 1;
    const lead = this.document.slice(line, first);
    const sharesLine = !/^[\s>]*$/.test(lead);
    const unit: Unit = { group, lead: sharesLine ? "" : lead, sharesLine, start: sharesLine ? first : line, end: text.at(from + raw.trimEnd().length) };
    group.units.push(unit);
    return unit;
  }

  private addBlock(token: object, block: Block): void {
    this.places.set(token, this.blocks.length);
    this.blocks.push(block);
  }

  /** What was read from a token that has a text of its own. */
  private blockOf(token: object): Block | undefined {
    const place = this.places.get(token);
    return place === undefined ? undefined : this.blocks[place];
  }

  private readToken({ token, ...place }: Placed): void {
    if (token.type === "heading") this.readHeading({ token: token as Tokens.Heading, ...place });
    else if (token.type === "paragraph" || token.type === "text") this.readParagraph({ token, ...place });
    else if (token.type === "code") this.readCode({ token: token as Tokens.Code, ...place });
    else if (token.type === "list") this.readList({ token: token as Tokens.List, ...place });
    else if (token.type === "blockquote") {
      const quote = token as Tokens.Blockquote;
      this.readFlow(quote.tokens, place.text.inside(place.from, place.raw, quote.text), { kind: "flow", units: [], holder: place.unit });
    } else if (token.type === "table") this.readTable({ token: token as Tokens.Table, ...place });
    else if (token.type === "html") this.readHtml({ token, ...place });
    else if (token.type === "hr") this.addWhole({ kind: "divider" }, { token, ...place });
  }

  /** Adds a block that is all a token was read from, but the spaces around it. */
  private addWhole(block: Pick<Block, "kind" | "align">, { token, raw, from, text, unit }: Placed): void {
    const said = raw.trim();
    const start = from + raw.indexOf(said);
    this.addBlock(token, { ...block, start: text.at(start), end: text.at(start + said.length), unit });
  }

  /** A tag alone holds what is between it and the one that closes it, and is no text of the document itself. */
  private readHtml(place: Placed): void {
    const piece = place.raw.trim();
    const alone = onlyTag(piece);
    if (alone) {
      if (alone.name !== HOLDS_NO_BLOCK) place.unit.tag = { name: alone.name, closes: alone.kind === "closes", align: innerSideOf(alone) };
      return;
    }
    const [first] = htmlTags(piece);
    if (first?.start !== 0 || first.kind === "closes") return;
    this.addWhole({ kind: "html", align: sideOf(first) }, place);
  }

  private readHeading({ token, raw, from, text, unit }: Placed<Tokens.Heading>): void {
    const mark = /^ {0,3}#{1,6}[ \t]*/.exec(raw)?.[0].length ?? 0;
    const at = from + Math.max(raw.indexOf(token.text, mark), mark);
    this.addBlock(token, { kind: "heading", level: token.depth, start: text.at(at), end: text.at(at + token.text.length), unit });
  }

  private readParagraph({ token, raw, from, text, unit, isItem }: Placed): void {
    const isQuoted = unit.group.holder !== undefined && !unit.group.element && unit.group.units[0] === unit;
    const mark = isQuoted ? ALERT_MARK.exec(raw)?.[0].length ?? 0 : 0;
    const said = raw.slice(mark);
    const start = text.at(from + mark + said.length - said.trimStart().length);
    const end = Math.max(start, text.at(from + raw.trimEnd().length));
    this.addBlock(token, { kind: isItem ? "item" : "paragraph", start, end, unit });
  }

  private readCode({ token, raw, from, text, unit }: Placed<Tokens.Code>): void {
    this.addBlock(token, { kind: "code", info: token.lang ?? "", start: text.at(from), end: text.at(from + raw.trimEnd().length), unit });
  }

  private readList({ token, from, text, unit }: Placed<Tokens.List>): void {
    const group: Group = { kind: "list", units: [], holder: unit };
    let at = from;
    for (const item of token.items) {
      if (!text.value.startsWith(item.raw, at)) return;
      const own = this.addUnit(group, { text, from: at, raw: item.raw });
      this.readFlow(item.tokens, text.inside(at, item.raw, item.text), { kind: "flow", units: [], holder: own }, own);
      at += item.raw.length;
    }
  }

  private readTable({ token, raw, from, text, unit }: Placed<Tokens.Table>): void {
    const group: Group = { kind: "rows", units: [], holder: unit };
    let at = from;
    raw.split("\n").forEach((line, position) => {
      const lineStart = at;
      at += line.length + 1;
      // The second line says how the columns are aligned.
      const cells = position === 0 ? token.header : token.rows[position - 2];
      if (position === 1 || !cells) return;
      const row = position === 0 ? unit : this.addUnit(group, { text, from: lineStart, raw: line });
      cellRanges(line).slice(0, cells.length).forEach((range, column) => {
        this.addBlock(cells[column], { kind: "cell", column, align: alignOf(token.align[column]), start: text.at(lineStart + range.start), end: text.at(lineStart + range.end), unit: row });
      });
    });
  }
}

/** The unit of a document, or of an element of it, that a unit is or is in: not one of a list, a table or a quote. */
export function outermost(unit: Unit): Unit {
  let found = unit;
  while (found.group.holder && !found.group.element) found = found.group.holder;
  return found;
}

/** Where a document writes each of its texts. `start` is where its text begins, after its front matter. */
export function outlineOf(tokens: readonly Token[], document: string, start: number): MarkdownOutline {
  const reader = new OutlineReader(document);
  reader.readFlow(tokens, NestedText.from(document, start), { kind: "flow", units: [] });
  for (const block of reader.blocks) {
    const outer = outermost(block.unit);
    if (block.kind !== "cell") block.align ??= outer.align ?? regionOf(outer);
  }
  return { blocks: reader.blocks, places: reader.places };
}
