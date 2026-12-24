// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { articleOf, findPart, pressedOn, textStart } from "@/page-slices/create-docs/ui/in-place/pressed-part";

let page: HTMLElement;
const find = (selector: string): HTMLElement => {
  const found = page.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`${selector} is on the page`);
  return found;
};
const POINT = { x: 0, y: 0 };

beforeEach(() => {
  document.body.innerHTML = `<main>
    <header><strong data-part="brand">Docs</strong><button id="theme">Theme</button></header>
    <section>
      <div data-container="md:4" data-owner="md:2"><button id="own-bar">Edit</button></div>
      <div>
        <h1 data-part="title">Title</h1>
        <button data-part="actions" data-name="copy"><svg></svg></button>
        <aside data-part="guide"><a href="#a">A</a></aside>
        <div data-markdown><h2 data-block="0">One</h2><p data-block="1">Two <a href="#x">link</a></p><div class="diagram">d</div></div>
        <nav data-part="pagination"><button>Next</button></nav>
      </div>
      <div data-container="links:7"></div>
      <div><ul><li><fieldset data-card="Item 1"><button>Remove</button></fieldset><h3 id="card">Card <em>x</em></h3><p id="words">Says</p><button data-part="actions" data-name="copy"></button></li></ul></div>
      <dialog open><p data-block="8" id="full">Over the whole screen</p></dialog>
      <div data-container="md:9"></div>
      <div><div data-markdown><p data-blank></p></div></div>
      <nav data-part="documentNavigation"><a id="next" href="?id=3">Next</a></nav>
    </section>
    <footer data-part="footer">Foot</footer>
  </main>`;
  page = document.querySelector("main") as HTMLElement;
});

const MD = { type: "md", id: 4 };
const OWNER = { type: "md", id: 2 };

describe("what a press on the page landed on", () => {
  it("is a part of the page, of its container or of the page alone", () => {
    expect(pressedOn(find("[data-part=title]"), POINT, page)).toMatchObject({ kind: "part", ref: { part: "title", container: MD, owner: OWNER } });
    expect(pressedOn(find("svg"), POINT, page)).toMatchObject({ kind: "part", ref: { part: "actions", name: "copy", container: MD } });
    expect(pressedOn(find("aside a"), POINT, page)).toMatchObject({ kind: "part", ref: { part: "guide", container: MD } });
    expect(pressedOn(find("#next"), POINT, page)).toEqual({ kind: "part", ref: { part: "documentNavigation" }, element: find("[data-part=documentNavigation]") });
    expect(pressedOn(find("footer"), POINT, page)).toMatchObject({ kind: "part", ref: { part: "footer" } });
    expect(pressedOn(find("strong"), POINT, page)).toMatchObject({ ref: { part: "brand" } });
  });

  it("is nothing in a dialog of the page, as one that shows a container over the whole screen: its reader reads there", () => {
    expect(pressedOn(find("#full"), POINT, page)).toBeUndefined();
  });

  it("is of the container that shows the pages for what goes through them", () => {
    expect(pressedOn(find("[data-part=pagination] button"), POINT, page)).toMatchObject({ ref: { part: "pagination", container: OWNER } });
  });

  it("is a text of a document, by its place", () => {
    expect(pressedOn(find("p a"), POINT, page)).toMatchObject({ kind: "text", container: MD, place: 1 });
    expect(pressedOn(find("[data-blank]"), POINT, page)).toMatchObject({ kind: "text", container: { type: "md", id: 9 }, place: -1 });
  });

  it("is the program of a diagram the page draws from it, but not what moves the drawing", () => {
    find(".diagram").outerHTML = `<div data-markdown-diagram><div data-markdown-diagram-frame><button id="zoom">+</button><svg id="drawing"></svg></div>
      <details><summary>Mermaid</summary><pre data-block="2"><code>graph</code></pre></details></div>`;
    expect(pressedOn(find("#drawing"), POINT, page)).toMatchObject({ kind: "text", container: MD, place: 2, element: find("pre") });
    expect(pressedOn(find("#zoom"), POINT, page)).toBeUndefined();
  });

  it("is a text of a file with one field for each, with the card it is on", () => {
    expect(pressedOn(find("#words"), POINT, page)).toMatchObject({ kind: "words", container: { type: "links", id: 7 }, element: find("#words"), place: { card: "Item 1" } });
    // One that has something else in it is changed in the editor of its container.
    expect(pressedOn(find("#card"), POINT, page)).toMatchObject({ kind: "container", container: { type: "links", id: 7 } });
  });

  it("is the container, anywhere else in it", () => {
    expect(pressedOn(find(".diagram"), POINT, page)).toMatchObject({ kind: "container", container: MD, owner: OWNER });
  });

  it("is nothing for the controls of the studio, the ones of the page and what is around", () => {
    for (const selector of ["#own-bar", "fieldset button", "#theme", "header"]) expect(pressedOn(find(selector), POINT, page), selector).toBeUndefined();
  });
});

describe("where the page draws something once it was drawn again", () => {
  it("is found by what it is, and by its container", () => {
    expect(findPart(page, { part: "actions", name: "copy", container: { type: "links", id: 7 } })).toBe(find("li [data-part=actions]"));
    expect(findPart(page, { part: "actions", name: "copy", container: MD as never })).toBe(find("[data-part=actions]"));
    expect(findPart(page, { part: "footer" })).toBe(find("footer"));
    expect(findPart(page, { part: "container", container: MD as never })).toBe(find("[data-container='md:4'] + div"));
    expect(findPart(page, { part: "pagination", container: OWNER as never })).toBe(find("[data-part=pagination]"));
    expect(findPart(page, { part: "guide", container: { type: "md", id: 9 } })).toBeNull();
  });

  it("has the text of its document in one place", () => {
    expect(articleOf(page, { container: MD as never })).toBe(find("[data-markdown]"));
    expect(articleOf(page, { container: { type: "md", id: 9 } })).toBe(find("[data-blank]").parentElement);
  });
});

describe("where the writing of a pressed text starts", () => {
  /** What is pressed: a place in the letters of an element. */
  const press = (selector: string, offset: number): void => {
    Object.defineProperty(document, "caretPositionFromPoint", { configurable: true, value: () => ({ offsetNode: find(selector).firstChild, offset }) });
  };
  beforeEach(() => {
    page.innerHTML = `<p>Set <code>theme</code> in the <a href="#s">settings</a> file<b> first</b></p><pre><code>const one = 1;</code></pre>`;
  });
  afterEach(() => {
    document.getSelection()?.removeAllRanges();
    Reflect.deleteProperty(document, "caretPositionFromPoint");
  });

  it.each([
    ["the words before anything else", "p", 2, "Se".length],
    ["a program among the words", "p code", 3, "Set the".length],
    ["a link after a program", "p a", 4, "Set theme in the sett".length],
    ["words marked at the end", "p b", 6, "Set theme in the settings file first".length],
  ])("is at the pressed letter, in %s", (_where, selector, offset, start) => {
    press(selector, offset);
    expect(textStart(find("p"), POINT)).toEqual({ start, end: start });
  });

  it("is at the pressed letter of the program, in a block of code", () => {
    press("pre code", 6);
    expect(textStart(find("pre"), POINT)).toEqual({ start: 6, end: 6 });
  });

  it("is at the letters that were chosen, across what is marked", () => {
    press("p a", 8);
    document.getSelection()?.setBaseAndExtent(find("p code").firstChild as Node, 2, find("p a").firstChild as Node, 8);
    expect(textStart(find("p"), POINT)).toEqual({ start: "Set th".length, end: "Set theme in the settings".length });
  });

  it("is after all the letters when none was pressed", () => {
    Object.defineProperty(document, "caretPositionFromPoint", { configurable: true, value: () => null });
    expect(textStart(find("p"), POINT)).toBe("end");
  });
});
