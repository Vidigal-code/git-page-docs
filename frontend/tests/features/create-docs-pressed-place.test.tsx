// @vitest-environment jsdom
import { useRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import type { ContainerRef } from "@/page-slices/create-docs/model/containers";
import { placeOf, type PressedText } from "@/page-slices/create-docs/model/editor";
import { PLAIN_HINTS } from "@/page-slices/create-docs/model/form";
import type { Part } from "@/page-slices/create-docs/model/parts";
import { PartEditor } from "@/page-slices/create-docs/ui/part-editor";
import { containerTarget, pressedPlace, useClickEdit, type PressedPlace } from "@/page-slices/create-docs/ui/use-click-edit";

const TEXTS = getStudioTexts("en");

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "caretPositionFromPoint");
});

/** Has the browser say that a press landed `offset` characters into the text of an element. */
function pressAt(element: Element, offset: number): void {
  const node = element.firstChild;
  Object.defineProperty(document, "caretPositionFromPoint", { configurable: true, value: () => ({ offsetNode: node, offset }) });
}

describe("where a text says what was pressed in the page", () => {
  const SOURCE = "# Guide\n\nRead **the docs** first.\n\nThen write.\n";
  const said = (text: string, offset = text.length): PressedText => ({ text, offset });

  it("is where the text says it, as far in as the press was", () => {
    expect(placeOf(SOURCE, [said("Guide", 2)])).toBe(4);
    expect(placeOf(SOURCE, [said("Then write.", 0)])).toBe(SOURCE.indexOf("Then"));
    // With nothing known of how far in the press was, it is the end of what was pressed.
    expect(placeOf(SOURCE, [said("Then write.")])).toBe(SOURCE.indexOf("Then") + 11);
  });

  it("is the first thing the text says, from the most exact to the least", () => {
    // A paragraph is not written as it is read where it marks its words; one run of it is.
    expect(placeOf(SOURCE, [said("Read the docs first.", 9), said("the docs", 4)])).toBe(SOURCE.indexOf("the docs") + 4);
  });

  it("is nowhere for a text that says none of it, and for what is too short to tell a place by", () => {
    expect(placeOf(SOURCE, [said("Nothing of the kind")])).toBeUndefined();
    expect(placeOf(SOURCE, [said("R")])).toBeUndefined();
    expect(placeOf(SOURCE, [])).toBeUndefined();
  });

  it("never goes past what was pressed", () => {
    expect(placeOf(SOURCE, [said("Guide", 99)])).toBe(SOURCE.indexOf("Guide") + 5);
    expect(placeOf(SOURCE, [said("Guide", -3)])).toBe(SOURCE.indexOf("Guide"));
  });
});

function Page({ onEdit }: Readonly<{ onEdit: (ref: ContainerRef, place: PressedPlace) => void }>) {
  const region = useRef<HTMLDivElement>(null);
  useClickEdit(region, true, onEdit);
  return (
    <div ref={region} data-testid="region">
      <div data-container={containerTarget({ type: "md", id: 1 })} />
      <article>
        <h1>Guide</h1>
        <p data-testid="paragraph">Read <strong>the docs</strong> first.</p>
        <pre data-testid="program">{"let a = 1;\nlet b = 2;\n"}</pre>
      </article>
      <div data-container={containerTarget({ type: "links", id: 110 })} />
      <section>
        <ul>
          <li data-testid="card"><fieldset data-card="Repository"><button type="button">Edit</button></fieldset><h3>Repository</h3><p>The code</p></li>
          <li><h3>No controls</h3></li>
        </ul>
      </section>
    </div>
  );
}

describe("what a press says of the place it landed on", () => {
  it("is the card of a list the press landed on, as the studio calls it", () => {
    const onEdit = vi.fn<(ref: ContainerRef, place: PressedPlace) => void>();
    render(<Page onEdit={onEdit} />);

    fireEvent.click(screen.getByText("The code"));
    expect(onEdit).toHaveBeenLastCalledWith({ type: "links", id: 110 }, expect.objectContaining({ card: "Repository" }));
    fireEvent.click(screen.getByText("No controls"));
    expect(onEdit.mock.calls.at(-1)?.[1].card).toBeUndefined();
    fireEvent.click(screen.getByText("Guide"));
    expect(onEdit.mock.calls.at(-1)?.[1].card).toBeUndefined();
  });

  it("is what the pressed element says where the browser does not tell how far in the press was", () => {
    const onEdit = vi.fn<(ref: ContainerRef, place: PressedPlace) => void>();
    render(<Page onEdit={onEdit} />);

    fireEvent.click(screen.getByText("Guide"));
    expect(onEdit).toHaveBeenLastCalledWith({ type: "md", id: 1 }, { texts: [{ text: "Guide", offset: 5 }] });
  });

  it("is the line the press landed on and the run of text under it, each with how far in the press was", () => {
    render(<Page onEdit={vi.fn()} />);
    const region = screen.getByTestId("region");
    const strong = screen.getByText("the docs");
    pressAt(strong, 4);

    expect(pressedPlace(strong, { x: 10, y: 10 }, region).texts).toEqual([
      { text: "Read the docs first.", offset: 9 },
      { text: "the docs", offset: 4 },
    ]);
  });

  it("is the one line of a text of several that the press landed on", () => {
    render(<Page onEdit={vi.fn()} />);
    const program = screen.getByTestId("program");
    pressAt(program, 15);

    expect(pressedPlace(program, { x: 10, y: 10 }, screen.getByTestId("region")).texts).toEqual([{ text: "let b = 2;", offset: 4 }]);
  });

  it("says nothing of a text where the press landed on none", () => {
    render(<Page onEdit={vi.fn()} />);
    const region = screen.getByTestId("region");
    Object.defineProperty(document, "caretPositionFromPoint", { configurable: true, value: () => null });

    expect(pressedPlace(screen.getByTestId("card"), { x: 10, y: 10 }, region)).toEqual({ card: "Repository", texts: [{ text: "EditRepositoryThe code", offset: 22 }] });
  });
});

describe("the editor of a file that opens where something was pressed", () => {
  const PATH = "gitpagedocs/docs/versions/0.0.1/en/md/guide.md";
  const TEXT = "# Guide\n\nRead **the docs** first.\n\nThen write.\n";
  const GUIDE: Part = { value: { id: 1, title: { en: "Guide" } }, documents: [{ language: "en", path: PATH, text: TEXT }] };
  const area = (): HTMLTextAreaElement => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Text" });

  function open(at?: readonly PressedText[]): void {
    render(<PartEditor title="Guide" part={GUIDE} hints={PLAIN_HINTS} documentHints={PLAIN_HINTS} language="en" texts={TEXTS} opensOn="content" at={at} onSave={vi.fn()} onCancel={vi.fn()} />);
  }

  it("puts the caret where the text says what was pressed, in the field that writes it", () => {
    open([{ text: "Then write.", offset: 4 }]);

    expect(document.activeElement).toBe(area());
    expect(area().selectionStart).toBe(TEXT.indexOf("Then") + 4);
    expect(area().selectionEnd).toBe(TEXT.indexOf("Then") + 4);
  });

  it("opens as it does otherwise where the text says nothing of what was pressed, or nothing was", () => {
    open([{ text: "Not written here", offset: 3 }]);
    expect(document.activeElement).not.toBe(area());
    cleanup();

    open();
    expect(document.activeElement).not.toBe(area());
  });
});
