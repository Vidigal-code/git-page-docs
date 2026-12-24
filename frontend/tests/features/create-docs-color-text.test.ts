import { describe, expect, it } from "vitest";
import { colorPieces, isColorCode, styleColor } from "@/page-slices/create-docs/model/color-text";

describe("the color a style is drawn with", () => {
  it.each([
    ["#88C0D0", "#88c0d0", "#102030"],
    ["#abc", "#aabbcc", "#102030"],
    ["#88C0D080", "#88c0d0", "#10203080"],
    ["#abc8", "#aabbcc", "#10203088"],
    ["rgba(136, 192, 208, 0.18)", "#88c0d0", "rgba(16, 32, 48, 0.18)"],
    ["rgb(136 192 208 / 18%)", "#88c0d0", "rgb(16 32 48 / 18%)"],
    ["1px solid #4C566A", "#4c566a", "1px solid #102030"],
    ["2px dashed rgba(0,0,0,.4)", "#000000", "2px dashed rgba(16,32,48,.4)"],
    ["0 18px 60px rgba(0, 0, 0, 0.45)", "#000000", "0 18px 60px rgba(16, 32, 48, 0.45)"],
    ["inset 0 -1px 0 #fff", "#ffffff", "inset 0 -1px 0 #102030"],
  ])("is chosen in %s with everything around it as it is", (text, code, next) => {
    const color = styleColor(text)!;
    expect(color.code).toBe(code);
    expect(color.withCode("#102030")).toBe(next);
  });

  it("is the first one when there are several, and the others stay as they are written", () => {
    expect(styleColor("0 0 2px #FF0000, 0 0 4px rgba(0, 255, 0, 0.5)")!.withCode("#102030")).toBe("0 0 2px #102030, 0 0 4px rgba(0, 255, 0, 0.5)");
    expect(styleColor("0 0 2px rgba(1, 2, 3, 0.5), 0 0 4px #FF0000")!.withCode("#102030")).toBe("0 0 2px rgba(16, 32, 48, 0.5), 0 0 4px #FF0000");
  });

  it.each(["", "none", "16px", "Issue #123456", "see #abc", "#12345", "#1234567", "red", "url(#abc)", "rgb(10%, 20%, 30%)", "#abcxyz"])("is none in %j", (text) => {
    expect(styleColor(text)).toBeNull();
  });

  it("is looked for at once, also in a text that is almost a style", () => {
    const start = performance.now();
    expect(styleColor(`#100 ${".".repeat(27)}x`)).toBeNull();
    expect(performance.now() - start).toBeLessThan(200);
  });

  it("is told apart from what is around it", () => {
    const pieces = colorPieces("a #fff b rgba(1, 2, 3, 0.5) c");
    expect(pieces.map(piece => (typeof piece === "string" ? piece : `[${piece.channels}]`))).toEqual(["a ", "[255, 255, 255]", " b ", "[1, 2, 3]", ", 0.5) c"]);
    expect(["#fff", "#ffff", "#ffffff", "#FFFFFF80"].every(isColorCode)).toBe(true);
    expect(["fff", "#ff", "#fffff", "#fffffff", 3, null, "1px solid #fff"].some(isColorCode)).toBe(false);
  });
});
