import { describe, expect, it } from "vitest";
import { htmlToText } from "../../src/ai/sources/html-text";

describe("htmlToText", () => {
  it("leaves out what a person never reads: scripts, styles, templates and comments", () => {
    const page = [
      "<!-- menu > links --><STYLE>p > a { color: red; }</STYLE><h1>Guide</h1>",
      '<script src="a.js">if (a < b) document.write("<p>ad</p>")</script ><template><p>later</p></template><noscript>Turn scripts on</noscript>',
      "<p>Install it.</p>",
    ].join("");

    expect(htmlToText(page)).toBe("Guide\nInstall it.");
  });

  it("reads an element whose name only starts like one of those", () => {
    expect(htmlToText("<script-note>Read this</script-note><p>Then this</p>")).toBe("Read this\nThen this");
  });

  it("keeps a < that opens no tag", () => {
    expect(htmlToText("<p>1 < 2, and 3 <4</p><p>a <")).toBe("1 < 2, and 3 <4\na <");
  });

  it("leaves out the rest of a page whose script or comment is never closed", () => {
    expect(htmlToText("<h1>Guide</h1><script>const open = true;<p>not text</p>")).toBe("Guide");
    expect(htmlToText("<h1>Guide</h1><!-- <p>not text</p>")).toBe("Guide");
  });

  it("reads characters written by name or by number, and keeps the ones that do not exist", () => {
    expect(htmlToText("<p>R&amp;D &#233; &#xE9; &copy; &#x110000;</p>")).toBe("R&D é é &copy; &#x110000;");
  });

  it("reads a page with a hundred thousand tags that are never closed", () => {
    const page = `<p>Guide</p>${"<script<!--<a ".repeat(100_000)}`;

    expect(htmlToText(page).startsWith("Guide")).toBe(true);
  });
});
