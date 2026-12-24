import { describe, it, expect } from "vitest";
import { parseCssToStyle } from "@/widgets/docs-shell/ui/content-type-containers/parse-css-to-style";

describe("parseCssToStyle", () => {
  it("keeps the words of a text whole on a small screen, however large its author writes it", () => {
    expect(parseCssToStyle("font-size: 96px")).toEqual({ fontSize: "min(96px, 14vw)" });
    expect(parseCssToStyle("font-size: clamp(1rem, 5vw, 6rem)")).toEqual({ fontSize: "min(clamp(1rem, 5vw, 6rem), 14vw)" });
    expect(parseCssToStyle("font-size: .9em")).toEqual({ fontSize: "min(.9em, 14vw)" });
    // A size with a name is one of the browser, and no measure to compare.
    expect(parseCssToStyle("font-size: x-large")).toEqual({ fontSize: "x-large" });
  });

  it("camelCases kebab-case property names and trims names and values", () => {
    expect(parseCssToStyle("color: red; font-size:12px ;  background-color : #fff")).toEqual({
      color: "red",
      fontSize: "min(12px, 14vw)",
      backgroundColor: "#fff",
    });
    expect(parseCssToStyle("-webkit-line-clamp: 2")).toEqual({ WebkitLineClamp: "2" });
  });

  it("returns an empty style for no css", () => {
    expect(parseCssToStyle(undefined)).toEqual({});
    expect(parseCssToStyle("")).toEqual({});
  });

  it("skips malformed declarations and keeps the rest", () => {
    expect(parseCssToStyle("font-weight; :bold; color:; margin: 0 auto;;")).toEqual({ margin: "0 auto" });
    expect(parseCssToStyle(";;")).toEqual({});
  });

  it("keeps everything after the first colon as the value", () => {
    expect(parseCssToStyle("background: url(http://example.com/a.png)")).toEqual({
      background: "url(http://example.com/a.png)",
    });
  });
});
