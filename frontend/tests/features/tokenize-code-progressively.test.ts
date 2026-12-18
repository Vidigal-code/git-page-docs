import { describe, expect, it, vi } from "vitest";
import { MAX_TOKENIZED_LINE_LENGTH, tokenizeCodeProgressively } from "@/features/source-code-highlight/lib/tokenize-code-progressively";
import { tokenizeCode, type HighlightedCode } from "@/features/source-code-highlight/lib/tokenize-code";

const plain = (highlighted: HighlightedCode | undefined) => highlighted?.lines.map((line) => line.map((token) => `${token.content}|${token.color}`));

/** A comment that begins in one block of lines and ends in the next. */
function sourceAcrossBlocks(): string[] {
  const lines = Array.from({ length: 900 }, (_, index) => `const value${index} = ${index};`);
  lines[499] = "/* a comment that";
  lines[500] = "   goes on */ const after = 1;";
  return lines;
}

describe("tokenizeCodeProgressively", () => {
  it("colors a file in blocks and ends with the same tokens as coloring it at once", async () => {
    const lines = sourceAcrossBlocks();
    const progress: number[] = [];
    let last: HighlightedCode | undefined;

    await tokenizeCodeProgressively({ lines, language: "ts", mode: "dark", signal: new AbortController().signal }, (highlighted) => {
      progress.push(highlighted.lines.length);
      last = highlighted;
    });

    const whole = await tokenizeCode({ content: lines.join("\n"), language: "ts", mode: "dark" });
    expect(progress.length).toBeGreaterThan(1);
    expect(progress.at(-1)).toBe(lines.length);
    expect([...progress].sort((a, b) => a - b)).toEqual(progress);
    expect(plain(last)).toEqual(plain(whole ?? undefined));
    expect(last?.background).toBe(whole?.background);
  });

  it("gives the page time between two blocks", async () => {
    const timer = vi.spyOn(globalThis, "setTimeout");
    await tokenizeCodeProgressively({ lines: sourceAcrossBlocks(), language: "ts", mode: "dark", signal: new AbortController().signal }, () => undefined);
    expect(timer.mock.calls.length).toBeGreaterThan(0);
    timer.mockRestore();
  });

  it("stops when the file is no longer shown", async () => {
    const controller = new AbortController();
    const progress: number[] = [];

    await tokenizeCodeProgressively({ lines: sourceAcrossBlocks(), language: "ts", mode: "dark", signal: controller.signal }, (highlighted) => {
      progress.push(highlighted.lines.length);
      controller.abort();
    });

    expect(progress).toHaveLength(1);
    expect(progress[0]).toBeLessThan(900);
  });

  it("leaves a line too long to color as plain text and colors the others", async () => {
    const lines = ["const a = 1;", `const b = "${"x".repeat(MAX_TOKENIZED_LINE_LENGTH)}";`, "const c = 3;"];
    let last: HighlightedCode | undefined;

    await tokenizeCodeProgressively({ lines, language: "ts", mode: "dark", signal: new AbortController().signal }, (highlighted) => { last = highlighted; });

    expect(last?.lines[1]).toHaveLength(1);
    expect(last?.lines[1][0].content).toBe(lines[1]);
    expect(last?.lines[0].length).toBeGreaterThan(1);
    expect(last?.lines[2].length).toBeGreaterThan(1);
  });

  it("reports nothing for a file without a known language or without text", async () => {
    const onProgress = vi.fn();
    const signal = new AbortController().signal;
    await tokenizeCodeProgressively({ lines: ["text"], language: undefined, mode: "dark", signal }, onProgress);
    await tokenizeCodeProgressively({ lines: ["print(1)"], language: "not-a-language", mode: "dark", signal }, onProgress);
    await tokenizeCodeProgressively({ lines: [""], language: "ts", mode: "dark", signal }, onProgress);
    expect(onProgress).not.toHaveBeenCalled();
  });
});
