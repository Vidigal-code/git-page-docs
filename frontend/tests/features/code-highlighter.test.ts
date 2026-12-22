import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tokenizeCode, type HighlightedCode } from "@/features/source-code-highlight/lib/tokenize-code";
import { tokenizeCodeProgressively } from "@/features/source-code-highlight/lib/tokenize-code-progressively";

const colorsOf = (highlighted: HighlightedCode | null | undefined) => new Set(highlighted?.lines.flat().map((token) => token.color));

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
