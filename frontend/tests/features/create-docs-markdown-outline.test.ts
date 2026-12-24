// @vitest-environment jsdom
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { markdownToHtml } from "@/entities/docs/api/utils/markdown";
import { editableMarkdown } from "@/page-slices/create-docs/model/in-place/editable-markdown";

/** What each block of a document says, as the document writes it. */
const textsOf = (markdown: string): string[] => editableMarkdown(markdown).blocks.map(({ start, end }) => markdown.slice(start, end));
const kindsOf = (markdown: string): string[] => editableMarkdown(markdown).blocks.map(block => block.kind);
/** The lines moved with each block. */
const unitsOf = (markdown: string): string[] => editableMarkdown(markdown).blocks.map(({ unit }) => markdown.slice(unit.start, unit.end));
/** The HTML without what the studio writes in it. */
const plain = (html: string): string => html.replaceAll(/ data-(?:block|raw|address)="[^"]*"/g, "").replaceAll(/<span>([\s\S]*?)<\/span>/g, "$1");

describe("the texts of a Markdown document that are written where the page draws them", () => {
  it("are its headings and its paragraphs, each where the document writes it", () => {
    const markdown = "# Title **strong**\n\nA paragraph\nof two lines.\n\nSecond\n======\n\n### Closed ###\n";
    expect(textsOf(markdown)).toEqual(["Title **strong**", "A paragraph\nof two lines.", "Second", "Closed"]);
    expect(kindsOf(markdown)).toEqual(["heading", "paragraph", "heading", "heading"]);
    expect(editableMarkdown(markdown).blocks.map(block => block.level)).toEqual([1, undefined, 1, 3]);
  });

  it("start after the front matter of the document, and after its byte order mark", () => {
    const body = "# Title\n\nText\n";
    expect(textsOf(`---\ntitle: x\n---\n${body}`)).toEqual(["Title", "Text"]);
    expect(textsOf(`\uFEFF${body}`)).toEqual(["Title", "Text"]);
  });

  it("are what each item of a list says, without its marker, its task box or the lists under it", () => {
    const markdown = "- one\n  goes on\n- two\n  - under\n    goes on\n- [ ] task\n\n1. first\n\n   second paragraph\n2. last\n";
    expect(textsOf(markdown)).toEqual(["one\n  goes on", "two", "under\n    goes on", "task", "first", "second paragraph", "last"]);
    expect(kindsOf(markdown)).toEqual(["item", "item", "item", "item", "item", "paragraph", "item"]);
    expect(unitsOf(markdown)).toEqual([
      "- one\n  goes on", "- two\n  - under\n    goes on", "  - under\n    goes on", "- [ ] task",
      "1. first\n\n   second paragraph", "   second paragraph", "2. last",
    ]);
  });

  it("are the paragraphs of a quote, without what marks an alert", () => {
    const markdown = "> quoted\n> goes on\n>\n> second\n\n> [!NOTE]\n> an alert\n";
    expect(textsOf(markdown)).toEqual(["quoted\n> goes on", "second", "an alert"]);
    expect(unitsOf(markdown)).toEqual(["> quoted\n> goes on", "> second", "> [!NOTE]\n> an alert"]);
  });

  it("are the cells of a table, each with the row it is in", () => {
    const markdown = "| a | b |\n| :- | -: |\n| x \\| y | |\n| z |\n";
    expect(textsOf(markdown)).toEqual(["a", "b", "x \\| y", "", "z"]);
    expect(kindsOf(markdown)).toEqual(["cell", "cell", "cell", "cell", "cell"]);
    expect(editableMarkdown(markdown).blocks.map(block => block.align)).toEqual(["left", "right", "left", "right", "left"]);
    // The heading of a table is moved and removed with the whole of it.
    expect(unitsOf(markdown)).toEqual([markdown.trimEnd(), markdown.trimEnd(), "| x \\| y | |", "| x \\| y | |", "| z |"]);
  });

  it("are its blocks of code", () => {
    const markdown = "```js title\nconst a = 1;\n```\n\n    indented\n";
    expect(textsOf(markdown)).toEqual(["```js title\nconst a = 1;\n```", "    indented"]);
    expect(kindsOf(markdown)).toEqual(["code", "code"]);
  });

  it("are its lines across the page and its pieces of HTML, but not the tags that stand around other texts", () => {
    const markdown = 'One\n\n---\n\n<p align="center">\n  <b>Two</b>\n</p>\n\n<!-- unseen -->\n\n<div align="right">\n\nThree\n\n</div>\n';
    expect(kindsOf(markdown)).toEqual(["paragraph", "divider", "html", "paragraph"]);
    expect(textsOf(markdown).slice(1, 3)).toEqual(["---", '<p align="center">\n  <b>Two</b>\n</p>']);
    expect(editableMarkdown(markdown).blocks.map(block => block.align)).toEqual([undefined, undefined, "center", "right"]);
    expect([...document_(editableMarkdown(markdown).html).querySelectorAll("[data-block]")].map(element => element.tagName)).toEqual(["P", "HR", "P", "P"]);
  });

  it("go with the element that holds them, when it says something of its own", () => {
    const markdown = "<details>\n<summary>More</summary>\n\nInside\n\n</details>\n\nAfter\n";
    expect(kindsOf(markdown)).toEqual(["html", "paragraph", "paragraph"]);
    expect(unitsOf(markdown)).toEqual(["<details>\n<summary>More</summary>\n\nInside\n\n</details>", "Inside", "After"]);
    // One that is never closed holds nothing.
    expect(unitsOf("<details>\n<summary>More</summary>\n\nInside\n")).toEqual(["<details>\n<summary>More</summary>", "Inside"]);
  });

  it("are not held by an element that has no end, such as a picture", () => {
    const markdown = '<div align="center">\n\n<img src="a.png">\n\nText\n\n</div>\n\nAfter\n';
    expect(kindsOf(markdown)).toEqual(["html", "paragraph", "paragraph"]);
    expect(editableMarkdown(markdown).blocks.map(block => block.align)).toEqual(["center", "center", undefined]);
  });

  it("tell how they are aligned by the element that holds them", () => {
    const own = '<div align="center">\n\n## Center\n\n</div>\n\nLeft\n';
    const [center, left] = editableMarkdown(own).blocks;
    expect([center.align, left.align]).toEqual(["center", undefined]);
    // What aligns one block alone goes with it.
    expect(own.slice(center.unit.start, center.unit.end)).toBe('<div align="center">\n\n## Center\n\n</div>');

    const shared = '<div align="right">\n\n## One\n\nTwo\n\n</div>\n\nThree\n';
    expect(editableMarkdown(shared).blocks.map(block => block.align)).toEqual(["right", "right", undefined]);
    expect(unitsOf(shared)).toEqual(["## One", "Two", "Three"]);
  });

  it("are marked in the HTML the page is drawn with, which says the same as without the marks", () => {
    const markdown = "# Title\n\nText with **strong**, `code` and [a link][ref].\n\n- item\n\n| a |\n| - |\n| b |\n\n```js\nx\n```\n\nNote[^1]\n\n[ref]: https://example.com\n[^1]: Foot\n";
    const { html, blocks } = editableMarkdown(markdown);
    const page = document_(html);
    const marked = [...page.querySelectorAll("[data-block]")];
    expect(marked.map(element => element.tagName)).toEqual(["H1", "P", "SPAN", "TH", "TD", "PRE", "P"]);
    expect(marked.map(element => Number(element.getAttribute("data-block")))).toEqual(blocks.map((_, index) => index));
    expect([...page.querySelectorAll("[data-raw]")].map(element => decodeURIComponent(element.getAttribute("data-raw") ?? ""))).toEqual(["**strong**", "`code`", "[a link][ref]"]);
    expect(plain(html)).toBe(markdownToHtml(markdown));
  });

  it("take nothing from marks the document writes for itself", () => {
    const opening = '<kbd data-raw="x" data-block="0">';
    const drawn = document_(editableMarkdown(`Text ${opening}K</kbd>\n`).html);
    expect([...drawn.querySelectorAll("[data-block]")].map(element => element.tagName)).toEqual(["P"]);
    // What is kept of the tag is how the document opens it, for it to be written back as it was.
    expect([...drawn.querySelectorAll("[data-raw]")].map(element => decodeURIComponent(element.getAttribute("data-raw") ?? ""))).toEqual([opening]);
  });
});

function document_(html: string): HTMLElement {
  const page = window.document.createElement("div");
  page.innerHTML = html;
  return page;
}

function documentsIn(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter(name => name.endsWith(".md"))
    .map(name => path.join(folder, name));
}

describe("every document of this repository", () => {
  const files = [...documentsIn("gitpagedocs/docs/versions/0.0.60"), "README.md", "CONTRIBUTING.md", "frontend/README.md", "CHANGELOG.md"];

  it.each(files)("%s", (file) => {
    const markdown = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
    const { html, blocks } = editableMarkdown(markdown);
    expect(plain(html)).toBe(markdownToHtml(markdown));
    const page = document_(html);
    // Every text that is drawn has a place in the document, and its place says what is drawn.
    const unmarked = [...page.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li,td,th,pre")].filter(element => !element.closest("[data-block]") && !element.querySelector("[data-block]"));
    expect(unmarked.filter(element => element.textContent?.trim()).map(element => element.outerHTML)).toEqual([]);
    for (const element of page.querySelectorAll<HTMLElement>("[data-block]:not(pre)")) {
      const { start, end } = blocks[Number(element.dataset.block)];
      const written = markdown.slice(start, end);
      const word = (element.textContent ?? "").split(/[^\p{L}\p{N}]+/u).find(Boolean);
      if (word) expect(written).toContain(word);
    }
  });
});

describe("a document that was read", () => {
  it("is not read again, however many others were read since", () => {
    const first = editableMarkdown("# The first one\n");
    for (let other = 0; other < 400; other++) editableMarkdown(`# Document ${other}\n`);
    expect(editableMarkdown("# The first one\n")).toBe(first);
  });
});
