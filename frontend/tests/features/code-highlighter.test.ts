import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tokenizeCode, type HighlightedCode } from "@/features/source-code-highlight/lib/tokenize-code";
import { MAX_TOKENIZED_LINE_LENGTH, tokenizeCodeProgressively } from "@/features/source-code-highlight/lib/tokenize-code-progressively";

const colorsOf = (highlighted: HighlightedCode | null | undefined) => new Set(highlighted?.lines.flat().map((token) => token.color));
const colorsOfLine = (line: HighlightedCode["lines"][number] | undefined) => new Set(line?.map((token) => token.color));

describe("coloring code where the browser offers no WebAssembly", () => {
  // The grammars run as expressions of the language itself: no engine file is downloaded for them.
  beforeEach(() => { vi.stubGlobal("WebAssembly", undefined); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it("colors a code at once", async () => {
    const highlighted = await tokenizeCode({ content: 'const total = count + 1; // "sum"', language: "ts", mode: "dark" });

    expect(highlighted?.lines).toHaveLength(1);
    expect(colorsOf(highlighted).size).toBeGreaterThan(2);
    expect(highlighted?.background).toMatch(/^#/);
  });

  it("colors a file block by block", async () => {
    let last: HighlightedCode | undefined;

    await tokenizeCodeProgressively({ lines: ["# Title", "", "echo \"done\" # said"], language: "sh", mode: "light", signal: new AbortController().signal }, (highlighted) => { last = highlighted; });

    expect(last?.lines).toHaveLength(3);
    expect(colorsOf(last).size).toBeGreaterThan(1);
  });

  it("leaves a code of a language nobody knows as it is", async () => {
    expect(await tokenizeCode({ content: "anything", language: "no-such-language", mode: "dark" })).toBeNull();
  });
});

describe("coloring code on a machine that takes long to prepare a grammar", () => {
  // A clock that runs a minute at every reading: whatever time a line is given is over before the line is read.
  beforeEach(() => {
    let now = 0;
    vi.spyOn(Date, "now").mockImplementation(() => { now += 60_000; return now; });
  });
  afterEach(() => { vi.restoreAllMocks(); });

  it("colors the line after a comment as code, at once", async () => {
    const highlighted = await tokenizeCode({ content: "// note\nconst total = count + 1;", language: "ts", mode: "dark" });

    expect(highlighted?.lines).toHaveLength(2);
    expect(colorsOfLine(highlighted?.lines[1]).size).toBeGreaterThan(1);
  });

  it("colors the line after a comment as code, block by block", async () => {
    let last: HighlightedCode | undefined;

    await tokenizeCodeProgressively({ lines: ["// note", "const total = count + 1;"], language: "ts", mode: "dark", signal: new AbortController().signal }, (highlighted) => { last = highlighted; });

    expect(last?.lines).toHaveLength(2);
    expect(colorsOfLine(last?.lines[1]).size).toBeGreaterThan(1);
  });
});

describe("coloring a code that holds a line nobody reads by color", () => {
  it("leaves that line plain and colors the others", async () => {
    const long = `const b = "${"x".repeat(MAX_TOKENIZED_LINE_LENGTH)}";`;

    const highlighted = await tokenizeCode({ content: ["const a = 1;", long, "const c = 3;"].join("\n"), language: "ts", mode: "dark" });

    expect(highlighted?.lines).toHaveLength(3);
    expect(highlighted?.lines[1].map((token) => token.content).join("")).toBe(long);
    expect(colorsOfLine(highlighted?.lines[1]).size).toBe(1);
    expect(colorsOfLine(highlighted?.lines[0]).size).toBeGreaterThan(1);
    expect(colorsOfLine(highlighted?.lines[2]).size).toBeGreaterThan(1);
  });
});
