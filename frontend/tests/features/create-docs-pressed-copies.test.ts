// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { articleOf, findPart, pressedOn, type Pressed } from "@/page-slices/create-docs/ui/in-place/pressed-part";

let page: HTMLElement;
const POINT = { x: 0, y: 0 };
const TEXT = { type: "md", id: 4 } as const;
const all = (selector: string): HTMLElement[] => [...page.querySelectorAll<HTMLElement>(selector)];

beforeEach(() => {
  const copy = (name: string): string => `<div data-container="md:4" data-page="39" data-place="${name}"></div>
    <div class="shown"><h1 data-part="title">Title</h1><div data-markdown><p data-block="0">Words</p></div><button class="more">More</button></div>`;
  document.body.innerHTML = `<main>${copy("first")}${copy("second")}</main>`;
  page = document.querySelector("main") as HTMLElement;
});

const pressed = (element: Element): Extract<Pressed, { kind: "text" | "part" }> => pressedOn(element, POINT, page) as never;

describe("a container a page shows more than once", () => {
  it("is known by its place in the page", () => {
    expect(all("p").map(text => pressed(text))).toMatchObject([{ container: TEXT, block: { pageId: 39, name: "first" } }, { container: TEXT, block: { pageId: 39, name: "second" } }]);
    expect(all("h1").map(title => pressed(title))).toMatchObject([{ ref: { block: { name: "first" } } }, { ref: { block: { name: "second" } } }]);
  });

  it("is found again in the place that was pressed", () => {
    for (const [position, name] of ["first", "second"].entries()) {
      const block = { pageId: 39, name };
      expect(findPart(page, { part: "title", container: TEXT, block })).toBe(all("h1")[position]);
      expect(findPart(page, { part: "container", container: TEXT, block })).toBe(all(".shown")[position]);
      expect(articleOf(page, { container: TEXT, block })).toBe(all("[data-markdown]")[position]);
    }
  });

  it("is found wherever it is once nothing of it is in that place", () => {
    const block = { pageId: 39, name: "gone" };
    expect(findPart(page, { part: "title", container: TEXT, block })).toBe(all("h1")[0]);
    expect(findPart(page, { part: "container", container: TEXT, block })).toBe(all(".shown")[0]);
    expect(articleOf(page, { container: TEXT })).toBe(all("[data-markdown]")[0]);
  });
});
