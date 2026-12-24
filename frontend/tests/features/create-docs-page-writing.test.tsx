// @vitest-environment jsdom
import { useRef } from "react";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { editableMarkdown } from "@/page-slices/create-docs/model/in-place/editable-markdown";
import { usePageWriting, type DocumentWriting, type PageWriting } from "@/page-slices/create-docs/ui/in-place/use-page-writing";

const MARKDOWN = "# One\n\nTwo words.\n";
let writing: PageWriting;

function Page() {
  const region = useRef<HTMLDivElement>(null);
  writing = usePageWriting(region);
  return <><div ref={region} id="region" /><button type="button">Outside</button></>;
}

const region = (): HTMLElement => document.querySelector<HTMLElement>("#region") as HTMLElement;
/** Puts something on the page, as the site draws it. */
function put(tag: string, html: string): HTMLElement {
  const element = document.createElement(tag);
  element.innerHTML = html;
  region().append(element);
  return element;
}
const article = (markdown = MARKDOWN): HTMLElement => put("article", editableMarkdown(markdown).html);
const paragraphOf = (drawn: HTMLElement): HTMLElement => drawn.querySelector<HTMLElement>("p[data-block]") as HTMLElement;

function writeDocument(options: Partial<DocumentWriting> = {}) {
  const onEnd = vi.fn<DocumentWriting["onEnd"]>();
  const drawn = options.article ?? article();
  act(() => writing.writeDocument({ article: drawn, markdown: MARKDOWN, label: "Text", hint: "Write here", place: 1, start: "end", findAgain: () => undefined, onEnd, ...options }));
  return { drawn, onEnd };
}
function writeField(text = "Title") {
  const onEnd = vi.fn<(text: string | null) => void>();
  const element = put("h1", text);
  act(() => writing.writeField({ element, label: "Title", onEnd }));
  return { element, onEnd };
}

beforeEach(() => {
  render(<Page />);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("what is written on the page", () => {
  it("is one thing at a time: another one ends it, and keeps it", () => {
    const { drawn, onEnd } = writeDocument();
    expect(writing.written?.state.kind).toBe("paragraph");
    expect(writing.isIn(drawn)).toBe(true);
    paragraphOf(drawn).textContent = "Other words.";
    const field = writeField();
    expect(onEnd.mock.calls).toEqual([[{ article: drawn, markdown: "# One\n\nOther words.\n" }]]);
    expect(writing.written).toBeNull();
    expect(writing.elementOf()).toBe(field.element);
    expect(writing.holds(field.element.firstChild as Node)).toBe(true);
    expect(writing.holds(paragraphOf(drawn))).toBe(false);
  });

  it("is kept when a field leaves the page while it is written", async () => {
    const { element, onEnd } = writeField();
    element.textContent = "Another title";
    element.remove();
    await waitFor(() => expect(onEnd.mock.calls).toEqual([["Another title"]]));
    expect(writing.elementOf()).toBeNull();
  });

  it("goes on where the page draws the same document again", async () => {
    let again: HTMLElement | undefined;
    const { drawn, onEnd } = writeDocument({ findAgain: () => (again ? { article: again, markdown: MARKDOWN } : undefined) });
    paragraphOf(drawn).textContent = "Half a wo";
    again = article();
    drawn.remove();
    await waitFor(() => expect(writing.elementOf()).toBe(paragraphOf(again as HTMLElement)));
    expect(paragraphOf(again).textContent).toBe("Half a wo");
    expect(onEnd).not.toHaveBeenCalled();
    act(() => writing.end());
    expect(onEnd.mock.calls).toEqual([[{ article: again, markdown: "# One\n\nHalf a wo\n" }]]);
  });

  it("ends, and is kept, when the page draws its document no more", async () => {
    const { drawn, onEnd } = writeDocument();
    paragraphOf(drawn).textContent = "The last words.";
    drawn.remove();
    await waitFor(() => expect(onEnd.mock.calls).toEqual([[{ article: drawn, markdown: "# One\n\nThe last words.\n" }]]));
    expect(writing.written).toBeNull();
  });

  it("ends once the focus went away, but not while the page is being pressed", () => {
    vi.useFakeTimers();
    const { onEnd } = writeDocument();
    region().dispatchEvent(new Event("pointerdown", { bubbles: true }));
    act(() => document.querySelector("button")?.focus());
    act(() => vi.runAllTimers());
    // What is pressed may be another text of the same document: it is known once the pointer is up.
    expect(onEnd).not.toHaveBeenCalled();
    document.dispatchEvent(new Event("pointerup"));
    act(() => vi.runAllTimers());
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it("is kept when the page that holds it is left", () => {
    const { onEnd } = writeField("As it was");
    cleanup();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
