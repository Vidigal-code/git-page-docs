// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { editableMarkdown } from "@/page-slices/create-docs/model/in-place/editable-markdown";
import { redrawText } from "@/page-slices/create-docs/ui/in-place/redraw-text";

const drawn = (markdown: string): HTMLElement => {
  const article = document.createElement("div");
  article.innerHTML = editableMarkdown(markdown).html;
  return article;
};
const places = (article: HTMLElement): string[] => [...article.querySelectorAll<HTMLElement>("[data-block]")].map(block => `${block.dataset.block}:${block.textContent}`);

describe("a text drawn again after a change of one of its blocks", () => {
  it("keeps every element that says the same, and what the page did to it", () => {
    const before = "# One\n\nTwo\n\nThree\n";
    const after = "# One\n\nTwo\n\nNew\n\nThree\n";
    const article = drawn(before);
    const [one, two, three] = [...article.children];
    one.id = "given-by-the-page";
    redrawText(article, before, after);
    expect(places(article)).toEqual(["0:One", "1:Two", "2:New", "3:Three"]);
    expect([...article.children].slice(0, 2)).toEqual([one, two]);
    expect(article.children[3]).toBe(three);
    expect(one.id).toBe("given-by-the-page");
  });

  it("tells the places of what comes after a block that is gone", () => {
    const before = "One\n\n- a\n- b\n\nEnd\n";
    const article = drawn(before);
    const end = article.lastElementChild;
    redrawText(article, before, "One\n\nEnd\n");
    expect(places(article)).toEqual(["0:One", "1:End"]);
    expect(article.lastElementChild).toBe(end);
  });

  it("moves what the page made of a block with it, as the drawing of a diagram", () => {
    const [before, after] = ["```mermaid\nA\n```\n\nTwo\n", "Two\n\n```mermaid\nA\n```\n"];
    const article = drawn(before);
    const [program] = [...article.children];
    const diagram = document.createElement("div");
    program.replaceWith(diagram);
    diagram.append(document.createElement("svg"), program);
    redrawText(article, before, after);
    expect([...article.children]).toEqual([expect.objectContaining({ tagName: "P" }), diagram]);
    expect(places(article).map(place => place.trim())).toEqual(["0:Two", "1:A"]);
  });

  it("draws again only what says something else of what an element holds", () => {
    const text = (last: string): string => `One\n\n<details>\n<summary>More</summary>\n\nInside\n\n${last}\n\n</details>\n`;
    const article = drawn(text("Last"));
    const fold = article.querySelector("details")!;
    fold.open = true;
    const inside = [...fold.children][1];
    redrawText(article, text("Last"), text("Other"));
    expect(article.querySelector("details")).toBe(fold);
    expect(fold.open).toBe(true);
    expect([...fold.children][1]).toBe(inside);
    expect([...fold.children].map(child => child.textContent)).toEqual(["More", "Inside", "Other"]);
  });

  it("leaves alone what a text is being written in, which is none of what the document draws", () => {
    const article = drawn("One\n\n<p>Two</p>\n\nThree\n");
    const source = document.createElement("pre");
    source.dataset.source = "";
    article.children[1].before(source);
    redrawText(article, "One\n\n<p>Two</p>\n\nThree\n", "One\n\n<p>Another</p>\n\nThree\n");
    expect([...article.children].map(child => child.textContent)).toEqual(["One", "", "Another", "Three"]);
    expect(article.children[1]).toBe(source);
  });

  it("draws the whole text when what the page has is not what was drawn", () => {
    const article = drawn("One\n\nTwo\n");
    article.lastElementChild?.remove();
    redrawText(article, "One\n\nTwo\n", "One\n\nTwo\n\nThree\n");
    expect(places(article)).toEqual(["0:One", "1:Two", "2:Three"]);
  });

  it("leaves the page alone when nothing changed", () => {
    const article = drawn("One\n");
    const [one] = [...article.children];
    redrawText(article, "One\n", "One\n");
    expect([...article.children]).toEqual([one]);
  });
});
