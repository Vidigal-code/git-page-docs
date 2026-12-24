import { editableMarkdown } from "./editable-markdown";
import type { Block, Group, Unit } from "./markdown-outline";
import { splice } from "./open-block";

/** The units of a group as the document writes them, and what stands between each and the next. */
export interface Pieces {
  units: string[];
  gaps: string[];
}

export function takeApart(document: string, { units }: Group): Pieces {
  return {
    units: units.map(({ start, end }) => document.slice(start, end)),
    gaps: units.slice(1).map((unit, position) => document.slice(units[position].end, unit.start)),
  };
}

/** What stands between two units of a group that were not beside each other before. */
export function gapOf(document: string, group: Group): string {
  if (group.kind === "flow") return `\n${group.units[0]?.lead.trimEnd() ?? ""}\n`;
  const [first, second] = group.units;
  return group.kind === "list" && second ? document.slice(first.end, second.start) : "\n";
}

/** Whether what stands between two units has a line left empty, which keeps them apart whatever they are. */
const keepsApart = (gap: string): boolean => /\n[\s>]*\n/.test(gap);

/** Whether what comes after a unit is not read as a part of it: a line left empty keeps them apart, and a heading ends with its line. */
export const isSettled = (unit: string | undefined, gap: string): boolean => keepsApart(gap) || /^[\s>]*#/.test(unit ?? "");

/** Leaves a line empty after a unit where what comes next would be read as a part of it. */
export function settleGap({ units, gaps }: Pieces, position: number, apart: string): void {
  const gap = gaps[position];
  if (gap !== undefined && !isSettled(units[position], gap)) gaps[position] = apart;
}

const ITEM_NUMBER = /^([\s>]*)(\d{1,9})(?=[.)])/;

/** An item with another number. The lines under its first one keep their place beside its text when the number is wider or narrower. */
function withNumber(item: string, number: number): string {
  const [, lead = "", written = ""] = ITEM_NUMBER.exec(item) ?? [];
  const [first, ...others] = item.split("\n");
  const wider = String(number).length - written.length;
  const beside = (line: string): string => {
    if (wider === 0 || !line.slice(lead.length).trim()) return line;
    const rest = line.slice(lead.length);
    return line.slice(0, lead.length) + (wider > 0 ? " ".repeat(wider) + rest : rest.replace(new RegExp(`^ {0,${-wider}}`), ""));
  };
  return [lead + number + first.slice(lead.length + written.length), ...others.map(beside)].join("\n");
}

/** Items counted from the number the first of them had, or all with that number in a list that writes it on each. */
export function numbered(items: string[], before: readonly string[]): string[] {
  const [first, second] = before.map(item => Number(ITEM_NUMBER.exec(item)?.[2]));
  if (first === undefined || Number.isNaN(first)) return items;
  return items.map((item, position) => withNumber(item, second === first ? first : first + position));
}

/** A document whose group was put together again, and where each unit of it starts. */
export interface Rebuilt {
  document: string;
  starts: number[];
}

/** The document with the units of a group as they are now. */
export function putTogether(document: string, group: Group, { units, gaps }: Pieces): Rebuilt {
  const { start } = group.units[0];
  const end = group.units.at(-1)?.end ?? start;
  const written = group.kind === "list" ? numbered(units, takeApart(document, group).units) : units;
  const starts: number[] = [];
  let text = "";
  written.forEach((unit, position) => {
    text += position === 0 ? "" : gaps[position - 1];
    starts.push(start + text.length);
    text += unit;
  });
  return { document: splice(document, { start, end }, text), starts };
}

/** The place among the blocks of a document of the `position`th from a unit on. */
export function placeFrom(document: string, unitStart: number, position: number): number {
  const { blocks } = editableMarkdown(document);
  const first = blocks.findIndex(({ start }) => start >= unitStart);
  return first < 0 ? blocks.length - 1 : Math.min(first + position, blocks.length - 1);
}

/** The place of a block among the ones of a unit it is in. */
export const placeWithin = (blocks: readonly Block[], unit: Unit, place: number): number => place - blocks.findIndex(({ start }) => start >= unit.start);
