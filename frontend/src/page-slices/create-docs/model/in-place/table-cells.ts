import type { Block, Range, Unit } from "./markdown-outline";

/** The parts of a line of a table between its pipes, without the spaces around them. A pipe after a backslash is a letter. */
export function cellRanges(line: string): Range[] {
  const parts: Range[] = [];
  let start = 0;
  for (let at = 0; at < line.length; at++) {
    if (line[at] === "\\") at++;
    else if (line[at] === "|") {
      parts.push({ start, end: at });
      start = at + 1;
    }
  }
  parts.push({ start, end: line.length });
  const isEmpty = (part: Range | undefined): boolean => part !== undefined && line.slice(part.start, part.end).trim() === "";
  if (isEmpty(parts.at(0))) parts.shift();
  if (isEmpty(parts.at(-1))) parts.pop();
  return parts.map(({ start: from, end: to }) => {
    const said = line.slice(from, to);
    if (!said.trim()) return { start: from + Math.min(1, said.length), end: from + Math.min(1, said.length) };
    return { start: from + said.length - said.trimStart().length, end: from + said.trimEnd().length };
  });
}

/** The table a cell is in. */
export const tableOf = ({ unit }: Block): Unit => (unit.group.kind === "rows" && unit.group.holder ? unit.group.holder : unit);

/** The line under the heading of a table, without the marks of what holds the table before it. */
export function alignLine(document: string, table: Unit): Range {
  const { start, end } = table.inner ?? table;
  const from = document.indexOf("\n", start) + 1 + table.lead.length;
  const to = document.indexOf("\n", from);
  return { start: from, end: to < 0 ? end : Math.min(to, end) };
}

/** What cells are added and left together: a row, or a whole table. */
export type CellGroup = "row" | "table";

/** The unit of the row of a cell, or of its table. The heading of a table goes with the whole of it. */
export const groupOf = (cell: Block, group: CellGroup): Unit => (group === "table" ? tableOf(cell) : cell.unit);

/** The cells that go when a row or a table does. */
export function cellsOf(blocks: readonly Block[], cell: Block, group: CellGroup): Block[] {
  const unit = groupOf(cell, group);
  const isWhole = unit === tableOf(cell);
  return blocks.filter(other => other.kind === "cell" && (isWhole ? tableOf(other) : other.unit) === unit);
}
