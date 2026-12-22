// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { PLAIN_HINTS, type FormHints } from "@/page-slices/create-docs/model/form";
import type { Part } from "@/page-slices/create-docs/model/parts";
import type { JsonObject, JsonValue } from "@/page-slices/create-docs/model/project";
import { PartEditor } from "@/page-slices/create-docs/ui/part-editor";

const TEXTS = getStudioTexts("en");
const COVER_PATH = "gitpagedocs/docs/versions/0.0.1/en/home/cover.json";

function open(part: Part, hints: Partial<Pick<Parameters<typeof PartEditor>[0], "hints" | "documentHints">> = {}): void {
  render(<PartEditor title="Part" part={part} hints={hints.hints ?? PLAIN_HINTS} documentHints={hints.documentHints ?? PLAIN_HINTS} language="en" texts={TEXTS} onSave={vi.fn()} onCancel={vi.fn()} />);
}

const form = (): HTMLElement => screen.getByRole("region", { name: "Form" });
const written = (): JsonValue => JSON.parse(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "JSON of this part" }).value) as JsonValue;
const button = (name: string): HTMLButtonElement => within(form()).getByRole<HTMLButtonElement>("button", { name });
const choose = (name: string, value: string): boolean => fireEvent.change(within(form()).getByRole("combobox", { name }), { target: { value } });

beforeEach(() => {
  // jsdom has no matchMedia; a field with choices asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("what a part may be given and may go without, in its form", () => {
  const options = (path: readonly (string | number)[]): JsonObject => {
    if (path.length === 0) return { marginTop: "", video: { url: "" } };
    return path[0] === "title" ? { en: "", pt: "" } : {};
  };
  const hints: FormHints = { ...PLAIN_HINTS, options };

  it("gives a text the language it is not written in yet, and takes an option out again", () => {
    open({ value: { id: 1, title: { en: "Cover" }, marginTop: "2rem" }, documents: [] }, { hints });

    const languages = within(form()).getByRole<HTMLSelectElement>("combobox", { name: "title › Add option" });
    expect(Array.from(languages.options).map(option => option.value)).toEqual(["", "pt"]);
    choose("title › Add option", "pt");
    expect(written()).toMatchObject({ title: { en: "Cover", pt: "" } });
    expect(within(form()).queryByRole("combobox", { name: "title › Add option" })).toBeNull();

    fireEvent.click(button("Remove option: marginTop"));
    expect(written()).toEqual({ id: 1, title: { en: "Cover", pt: "" } });
    const offered = within(form()).getByRole<HTMLSelectElement>("combobox", { name: "Add option" });
    expect(Array.from(offered.options).map(option => option.value)).toEqual(["", "marginTop", "video"]);

    // What a part cannot go without has no such button.
    expect(within(form()).queryByRole("button", { name: "Remove option: id" })).toBeNull();
    choose("Add option", "video");
    fireEvent.click(button("Remove option: video"));
    expect(written()).toEqual({ id: 1, title: { en: "Cover", pt: "" } });
  });

  it("helps the form of the file of a container with what that file takes", () => {
    const documentHints: FormHints = { ...PLAIN_HINTS, template: () => ({ label: "", route: 1 }), options: (path): JsonObject => (path.length === 0 ? { actions: [] } : {}) };
    open({ value: { id: 1 }, documents: [{ language: "en", path: COVER_PATH, text: '{ "title": "Cover" }' }] }, { documentHints });

    fireEvent.click(screen.getByRole("tab", { name: "Content (en)" }));
    choose("Add option", "actions");
    fireEvent.click(button("Add item: actions"));

    expect(written()).toEqual({ title: "Cover", actions: [{ label: "", route: 1 }] });
  });
});

describe("the items of a list in the form of a part", () => {
  const items = (): JsonValue[] => (written() as { items: JsonValue[] }).items;
  const menu: Part = {
    value: { items: [{ id: 1, en: { title: "One", pathClick: "" } }, { id: 2, en: { title: "Two", pathClick: "" } }, { id: 3, en: { title: "Three", pathClick: "" } }] },
    documents: [],
  };

  it("keeps the focus on an item while it is moved, so the same key moves it again", () => {
    open(menu);

    button("Move down: items › One").focus();
    fireEvent.click(button("Move down: items › One"));
    expect(items().map(item => (item as { id: number }).id)).toEqual([2, 1, 3]);
    expect(document.activeElement).toBe(button("Move down: items › One"));

    fireEvent.click(button("Move down: items › One"));
    expect(items().map(item => (item as { id: number }).id)).toEqual([2, 3, 1]);
    // At the end of the list it cannot go further down: the focus waits on the way back.
    expect(document.activeElement).toBe(button("Move up: items › One"));
  });

  it("keeps an item open while it is moved, and the others closed", () => {
    open(menu);

    fireEvent.click(button("Two"));
    expect(within(form()).getByRole<HTMLInputElement>("textbox", { name: "items › 1 › en › title" }).value).toBe("Two");
    fireEvent.click(button("Move up: items › Two"));

    expect(within(form()).getByRole<HTMLInputElement>("textbox", { name: "items › 0 › en › title" }).value).toBe("Two");
    expect(within(form()).queryByRole("textbox", { name: "items › 1 › en › title" })).toBeNull();
  });
});

describe("a number in the form of a part", () => {
  const size = (): HTMLInputElement => within(form()).getByRole<HTMLInputElement>("spinbutton", { name: "size" });
  const write = (text: string): boolean => fireEvent.change(size(), { target: { value: text } });

  it("is cleared to be written again: the field stays empty, and the setting stays what it was until a number is written", () => {
    open({ value: { size: 12 }, documents: [] });
    expect(size().value).toBe("12");

    write("");
    expect(size().value).toBe("");
    expect(written()).toEqual({ size: 12 });

    write("7");
    expect(size().value).toBe("7");
    expect(written()).toEqual({ size: 7 });
    write("7.5");
    expect(written()).toEqual({ size: 7.5 });
    write("-3");
    expect(written()).toEqual({ size: -3 });
  });

  it("shows the setting again once a field that was left empty is left", () => {
    open({ value: { size: 12 }, documents: [] });

    write("");
    fireEvent.blur(size());
    expect(size().value).toBe("12");
    expect(written()).toEqual({ size: 12 });
  });
});
