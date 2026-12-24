import { isEmptyGroup, withBlockRemoved, withoutGroup, type BlockChange } from "./block-changes";
import { alignedLines } from "./block-shape";
import { blockText, withoutBlankLines, writtenAs } from "./block-text";
import { editableMarkdown, withPlainLines } from "./editable-markdown";
import { outermost, type Block, type Unit } from "./markdown-outline";
import { afterLead, continuation, isBlank, openBlock, splice, spliceApart, type OpenedBlock } from "./open-block";
import { alignLine, cellRanges, tableOf } from "./table-cells";
import { gapOf, numbered, placeFrom, putTogether, settleGap, takeApart, type Rebuilt } from "./unit-pieces";

/** What is added after a block: one more of its like, or anything else after the whole of what the block is in. */
export const ADDED_KINDS = ["like", "text", "heading", "list", "numbers", "tasks", "quote", "note", "code", "table", "divider"] as const;
export type AddedKind = (typeof ADDED_KINDS)[number];

/** What is put in a document, and what it says until something is written there. */
export interface NewBlock {
  kind: AddedKind;
  text: string;
}

/** What each thing that is added is written as, but one more of what is there already. */
const SNIPPETS: Readonly<Record<Exclude<AddedKind, "like">, (text: string) => string>> = {
  text: text => text,
  heading: text => `## ${text}`,
  list: text => `- ${text}`,
  numbers: text => `1. ${text}`,
  tasks: text => `- [ ] ${text}`,
  quote: text => `> ${text}`,
  note: text => `> [!NOTE]\n> ${text}`,
  code: text => `\`\`\`\n${text}\n\`\`\``,
  table: text => `| ${text} |  |\n| --- | --- |\n|  |  |`,
  divider: () => "---",
};

const ITEM_MARK = /^[\s>]*(?:[-*+]|\d{1,9}[.)])[ \t]+/;

/** How an item of a list begins, for another to begin the same way: a task that is done leaves the next one to be done. */
function itemHead(document: string, { start, end }: Unit): string {
  const item = document.slice(start, end);
  const mark = ITEM_MARK.exec(item)?.[0] ?? "- ";
  return mark + (/^\[[ xX]\][ \t]+/.test(item.slice(mark.length)) ? "[ ] " : "");
}

/** What another unit of the group of a unit begins with. */
const headLike = (document: string, unit: Unit): string => (unit.group.kind === "list" ? itemHead(document, unit) : unit.lead);

/** What one more like a block is written as: a heading of its level, or a text. */
const oneLike = ({ level }: Block, text: string): string => (level ? `${"#".repeat(level)} ${text}` : text);

/** Puts one more unit in the group of another, before it or after it. */
function insertBeside(document: string, unit: Unit, { text, isAfter }: { text: string; isAfter: boolean }): Rebuilt & { at: number } {
  const { group } = unit;
  const position = group.units.indexOf(unit) + (isAfter ? 1 : 0);
  const pieces = takeApart(document, group);
  const apart = gapOf(document, group);
  pieces.units.splice(position, 0, text);
  pieces.gaps.splice(Math.max(position - 1, 0), 0, apart);
  if (group.kind === "flow") settleGap(pieces, position, apart);
  const next = putTogether(document, group, pieces);
  return { ...next, at: next.starts[position] };
}

/** A document with no block and what is written in it first, after what else it says. */
function withFirstBlock(markdown: string, { kind, text }: NewBlock): BlockChange {
  const said = markdown.trimEnd();
  const written = kind === "like" ? text : SNIPPETS[kind](text);
  return { markdown: splice(said, { start: said.length, end: said.length }, `${said ? "\n\n" : ""}${written}\n`), block: 0 };
}

/** What is written in a new row of a table, and in which of its columns. */
export interface RowText {
  column: number;
  text: string;
}

/** Puts one more row after the one of a cell. */
function insertRow({ document, block }: OpenedBlock, { column, text }: RowText): BlockChange {
  const table = tableOf(block);
  const line = alignLine(document, table);
  const columns = cellRanges(document.slice(line.start, line.end)).length;
  const row = Array.from({ length: columns }, (_, each) => (each === column ? text : ""));
  const after = block.unit === table ? line.end : block.unit.end;
  const next = splice(document, { start: after, end: after }, `\n${table.lead}| ${row.join(" | ")} |`);
  return { markdown: next, block: placeFrom(next, after + 1, column) };
}

/** Puts something new after a block. */
function insertNew(opened: OpenedBlock, { kind, text }: NewBlock): BlockChange {
  const { document, block } = opened;
  if (kind === "like" && block.kind === "cell") return insertRow(opened, { column: block.column ?? 0, text });
  const isBesideText = kind === "like" && !block.unit.sharesLine;
  const unit = isBesideText ? block.unit : outermost(block.unit);
  const [head, written] = kind === "like" ? [headLike(document, unit), oneLike(block, text)] : [unit.lead, SNIPPETS[kind](text)];
  const next = insertBeside(document, unit, { text: head + afterLead(written, unit.lead), isAfter: true });
  return { markdown: next.document, block: placeFrom(next.document, next.at, 0) };
}

/** The document with something new after a block, to be written next. A document that has none is written from its start. */
export function withBlockAdded(markdown: string, place: number, added: NewBlock): BlockChange {
  if (editableMarkdown(withPlainLines(markdown)).blocks.length === 0) return withFirstBlock(markdown, added);
  const opened = openBlock(markdown, place);
  const next = insertNew(opened, added);
  return { markdown: opened.close(next.markdown), block: next.block };
}

/** The document with one more row after the one of a cell, to be written next. */
export function withRowAdded(markdown: string, place: number, row: RowText): BlockChange {
  const opened = openBlock(markdown, place);
  const next = insertRow(opened, row);
  return { markdown: opened.close(next.markdown), block: next.block };
}

/**
 * The document with a text in the place of an item of a list, to be written
 * next: the items after it are a list of their own, which goes on counting.
 * The last item, and one of a list that is inside of something, has the text
 * after all of the list.
 */
export function withListLeft(markdown: string, place: number, text: string): BlockChange {
  const { document, block, close } = openBlock(markdown, place);
  const { unit } = block;
  const { group } = unit;
  const position = group.units.indexOf(unit);
  const last = group.units.slice(position + 1).at(-1);
  const list = outermost(unit);
  const isInside = group.kind !== "list" || group.holder !== list;
  if (isInside || !last) {
    const added = withBlockAdded(markdown, place, { kind: "text", text });
    return { markdown: withBlockRemoved(added.markdown, place).markdown, block: added.block - 1 };
  }
  const { units, gaps } = takeApart(document, group);
  const others = numbered(units.slice(position + 1), units.slice(position)).map((item, next) => (next === 0 ? "" : gaps[position + next]) + item);
  const said = list.lead + text;
  const range = { start: unit.start, end: last.end };
  const own = spliceApart(splice(document, range, `${said}\n${others.join("")}`), { start: unit.start, end: unit.start + said.length }, { text: said, lead: list.lead });
  return { markdown: close(own), block: placeFrom(own, own.indexOf(said, unit.start), 0) };
}

/**
 * The document with a text after a table whose last row says nothing, to be
 * written next. The row is gone, or the whole table when none of it says
 * anything. Undefined when something of the row is written.
 */
export function withTableLeft(markdown: string, place: number, text: string): BlockChange | undefined {
  if (!isEmptyGroup(markdown, place, "row")) return undefined;
  const added = withBlockAdded(markdown, place, { kind: "text", text });
  const { markdown: left, gone } = withoutGroup(added.markdown, place, isEmptyGroup(markdown, place, "table") ? "table" : "row");
  return { markdown: left, block: added.block - gone };
}

/** The two parts a text is split in, and what one with nothing in it says until something is written there. */
export interface SplitText {
  before: string;
  after: string;
  hint: string;
}

const isText = ({ kind }: Block): boolean => kind === "heading" || kind === "paragraph" || kind === "item";

/**
 * The document with the text of a block split in two: the second part is one
 * more of its like, with what was under the block, and is written next. A
 * text that is split before its first letter stays as it is, with a new one
 * before it. Undefined for a block that has no like after it.
 */
export function withBlockSplit(markdown: string, place: number, { before, after, hint }: SplitText): BlockChange | undefined {
  const { document, block, close } = openBlock(markdown, place);
  const { unit } = block;
  if (!isText(block) || unit.sharesLine) return undefined;
  const { group } = unit;
  const lead = headLike(document, unit);
  const like = (text: string): string => {
    const lines = lead + afterLead(withoutBlankLines(text), continuation(lead, lead.length));
    return unit.align ? alignedLines({ text: lines, lead: unit.lead }, unit.align) : lines;
  };
  if (before === "" && after !== "") {
    const next = insertBeside(document, unit, { text: like(hint), isAfter: false });
    return { markdown: close(next.document), block: placeFrom(next.document, next.at, 0) };
  }
  const own = document.slice(unit.start, unit.end);
  const head = own.slice(0, block.start - unit.start) + writtenAs(document, block, before || hint);
  const tail = own.slice(block.end - unit.start);
  const position = group.units.indexOf(unit);
  const pieces = takeApart(document, group);
  pieces.units.splice(position, 1, ...(group.kind === "list" ? [head, like(after || hint) + tail] : [head + tail, like(after || hint)]));
  const apart = gapOf(document, group);
  pieces.gaps.splice(position, 0, apart);
  if (group.kind === "flow") settleGap(pieces, position + 1, apart);
  const next = putTogether(document, group, pieces);
  return { markdown: close(next.document), block: placeFrom(next.document, next.starts[position + 1], 0) };
}

/** The document with a block written at the end of the one before it. Undefined when that one is not a text beside it. */
export function withBlockJoined(markdown: string, place: number): BlockChange | undefined {
  const { document, blocks, block, close } = openBlock(markdown, place);
  const previous = blocks[place - 1];
  const { group } = block.unit;
  const position = group.units.indexOf(block.unit);
  if (!previous || !isText(block) || !isText(previous) || previous.unit !== group.units[position - 1]) return undefined;
  if (!isBlank(document.slice(previous.unit.end, block.unit.start))) return undefined;
  const text = writtenAs(document, previous, blockText(document, place));
  const under = group.kind === "list" ? document.slice(block.end, block.unit.end) : "";
  const pieces = takeApart(document, group);
  const own = pieces.units[position - 1];
  const at = previous.end - previous.unit.start;
  pieces.units.splice(position - 1, 2, own.slice(0, at) + text + own.slice(at) + under);
  pieces.gaps.splice(position - 1, 1);
  return { markdown: close(putTogether(document, group, pieces).document), block: place - 1 };
}
