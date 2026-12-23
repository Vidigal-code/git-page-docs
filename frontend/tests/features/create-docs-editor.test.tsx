// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { openingField, type SheetKind } from "@/page-slices/create-docs/model/editor";
import { PLAIN_HINTS, type FormHints } from "@/page-slices/create-docs/model/form";
import { readPart, type Part } from "@/page-slices/create-docs/model/parts";
import { StudioError, type JsonObject, type JsonValue } from "@/page-slices/create-docs/model/project";
import { PartEditor } from "@/page-slices/create-docs/ui/part-editor";
import { official, withVersion } from "./create-docs-fixtures";

const TEXTS = getStudioTexts("en");
const VIDEO: Part = {
  value: { id: 4, title: { en: "Clip" }, video: { videoType: { en: "youtube" }, pathVideo: { en: "" } }, fullscreenEnabled: true },
  documents: [],
};
const NOTES_PATH = "gitpagedocs/docs/versions/0.0.1/en/md/notes.md";
const NOTES: Part = { value: { id: 1, title: { en: "Notes" } }, documents: [{ language: "en", path: NOTES_PATH, text: "# Notes\n" }] };
const MENU: Part = {
  value: { items: [{ id: 1, en: { title: "One", pathClick: "" } }, { id: 2, en: { title: "Two", pathClick: "" } }] },
  documents: [],
};

/** A menu as its form is helped with: what a new item is, what an item opens and what it may be given. */
const MENU_HINTS: FormHints = {
  ...PLAIN_HINTS,
  template: () => ({ id: 0, en: { title: "", pathClick: "" } }),
  choices: path => (path[path.length - 1] === "pathClick" ? [{ id: "", label: "Nothing" }, { id: "page:7", label: "Seventh" }] : null),
  options: (path): JsonObject => (path.length === 2 ? { submenus: [] } : {}),
};

interface Opened {
  onSave: ReturnType<typeof vi.fn<(part: Part) => void>>;
  onCancel: ReturnType<typeof vi.fn<() => void>>;
}

function open(part: Part, options: { hints?: FormHints; field?: string; opensOn?: SheetKind; language?: string } = {}): Opened {
  const onSave = vi.fn<(part: Part) => void>();
  const onCancel = vi.fn<() => void>();
  render(<PartEditor title="Part" part={part} hints={options.hints ?? PLAIN_HINTS} documentHints={PLAIN_HINTS} language={options.language ?? "en"} texts={TEXTS} field={options.field}
    opensOn={options.opensOn} onSave={onSave} onCancel={onCancel} />);
  return { onSave, onCancel };
}

const form = (): HTMLElement => screen.getByRole("region", { name: "Form" });
const json = (): HTMLTextAreaElement => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "JSON of this part" });
const written = (): JsonValue => JSON.parse(json().value) as JsonValue;
const field = (name: string): HTMLInputElement => within(form()).getByRole<HTMLInputElement>("textbox", { name });
const saveButton = (): HTMLButtonElement => screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
const type = (element: HTMLElement, value: string): boolean => fireEvent.change(element, { target: { value } });

beforeEach(() => {
  // jsdom has no matchMedia; a field with choices asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the editor of a part of the documentation", () => {
  it("opens on the form of the part with the JSON of that part alone under it, each writing the other", () => {
    open(VIDEO);

    expect(screen.getByRole("dialog", { name: "Part" })).not.toBeNull();
    expect(screen.queryByRole("combobox", { name: "Editing" })).toBeNull();
    expect(written()).toEqual(VIDEO.value);

    type(field("title › en"), "Film");
    expect(written()).toMatchObject({ title: { en: "Film" } });

    type(json(), JSON.stringify({ ...(VIDEO.value as object), title: { en: "Written" } }));
    expect(field("title › en").value).toBe("Written");

    fireEvent.click(within(form()).getByRole("checkbox", { name: "fullscreenEnabled" }));
    expect(written()).toMatchObject({ fullscreenEnabled: false });
    type(within(form()).getByRole("spinbutton", { name: "id" }), "9");
    expect(written()).toMatchObject({ id: 9 });
  });

  it("keeps a JSON that cannot be read from being saved, says why, and goes on from the last one that could", () => {
    const { onSave } = open(VIDEO);

    type(json(), "{ not json");
    expect(screen.getByRole("alert").textContent).toContain("This JSON is not valid");
    expect(json().getAttribute("aria-invalid")).toBe("true");
    expect(saveButton().disabled).toBe(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "s", ctrlKey: true });
    expect(onSave).not.toHaveBeenCalled();
    expect(field("title › en").value).toBe("Clip");

    type(field("title › en"), "Film");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(saveButton().disabled).toBe(false);
    expect(written()).toMatchObject({ title: { en: "Film" } });
  });

  it("saves with its button and with its keys, says why a part could not be saved, and cancels", () => {
    const { onSave, onCancel } = open(VIDEO);

    type(field("video › pathVideo › en"), "76979871");
    fireEvent.click(saveButton());
    const saved = { value: { ...(VIDEO.value as object), video: { videoType: { en: "youtube" }, pathVideo: { en: "76979871" } } }, documents: [] };
    expect(onSave).toHaveBeenLastCalledWith(saved);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "S", metaKey: true });
    expect(onSave).toHaveBeenCalledTimes(2);

    onSave.mockImplementation(() => {
      throw new StudioError("idChanged");
    });
    fireEvent.click(saveButton());
    expect(screen.getByRole("alert").textContent).toBe("The id cannot be changed here.");
    type(field("title › en"), "Again");
    expect(screen.queryByRole("alert")).toBeNull();

    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it("adds an item to a list, moves it, takes one out, and gives an item what it opens and an option it has not", () => {
    open(MENU, { hints: MENU_HINTS });
    const items = (): JsonValue[] => (written() as { items: JsonValue[] }).items;

    fireEvent.click(within(form()).getByRole("button", { name: "Add item: items" }));
    expect(items()).toHaveLength(3);
    expect(items()[2]).toEqual({ id: 3, en: { title: "", pathClick: "" } });
    // What was added opens for its fields to be written; the others wait under their names.
    type(field("items › 2 › en › title"), "Three");
    expect(within(form()).queryByRole("textbox", { name: "items › 0 › en › title" })).toBeNull();

    fireEvent.click(within(form()).getByRole("button", { name: "Move up: items › Three" }));
    expect(items().map(item => (item as { id: number }).id)).toEqual([1, 3, 2]);
    expect(within(form()).getByRole<HTMLButtonElement>("button", { name: "Move up: items › One" }).disabled).toBe(true);
    expect(within(form()).getByRole<HTMLButtonElement>("button", { name: "Move down: items › Two" }).disabled).toBe(true);

    fireEvent.click(within(form()).getByRole("button", { name: "Remove item: items › Two" }));
    expect(items().map(item => (item as { id: number }).id)).toEqual([1, 3]);

    fireEvent.click(within(form()).getByRole("button", { name: "One" }));
    type(within(form()).getByRole("combobox", { name: "items › 0 › en › pathClick" }), "page:7");
    type(within(form()).getByRole("combobox", { name: "items › 0 › Add option" }), "submenus");
    expect(items()[0]).toEqual({ id: 1, en: { title: "One", pathClick: "page:7" }, submenus: [] });
    fireEvent.click(within(form()).getByRole("button", { name: "Add item: items › 0 › submenus" }));
    expect(items()[0]).toMatchObject({ submenus: [{ id: 4, en: { title: "", pathClick: "" } }] });
  });

  it("shows a field that cannot be changed as it is, and one with choices with what it says when that is not one of them", () => {
    const hints: FormHints = { ...PLAIN_HINTS, locked: path => path[0] === "id", choices: path => (path[0] === "mode" ? [{ id: "classic", label: "classic" }] : null) };
    open({ value: { id: 4, mode: "custom" }, documents: [] }, { hints });

    expect(within(form()).getByRole<HTMLInputElement>("spinbutton", { name: "id" }).disabled).toBe(true);
    const mode = within(form()).getByRole<HTMLSelectElement>("combobox", { name: "mode" });
    expect(Array.from(mode.options).map(option => option.value)).toEqual(["custom", "classic"]);
    type(mode, "classic");
    expect(written()).toEqual({ id: 4, mode: "classic" });
  });

  it("shows only the fields its filter finds, by their name or by what they say, and says when it finds none", () => {
    open(VIDEO, { field: "pathVideo" });
    const filter = screen.getByRole<HTMLInputElement>("searchbox", { name: "Filter the fields" });

    expect(filter.value).toBe("pathVideo");
    expect(field("video › pathVideo › en")).not.toBeNull();
    expect(within(form()).queryByRole("textbox", { name: "title › en" })).toBeNull();

    type(filter, "CLIP");
    expect(field("title › en").value).toBe("Clip");
    expect(within(form()).queryByRole("textbox", { name: "video › pathVideo › en" })).toBeNull();

    type(filter, "nothing of the kind");
    expect(within(form()).getByText("No field with that name.")).not.toBeNull();
    type(filter, "");
    expect(field("title › en")).not.toBeNull();
    expect(field("video › pathVideo › en")).not.toBeNull();
  });

  it("gives each file of a part a sheet of its own, written as the text it is", async () => {
    const { onSave } = open(NOTES);
    // Where there is room, each sheet is a tab, one click away.
    const sheets = within(screen.getByRole("tablist", { name: "Editing" }));
    const sheet = (name: string): HTMLElement => sheets.getByRole("tab", { name });

    expect(sheets.getAllByRole("tab").map(tab => tab.textContent)).toEqual(["Options", "Content (en)"]);
    expect(sheet("Options").getAttribute("aria-selected")).toBe("true");
    expect(form()).not.toBeNull();

    fireEvent.click(sheet("Content (en)"));
    expect(sheet("Content (en)").getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByRole("region", { name: "Form" })).toBeNull();
    type(screen.getByRole("textbox", { name: "Text" }), "# Rewritten\n");
    expect((await within(screen.getByRole("region", { name: "Preview" })).findByRole("heading", { name: "Rewritten" })).tagName).toBe("H1");

    fireEvent.click(sheet("Options"));
    type(field("title › en"), "Renamed");
    fireEvent.click(saveButton());
    expect(onSave).toHaveBeenCalledWith({ value: { id: 1, title: { en: "Renamed" } }, documents: [{ language: "en", path: NOTES_PATH, text: "# Rewritten\n" }] });
  });

  it("opens on what the part shows when that is asked for, in the language being read", () => {
    const inPortuguese = NOTES_PATH.replace("/en/", "/pt/");
    const part: Part = { value: { id: 1, title: { en: "Notes" } }, documents: [{ language: "en", path: NOTES_PATH, text: "# Notes\n" }, { language: "pt", path: inPortuguese, text: "# Notas\n" }] };
    const selected = (): string | null => screen.getByRole("tab", { selected: true }).textContent;
    const text = (): string => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Text" }).value;

    open(part, { opensOn: "content", language: "pt" });
    expect(selected()).toBe("Content (pt)");
    expect(text()).toBe("# Notas\n");
    cleanup();

    // A language the part has no file for opens the first of its files.
    open(part, { opensOn: "content", language: "es" });
    expect(selected()).toBe("Content (en)");
    expect(text()).toBe("# Notes\n");
    cleanup();

    // A part with no file keeps what it shows among its options, which are all there is to open.
    open(VIDEO, { opensOn: "content", field: "video" });
    expect(screen.queryByRole("tablist", { name: "Editing" })).toBeNull();
    expect(field("video › pathVideo › en")).not.toBeNull();
    expect(within(form()).queryByRole("textbox", { name: "title › en" })).toBeNull();
  });

  it("opens an HTML container that shows the page of an address on that address, which is saved with no file written", () => {
    const [address, moved] = ["https://example.test/guide/", "https://example.test/console/"];
    const ref = { kind: "container", type: "html", id: 2 } as const;
    const files = withVersion(official(), (config) => {
      config.routesHtml = [{ id: 2, title: { en: "Outside" }, url: { en: address, pt: address } }];
    });
    const part = readPart(files, ref);
    const { onSave } = open(part, { opensOn: "content", field: openingField(ref, part, { opensOn: "content" }) });

    // The address of each language is all there is to write: no sheet offers a file in its place.
    expect(screen.queryByRole("tablist", { name: "Editing" })).toBeNull();
    expect([field("url › en").value, field("url › pt").value]).toEqual([address, address]);
    expect(within(form()).queryByRole("textbox", { name: "title › en" })).toBeNull();

    type(field("url › pt"), moved);
    fireEvent.click(saveButton());
    expect(onSave).toHaveBeenCalledWith({ value: { id: 2, title: { en: "Outside" }, url: { en: address, pt: moved } }, documents: [] });
  });

  it("lists its sheets at the center of a small screen, where tabs have no room", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("max-width"), media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
    // jsdom does not scroll: the list brings its current choice into view.
    Element.prototype.scrollIntoView = vi.fn();
    open(NOTES, { opensOn: "content" });

    expect(screen.queryByRole("tablist", { name: "Editing" })).toBeNull();
    const sheets = screen.getByRole<HTMLSelectElement>("combobox", { name: "Editing" });
    expect(sheets.value).toBe(NOTES_PATH);
    expect(sheets.getAttribute("aria-haspopup")).toBe("dialog");
    fireEvent.keyDown(sheets, { key: "Enter" });
    fireEvent.click(within(screen.getByRole("dialog", { name: "Editing" })).getByRole("button", { name: "Options" }));
    expect(form()).not.toBeNull();
  });

  it("edits a file of JSON through a form of its own, and a text with no preview as text alone", () => {
    const path = "gitpagedocs/langs/en.json";
    open({ documents: [{ language: "", path, text: '{ "hello": "Hello" }' }] });
    type(field("hello"), "Hi");
    expect(written()).toEqual({ hello: "Hi" });
    cleanup();

    open({ documents: [{ language: "", path: "gitpagedocs/notes.txt", text: "plain" }] });
    expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Text" }).value).toBe("plain");
    expect(screen.queryByRole("region", { name: "Preview" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Form" })).toBeNull();
  });
});
