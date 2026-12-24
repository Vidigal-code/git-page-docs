import { canAlign, canLevel } from "./block-shape";
import { editableMarkdown } from "./editable-markdown";
import type { Block, Group, Unit } from "./markdown-outline";
import { isBlank, openBlock, splice } from "./open-block";
import { cellsOf, groupOf, type CellGroup } from "./table-cells";
import { gapOf, isSettled, placeFrom, placeWithin, putTogether, settleGap, takeApart } from "./unit-pieces";

/** A document after a change, and the place of the block that is written next; -1 when the document has none left. */
export interface BlockChange {
  markdown: string;
  block: number;
}

/** What can be done to a block where it stands. */
export interface BlockAbilities {
  /** Whether it can be a heading of any level, or a paragraph. */
  canLevel: boolean;
  canAlign: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

type Act = "move" | "remove" | "copy";
/** The groups in which something that stands alone is taken with what holds it: nothing would be left there, or nothing is beside it. */
const TAKEN_WHOLE: Readonly<Record<Act, ReadonlySet<Group["kind"]>>> = {
  move: new Set(["flow", "list", "rows"]),
  remove: new Set(["flow", "list"]),
  copy: new Set(["flow"]),
};

/** What an act on a block is done to: its unit, or what holds it. An element of HTML says something of its own, so it is never taken with what it holds. */
function actedOn({ unit }: Block, act: Act): Unit {
  let found = unit;
  for (let { holder } = found.group; holder && !found.group.element; { holder } = found.group) {
    // What an item of a list holds stands under the text of the item, so it is never all there is.
    const isAlone = found.group.units.length === 1 && holder.group.kind !== "list";
    const isWhole = (isAlone || found.group.kind === "list" && found.group.units.length === 1) && TAKEN_WHOLE[act].has(found.group.kind);
    if (!isWhole && !found.group.units[0].sharesLine) break;
    found = holder;
  }
  return found;
}

/** What can be done to a block where it stands. */
export function blockAbilities(markdown: string, place: number): BlockAbilities {
  const { document, block } = openBlock(markdown, place);
  const { group, ...unit } = actedOn(block, "move");
  const position = group.units.findIndex(({ start }) => start === unit.start);
  return { canLevel: canLevel(document, block), canAlign: canAlign(document, block), canMoveUp: position > 0, canMoveDown: position < group.units.length - 1 };
}

/** The document with a copy of a block after it. */
export function withBlockCopied(markdown: string, place: number): BlockChange {
  const { document, blocks, block, close } = openBlock(markdown, place);
  const unit = actedOn(block, "copy");
  const { group } = unit;
  const position = group.units.indexOf(unit);
  const pieces = takeApart(document, group);
  pieces.units.splice(position, 0, pieces.units[position]);
  pieces.gaps.splice(position, 0, gapOf(document, group));
  const next = putTogether(document, group, pieces);
  return { markdown: close(next.document), block: placeFrom(next.document, next.starts[position + 1], placeWithin(blocks, unit, place)) };
}

/** The document with a block one place before or after the one it has; as it is when there is none. */
export function withBlockMoved(markdown: string, place: number, step: 1 | -1): BlockChange {
  const { document, blocks, block, close } = openBlock(markdown, place);
  const unit = actedOn(block, "move");
  const { group } = unit;
  const from = group.units.indexOf(unit);
  const to = from + step;
  if (to < 0 || to >= group.units.length) return { markdown, block: place };
  const pieces = takeApart(document, group);
  [pieces.units[from], pieces.units[to]] = [pieces.units[to], pieces.units[from]];
  if (group.kind === "flow") {
    const first = Math.min(from, to);
    for (const position of [first - 1, first, first + 1]) settleGap(pieces, position, gapOf(document, group));
  }
  const next = putTogether(document, group, pieces);
  return { markdown: close(next.document), block: placeFrom(next.document, next.starts[to], placeWithin(blocks, unit, place)) };
}

/** What is left between two units once the one that was between them is gone: the addresses the document writes there stay. */
function gapLeft(before: string | undefined, after: string | undefined, previous: string | undefined): string {
  if (before === undefined) return after === undefined || isBlank(after) ? "" : after.trimStart();
  if (after === undefined) return isBlank(before) ? "" : before.trimEnd();
  if (isBlank(before)) return isBlank(after) && !isSettled(previous, after) ? before : after;
  return isBlank(after) ? before : before.trimEnd() + after;
}

/** The lines left empty after the only unit of an element: they go with it, for the ones before it to be all there are. */
const emptyAfter = (document: string, { end, group }: Unit): string => (group.element ? /^[\s>]*\n/.exec(document.slice(end))?.[0] ?? "" : "");

/** A document without one of its units. */
function withoutUnit(document: string, unit: Unit): string {
  const { group } = unit;
  const position = group.units.indexOf(unit);
  const { units, gaps } = takeApart(document, group);
  if (group.kind === "list" && units.length > 1) {
    const left = { units: units.filter((_, other) => other !== position), gaps: gaps.filter((_, other) => other !== Math.max(position - 1, 0)) };
    return putTogether(document, group, left).document;
  }
  const [previous, next] = [group.units[position - 1], group.units[position + 1]];
  const end = previous || next ? unit.end : unit.end + emptyAfter(document, unit).length;
  return splice(document, { start: previous?.end ?? unit.start, end: next?.start ?? end }, gapLeft(gaps[position - 1], gaps[position], units[position - 1]));
}

/** The document without a block, and the block before it to be written next, or the first one left. */
export function withBlockRemoved(markdown: string, place: number): BlockChange {
  const { document, blocks, block, close } = openBlock(markdown, place);
  const unit = actedOn(block, "remove");
  const next = withoutUnit(document, unit);
  const first = place - placeWithin(blocks, unit, place);
  const count = editableMarkdown(next).blocks.length;
  return { markdown: close(next), block: Math.min(Math.max(first - 1, 0), count - 1) };
}

/** Whether a block is a cell, and no cell of its row, or of its table, says anything. */
export function isEmptyGroup(markdown: string, place: number, group: CellGroup): boolean {
  const { document, blocks, block } = openBlock(markdown, place);
  return block.kind === "cell" && cellsOf(blocks, block, group).every(({ start, end }) => isBlank(document.slice(start, end)));
}

/** A document some of whose blocks are gone, and how many they were. */
export interface ShorterDocument {
  markdown: string;
  gone: number;
}

/** The document without the row of a cell, or without its table. */
export function withoutGroup(markdown: string, place: number, group: CellGroup): ShorterDocument {
  const { document, blocks, block, close } = openBlock(markdown, place);
  return { markdown: close(withoutUnit(document, groupOf(block, group))), gone: cellsOf(blocks, block, group).length };
}
