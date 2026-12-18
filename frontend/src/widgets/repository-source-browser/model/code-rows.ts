/** The longest stretch of a line shown on one row; the rest of the line continues on the rows below. */
export const MAX_ROW_COLUMNS = 1000;
/** Columns a tab takes, the same as `tab-size` of the code surface. */
export const TAB_COLUMNS = 4;

/** One row of the code surface: a line, or a stretch of a line too long for one row. */
export interface CodeRow {
  /** Index of the line in `lines`. */
  readonly line: number;
  /** Where the row begins and ends in the line. */
  readonly start: number;
  readonly end: number;
  /** Line number, on the first row of a line only. */
  readonly number?: number;
}

export interface CodeRows {
  readonly lines: readonly string[];
  readonly rows: readonly CodeRow[];
  /** Columns of the widest row, to size the surface before its rows are drawn. */
  readonly columns: number;
}

/** A piece of a line with the style the highlighter gave it. */
export interface RowToken {
  readonly content: string;
}

const LINE_BREAK = /\r\n|\r|\n/;
/** A character above this code point takes two code units. */
const LAST_SINGLE_UNIT_CODE_POINT = 0xffff;

/** Where a row that begins at `start` ends, without cutting a character made of two code units. */
function rowEnd(line: string, start: number): number {
  const end = Math.min(start + MAX_ROW_COLUMNS, line.length);
  if (end === line.length) return end;
  const last = line.codePointAt(end - 1) ?? 0;
  return last > LAST_SINGLE_UNIT_CODE_POINT ? end + 1 : end;
}

function countColumns(line: string, start: number, end: number): number {
  let columns = end - start;
  for (let index = line.indexOf("\t", start); index !== -1 && index < end; index = line.indexOf("\t", index + 1)) {
    columns += TAB_COLUMNS - 1;
  }
  return columns;
}

/**
 * The rows a file is shown in. Every character is on a row, so a minified file
 * with a line of hundreds of thousands of characters is drawn as short rows
 * instead of one row no screen can lay out.
 */
export function buildCodeRows(content: string): CodeRows {
  const lines = content.split(LINE_BREAK);
  const rows: CodeRow[] = [];
  let columns = 0;
  lines.forEach((line, index) => {
    let start = 0;
    do {
      const end = rowEnd(line, start);
      rows.push(start === 0 ? { line: index, start, end, number: index + 1 } : { line: index, start, end });
      columns = Math.max(columns, countColumns(line, start, end));
      start = end;
    } while (start < line.length);
  });
  return { lines, rows, columns };
}

/** The tokens of a line that fall on a row, cut at its edges, each with the column it begins at. */
export function sliceRowTokens<T extends RowToken>(tokens: readonly T[], start: number, end: number): Array<T & { start: number }> {
  const sliced: Array<T & { start: number }> = [];
  let column = 0;
  for (const token of tokens) {
    const tokenEnd = column + token.content.length;
    if (tokenEnd > start && column < end) {
      const from = Math.max(column, start);
      sliced.push({ ...token, content: token.content.slice(from - column, Math.min(tokenEnd, end) - column), start: from });
    }
    column = tokenEnd;
    if (column >= end) break;
  }
  return sliced;
}
