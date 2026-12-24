// @vitest-environment jsdom
import { useRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import { scrollToSee, usePressedInView } from "@/page-slices/create-docs/ui/use-pressed-in-view";

const WINDOW_HEIGHT = 800;
const HEADER_END = 70;
/** Where the editor starts when it stands under the page. */
const SHEET_TOP = 340;
/** The middle of what is seen of the page between its header and that editor. */
const MIDDLE = (HEADER_END + SHEET_TOP) / 2;

const boxes = new Map<string, Partial<DOMRect>>();
let scrollBy: Mock;

interface Positions {
  menuPosition?: "fixed" | "sticky";
  /** The header of the page stands at the top of the window; one inside a container goes with it. */
  headerPosition?: "static" | "sticky";
}

/** The page and the studio around it, with an editor over one side of the window while there is one. */
function Studio({ editor, menuPosition = "fixed", headerPosition = "sticky" }: Readonly<{ editor: object | null } & Positions>) {
  const studio = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  usePressedInView(studio, page, editor);
  return (
    <div ref={studio}>
      <div ref={page}>
        <header data-testid="header" style={{ position: headerPosition }} />
        <nav style={{ position: menuPosition }}><button type="button" data-testid="row">Row of the menu</button></nav>
        <article><p data-testid="text">A text</p><button type="button" data-testid="pencil">Edit</button></article>
        <fieldset hidden={editor !== null}><button type="button" data-testid="bar">Content</button></fieldset>
        <section data-testid="container"><fieldset hidden={editor !== null}><button type="button" data-testid="card-bar">Card</button></fieldset></section>
      </div>
      <dialog open={editor === null} data-testid="list"><button type="button">Edit the card</button></dialog>
      <div><button type="button">Settings</button></div>
      {editor !== null && <dialog open data-testid="editor" />}
    </div>
  );
}

beforeEach(() => {
  boxes.clear();
  boxes.set("header", { top: 0, bottom: HEADER_END, height: HEADER_END, left: 0 });
  boxes.set("editor", { top: SHEET_TOP, bottom: WINDOW_HEIGHT, height: WINDOW_HEIGHT - SHEET_TOP, left: 0 });
  boxes.set("text", { top: 600, bottom: 700, height: 100, left: 20 });
  boxes.set("pencil", { top: 500, bottom: 540, height: 40, left: 20 });
  boxes.set("row", { top: 600, bottom: 640, height: 40, left: 20 });
  boxes.set("container", { top: 620, bottom: 1620, height: 1000, left: 20 });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function box(this: Element) {
    return { top: 0, bottom: 0, height: 0, left: 0, ...boxes.get((this as HTMLElement).dataset.testid ?? "") } as DOMRect;
  });
  // Nothing is laid out here: what is hidden has no box, and all the rest has one.
  vi.spyOn(Element.prototype, "getClientRects").mockImplementation(function rects(this: Element) {
    return (this.closest("[hidden]") ? [] : [this.getBoundingClientRect()]) as unknown as DOMRectList;
  });
  scrollBy = vi.fn();
  vi.stubGlobal("scrollBy", scrollBy);
  vi.stubGlobal("innerHeight", WINDOW_HEIGHT);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("how far a page is scrolled for a place of it to be seen", () => {
  const ROOM = { start: 70, end: 340 };

  it.each([
    ["is seen already", 200, 0],
    ["is under what covers the end of the page", 640, 640 - 205],
    ["is right at the edge of what covers it, where the next line would not be seen", 335, 335 - 205],
    ["is under the header", 40, 40 - 205],
  ])("goes to the middle of what is seen only when it has to: a place that %s", (_, place, expected) => {
    expect(scrollToSee(place, ROOM)).toBe(expected);
  });

  it("stays where it is when an editor leaves nothing of it to be seen", () => {
    expect(scrollToSee(640, { start: 70, end: 0 })).toBe(0);
    expect(scrollToSee(640, { start: 70, end: 120 })).toBe(0);
  });
});

describe("what the editor of a part was opened from", () => {
  function pressAndOpen(press: () => void, props: Positions = {}): void {
    const { rerender } = render(<Studio editor={null} {...props} />);
    press();
    expect(scrollBy).not.toHaveBeenCalled();
    rerender(<Studio editor={{ kind: "editor" }} {...props} />);
  }

  it("is brought from under the editor to where it is seen, by the place of it that was pressed", () => {
    pressAndOpen(() => fireEvent.click(screen.getByTestId("text"), { detail: 1, clientY: 680 }));
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 680 - MIDDLE, behavior: "instant" });
  });

  it("is brought to the middle of the whole room above the editor where no header stands over the page", () => {
    boxes.set("header", { top: 200, bottom: 260, height: 60, left: 20 });
    pressAndOpen(() => fireEvent.click(screen.getByTestId("text"), { detail: 1, clientY: 680 }), { headerPosition: "static" });
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 680 - SHEET_TOP / 2, behavior: "instant" });
  });

  it("is brought by its middle when a key pressed it, which has no place", () => {
    pressAndOpen(() => fireEvent.click(screen.getByTestId("pencil"), { detail: 0, clientY: 0 }));
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 520 - MIDDLE, behavior: "instant" });
  });

  it("stays where it is while it is seen: beside an editor at the side of the page, and above one under it", () => {
    boxes.set("editor", { top: 0, bottom: WINDOW_HEIGHT, height: WINDOW_HEIGHT, left: 700 });
    pressAndOpen(() => fireEvent.click(screen.getByTestId("text"), { detail: 1, clientY: 650 }));
    expect(scrollBy).not.toHaveBeenCalled();
    cleanup();

    boxes.set("editor", { top: SHEET_TOP, left: 0 });
    boxes.set("text", { top: 180, height: 40, left: 20 });
    pressAndOpen(() => fireEvent.click(screen.getByTestId("text"), { detail: 1, clientY: 200 }));
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("is still what was pressed on the page when the editor is asked for in a list that opened from it", () => {
    pressAndOpen(() => {
      fireEvent.click(screen.getByTestId("pencil"), { detail: 1, clientY: 520 });
      fireEvent.click(screen.getByRole("button", { name: "Edit the card" }), { detail: 1, clientY: 400 });
    });
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 520 - MIDDLE, behavior: "instant" });
  });

  it.each([
    ["the bar above a container", "bar"],
    ["the bar of a card", "card-bar"],
  ])("is what %s edits when that bar leaves the page with its editor open", (_, bar) => {
    pressAndOpen(() => fireEvent.click(screen.getByTestId(bar), { detail: 1, clientY: 600 }));
    // Its start is seen, however tall it is.
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 620 - MIDDLE, behavior: "instant" });
  });

  it("is nothing of the page when the bar of the studio opened the editor", () => {
    pressAndOpen(() => {
      fireEvent.click(screen.getByTestId("text"), { detail: 1, clientY: 680 });
      fireEvent.click(screen.getByRole("button", { name: "Settings" }), { detail: 1, clientY: 790 });
    });
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it.each(["fixed", "sticky"] as const)("leaves the page alone when it does not go with the page, as a %s menu", (menuPosition) => {
    pressAndOpen(() => fireEvent.click(screen.getByTestId("row"), { detail: 1, clientY: 620 }), { menuPosition });
    expect(scrollBy).not.toHaveBeenCalled();
  });
});
