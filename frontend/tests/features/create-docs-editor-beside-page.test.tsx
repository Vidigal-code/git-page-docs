// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { PLAIN_HINTS } from "@/page-slices/create-docs/model/form";
import type { Part } from "@/page-slices/create-docs/model/parts";
import { StudioError, type JsonValue } from "@/page-slices/create-docs/model/project";
import { Dock } from "@/page-slices/create-docs/ui/dock";
import { PartEditor, type PartEditorProps } from "@/page-slices/create-docs/ui/part-editor";

const TEXTS = getStudioTexts("en");
/** How long the editor waits after the last change before the page is drawn with it; longer than it, to be past it. */
const AFTER_DRAFT_MS = 1000;
const SITE: Part = { value: { name: "Docs", headerName: "Docs" }, documents: [] };
const NOTES_PATH = "gitpagedocs/docs/versions/0.0.1/en/md/notes.md";
const NOTES: Part = { value: { id: 1, title: { en: "Notes" } }, documents: [{ language: "en", path: NOTES_PATH, text: "# Notes\n" }] };

type Options = Partial<Pick<PartEditorProps, "renderLead" | "opensOn" | "field">>;

function open(part: Part, options: Options = {}) {
  const onDraft = vi.fn<(part: Part) => void>();
  const onSave = vi.fn<(part: Part) => void>();
  const onCancel = vi.fn<() => void>();
  const view = render(
    <>
      <button type="button">Page</button>
      <PartEditor title="Part" part={part} hints={PLAIN_HINTS} documentHints={PLAIN_HINTS} language="en" texts={TEXTS} onDraft={onDraft} onSave={onSave} onCancel={onCancel} {...options} />
    </>,
  );
  return { onDraft, onSave, onCancel, view };
}

const editor = (): HTMLDialogElement => screen.getByRole<HTMLDialogElement>("dialog", { name: "Part" });
const form = (): HTMLElement => screen.getByRole("region", { name: "Form" });
const json = (): HTMLTextAreaElement => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "JSON of this part" });
const field = (name: string): HTMLInputElement => within(form()).getByRole<HTMLInputElement>("textbox", { name });
const type = (element: HTMLElement, value: string): boolean => fireEvent.change(element, { target: { value } });
const wait = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom has no matchMedia; the editor asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the editor of a part, beside the page that shows the part", () => {
  it("opens without closing the page under it, so the page goes on being read and used", () => {
    // jsdom opens no dialog: these stand for what a browser has.
    const show = vi.fn(function show(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    const showModal = vi.fn();
    Object.assign(HTMLDialogElement.prototype, { show, showModal });
    try {
      open(SITE);

      expect(editor().open).toBe(true);
      expect(show).toHaveBeenCalledTimes(1);
      // A modal dialog would make everything else inert.
      expect(showModal).not.toHaveBeenCalled();
      expect(editor().dataset.size).toBe("docked");
    } finally {
      Reflect.deleteProperty(HTMLDialogElement.prototype, "show");
      Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    }
  });

  it("shows the part as it is being written a moment after the last change, and not before", () => {
    const { onDraft } = open(SITE);
    wait(AFTER_DRAFT_MS);
    // What the editor opened with is what the page already shows.
    expect(onDraft).not.toHaveBeenCalled();

    type(field("headerName"), "Do");
    type(field("headerName"), "Documentation");
    expect(onDraft).not.toHaveBeenCalled();
    wait(AFTER_DRAFT_MS);

    expect(onDraft).toHaveBeenCalledTimes(1);
    expect(onDraft).toHaveBeenLastCalledWith({ value: { name: "Docs", headerName: "Documentation" }, documents: [] });
  });

  it("shows what is written in the JSON and in the file of a language as well", () => {
    const { onDraft } = open(NOTES);

    type(json(), JSON.stringify({ id: 1, title: { en: "Diary" } }));
    wait(AFTER_DRAFT_MS);
    expect(onDraft).toHaveBeenLastCalledWith({ value: { id: 1, title: { en: "Diary" } }, documents: NOTES.documents });

    fireEvent.click(screen.getByRole("tab", { name: "Content (en)" }));
    type(screen.getByRole("textbox", { name: "Text" }), "# Diary\n");
    wait(AFTER_DRAFT_MS);
    expect(onDraft).toHaveBeenLastCalledWith({ value: { id: 1, title: { en: "Diary" } }, documents: [{ language: "en", path: NOTES_PATH, text: "# Diary\n" }] });
  });

  it("keeps the page as it was last shown while the JSON cannot be read", () => {
    const { onDraft } = open(SITE);

    type(json(), "{ not json");
    wait(AFTER_DRAFT_MS);

    expect(onDraft).not.toHaveBeenCalled();
  });

  it("says why a part cannot be shown, and goes on once it is written another way", () => {
    const { onDraft } = open(SITE);
    onDraft.mockImplementationOnce(() => {
      throw new StudioError("idChanged");
    });

    type(field("headerName"), "One");
    wait(AFTER_DRAFT_MS);
    expect(screen.getByRole("alert").textContent).toBe("The id cannot be changed here.");

    type(field("headerName"), "Two");
    expect(screen.queryByRole("alert")).toBeNull();
    wait(AFTER_DRAFT_MS);
    expect(onDraft).toHaveBeenCalledTimes(2);
  });

  it("saves with its keys wherever the focus is, in the page as well", () => {
    const { onSave } = open(SITE);

    type(field("headerName"), "Documentation");
    fireEvent.keyDown(screen.getByRole("button", { name: "Page" }), { key: "s", ctrlKey: true });

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenLastCalledWith({ value: { name: "Docs", headerName: "Documentation" }, documents: [] });
  });

  it("closes with Escape while the focus is in it, and leaves Escape to the page otherwise", () => {
    const { onCancel } = open(SITE);

    fireEvent.keyDown(screen.getByRole("button", { name: "Page" }), { key: "Escape" });
    expect(onCancel).not.toHaveBeenCalled();

    fireEvent.keyDown(field("headerName"), { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("gives the focus back to what opened it when it closes", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();
    const { view } = open(SITE);

    view.unmount();

    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("covers the page when asked, and stands beside it again", () => {
    open(SITE);

    fireEvent.click(screen.getByRole("button", { name: "Editor over the whole page" }));
    expect(editor().dataset.size).toBe("full");
    const back = screen.getByRole("button", { name: "Show the page beside the editor" });
    expect(back.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(back);
    expect(editor().dataset.size).toBe("docked");
  });

  it("draws the options of the part in another shape above their form, writing the same value, and leaves them out of a search of the fields", () => {
    const renderLead = (value: JsonValue, onChange: (value: JsonValue) => void) => (
      <button type="button" onClick={() => onChange({ ...(value as object), name: "From the list" })}>Lead</button>
    );
    open(SITE, { renderLead });

    fireEvent.click(within(form()).getByRole("button", { name: "Lead" }));
    expect(field("name").value).toBe("From the list");
    expect(JSON.parse(json().value)).toEqual({ name: "From the list", headerName: "Docs" });

    type(screen.getByRole("searchbox", { name: "Filter the fields" }), "header");
    expect(within(form()).queryByRole("button", { name: "Lead" })).toBeNull();
  });

  it("keeps the options in another shape off the sheet of a file", () => {
    open(NOTES, { renderLead: () => <button type="button">Lead</button>, opensOn: "content" });

    expect(screen.queryByRole("button", { name: "Lead" })).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Options" }));
    expect(screen.getByRole("button", { name: "Lead" })).not.toBeNull();
  });
});

describe("the bar of the studio while a part is edited", () => {
  it("leaves the screen and stays in the page, so the button that opened the editor takes the focus back", () => {
    const props = { view: "documentation" as const, texts: TEXTS, disabled: new Set<never>(), pressed: new Set<never>(), onView: vi.fn(), onAction: vi.fn(), onMore: vi.fn() };
    const { rerender } = render(<Dock {...props} />);
    const bar = screen.getByRole("navigation", { name: "Documentation studio" });
    expect(bar.hidden).toBe(false);

    rerender(<Dock {...props} isHidden />);

    expect(bar.isConnected).toBe(true);
    expect(bar.hidden).toBe(true);
  });
});
