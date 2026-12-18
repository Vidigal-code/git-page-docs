import { describe, expect, it } from "vitest";
import { buildCodeRows, MAX_ROW_COLUMNS, sliceRowTokens } from "@/widgets/repository-source-browser/model/code-rows";
import { visibleRows } from "@/widgets/repository-source-browser/model/visible-rows";
import { searchTreeEntries } from "@/widgets/repository-source-browser/model/search-tree-entries";

const text = (rows: ReturnType<typeof buildCodeRows>["rows"], lines: readonly string[]) => rows.map((row) => lines[row.line].slice(row.start, row.end));

describe("buildCodeRows", () => {
  it("gives each line a row with its number", () => {
    const { rows, lines, columns } = buildCodeRows("one\ntwo\n\nfour");
    expect(rows.map((row) => row.number)).toEqual([1, 2, 3, 4]);
    expect(text(rows, lines)).toEqual(["one", "two", "", "four"]);
    expect(columns).toBe(4);
  });

  it("reads Windows and old Mac line endings as one line break", () => {
    expect(buildCodeRows("a\r\nb\rc").lines).toEqual(["a", "b", "c"]);
  });

  it("continues a very long line on rows without a number, losing no character", () => {
    const long = "x".repeat(MAX_ROW_COLUMNS * 2 + 5);
    const { rows, lines, columns } = buildCodeRows(`short\n${long}\nend`);
    expect(rows.map((row) => row.number)).toEqual([1, 2, undefined, undefined, 3]);
    expect(text(rows, lines).slice(1, 4).join("")).toBe(long);
    expect(columns).toBe(MAX_ROW_COLUMNS);
  });

  it("does not cut a character made of two code units in half", () => {
    const long = `${"a".repeat(MAX_ROW_COLUMNS - 1)}😀tail`;
    const { rows, lines } = buildCodeRows(long);
    expect(text(rows, lines)).toEqual([`${"a".repeat(MAX_ROW_COLUMNS - 1)}😀`, "tail"]);
  });

  it("keeps the rows of a file with a line of two hundred thousand characters few and short", () => {
    const { rows } = buildCodeRows(`a\n${"z".repeat(200_000)}`);
    expect(rows).toHaveLength(1 + 200_000 / MAX_ROW_COLUMNS);
    expect(Math.max(...rows.map((row) => row.end - row.start))).toBe(MAX_ROW_COLUMNS);
  });

  it("counts a tab as the columns it takes", () => {
    expect(buildCodeRows("\t\tx").columns).toBe(9);
  });
});

describe("sliceRowTokens", () => {
  const tokens = [{ content: "const ", color: "#1" }, { content: "value", color: "#2" }, { content: " = 1;", color: "#3" }];

  it("returns the tokens of a whole line untouched", () => {
    expect(sliceRowTokens(tokens, 0, 16)).toEqual(tokens.map((token, index) => ({ ...token, start: [0, 6, 11][index] })));
  });

  it("cuts the tokens at the edges of a row", () => {
    expect(sliceRowTokens(tokens, 3, 9).map(({ content, color, start }) => [content, color, start])).toEqual([["st ", "#1", 3], ["val", "#2", 6]]);
  });

  it("returns nothing for a row outside the tokens", () => {
    expect(sliceRowTokens(tokens, 40, 50)).toEqual([]);
  });
});

describe("visibleRows", () => {
  const base = { rowHeight: 20, rowCount: 1000, overscan: 5 };

  it("covers the viewport and a margin around it", () => {
    expect(visibleRows({ ...base, scrollTop: 400, viewportHeight: 200 })).toEqual({ first: 15, last: 35 });
  });

  it("stays inside the file at both ends", () => {
    expect(visibleRows({ ...base, scrollTop: 0, viewportHeight: 200 })).toEqual({ first: 0, last: 15 });
    expect(visibleRows({ ...base, scrollTop: 19_900, viewportHeight: 200 })).toEqual({ first: 990, last: 1000 });
  });

  it("shows a first screen before the viewport has been measured", () => {
    expect(visibleRows({ ...base, scrollTop: 0, viewportHeight: 0 })).toEqual({ first: 0, last: 80 });
    expect(visibleRows({ ...base, rowCount: 12, scrollTop: 0, viewportHeight: 0 })).toEqual({ first: 0, last: 12 });
  });

  it("is empty for an empty file", () => {
    expect(visibleRows({ ...base, rowCount: 0, scrollTop: 0, viewportHeight: 300 })).toEqual({ first: 0, last: 0 });
  });
});

describe("searchTreeEntries", () => {
  const entry = (path: string, type: "blob" | "tree" = "blob") => ({ path, name: path.split("/").pop() ?? path, type });
  const entries = [entry("src/App.tsx"), entry("src", "tree"), entry("README.md"), entry("src/app.css"), entry("docs/APPENDIX.md")];

  it("finds a text anywhere in the path, whatever the case, folders first", () => {
    const found = searchTreeEntries(entries, " APP ", 10);
    expect(found.matches.map((match) => match.path)).toEqual(["src/app.css", "src/App.tsx", "docs/APPENDIX.md"].sort((a, b) => a.split("/").pop()!.localeCompare(b.split("/").pop()!)));
    expect(found.total).toBe(3);
  });

  it("returns only the first results and says how many there are", () => {
    const many = Array.from({ length: 5000 }, (_, index) => entry(`pkg/file-${String(index).padStart(4, "0")}.ts`));
    const found = searchTreeEntries(many, "file", 200);
    expect(found.matches).toHaveLength(200);
    expect(found.total).toBe(5000);
    expect(found.matches[0].path).toBe("pkg/file-0000.ts");
  });

  it("returns nothing for an empty search", () => {
    expect(searchTreeEntries(entries, "  ", 10)).toEqual({ matches: [], total: 0 });
  });
});
