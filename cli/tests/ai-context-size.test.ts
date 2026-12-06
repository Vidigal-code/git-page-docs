import { describe, expect, it } from "vitest";
import { DEFAULT_AI_CONTEXT_CHARS, resolveAiContextChars } from "../ai/config";

describe("resolveAiContextChars", () => {
  it("uses the default when the variable is absent or unusable", () => {
    expect(resolveAiContextChars({})).toBe(DEFAULT_AI_CONTEXT_CHARS);
    for (const value of ["", "abc", "12.5", "-1", "100", "9999999999"]) {
      expect(resolveAiContextChars({ GITPAGEDOCS_AI_CONTEXT_CHARS: value })).toBe(DEFAULT_AI_CONTEXT_CHARS);
    }
  });

  it("accepts a whole number within the supported range", () => {
    expect(resolveAiContextChars({ GITPAGEDOCS_AI_CONTEXT_CHARS: " 4000 " })).toBe(4000);
    expect(resolveAiContextChars({ GITPAGEDOCS_AI_CONTEXT_CHARS: "2000000" })).toBe(2_000_000);
  });
});
