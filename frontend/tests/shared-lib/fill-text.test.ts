import { describe, expect, it } from "vitest";
import { fill } from "@/shared/lib/fill-text";

describe("a text with places for others", () => {
  it("takes each of them letter by letter", () => {
    expect(fill("[{name}] {text} {unknown}", { name: "{text}", text: "costs $& and $' or $1" })).toBe("[{text}] costs $& and $' or $1 {unknown}");
  });
});
