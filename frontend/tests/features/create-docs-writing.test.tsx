// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { fill, getStudioTexts } from "@/page-slices/create-docs/content";
import { PLAIN_HINTS, type FormHints } from "@/page-slices/create-docs/model/form";
import type { Part, PartDocument } from "@/page-slices/create-docs/model/parts";
import type { JsonObject, JsonValue } from "@/page-slices/create-docs/model/project";
import { PartEditor } from "@/page-slices/create-docs/ui/part-editor";

const TEXTS = getStudioTexts("en");
const LINKS: Part = {
  value: { items: [{ title: "Repository", url: "https://example.test/code" }, { title: "Site", url: "https://example.test/" }] },
  documents: [],
};
const LINK_HINTS: FormHints = {
  ...PLAIN_HINTS,
  template: () => ({ title: "", url: "" }),
  options: (path): JsonObject => (path.length === 2 ? { description: "" } : {}),
};
/** The same list of links in the words of a language. */
const linksIn = (language: string, titles: readonly string[]): PartDocument => ({
  language,
  path: `gitpagedocs/docs/versions/0.0.1/${language}/links/useful.json`,
  text: JSON.stringify({ items: titles.map((title, index) => ({ title, url: `https://example.test/${index}` })) }),
});
/** Longer than what is written on one line. */
const LONG = "https://example.test/a/page/whose/address/does/not/fit/on/one/line/of/a/form/";

function open(part: Part, field = "", hints: FormHints = PLAIN_HINTS): void {
  render(<PartEditor title="Part" part={part} hints={hints} documentHints={PLAIN_HINTS} language="en" texts={TEXTS} field={field} onSave={vi.fn()} onCancel={vi.fn()} />);
}

const form = (): HTMLElement => screen.getByRole("region", { name: "Form" });
const field = (name: string): HTMLElement => within(form()).getByRole("textbox", { name });
const fields = (): string[] => within(form()).queryAllByRole("textbox").map(each => each.getAttribute("aria-label") ?? "");
const type = (element: HTMLElement, value: string): boolean => fireEvent.change(element, { target: { value } });
const filter = (): HTMLElement => screen.getByRole("searchbox", { name: "Filter the fields" });

/** Writes each text in turn in a field, as its user does, and says whether it is the same field with the focus all along. */
function writes(name: string, texts: readonly string[]): boolean {
  const first = field(name);
  first.focus();
  return texts.every((text) => {
    type(field(name), text);
    return field(name) === first && document.activeElement === first;
  });
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("a text that is being written", () => {
  it("stays in the field it is written in however long or short it gets, so the caret is not lost", () => {
    open({ value: { short: "One", long: LONG }, documents: [] });

    expect(writes("short", [LONG.slice(0, 60), LONG.slice(0, 61), LONG, ""])).toBe(true);
    expect(writes("long", [LONG.slice(0, 61), LONG.slice(0, 60), "", "a"])).toBe(true);
  });

  it("has room for several lines when it is long, or says several, before it is written", () => {
    open({ value: { short: "One", long: LONG, lines: "a\nb" }, documents: [] });
    expect(["short", "long", "lines"].map(name => field(name).tagName)).toEqual(["INPUT", "TEXTAREA", "TEXTAREA"]);

    // A field of one line would take away the ends of the lines that the JSON gave it, even after it was written in.
    writes("short", ["Two"]);
    type(screen.getByRole("textbox", { name: "JSON of this part" }), JSON.stringify({ short: "a\nb", long: LONG, lines: "a\nb" }));
    expect((field("short") as HTMLTextAreaElement).value).toBe("a\nb");
  });
});

describe("a form that shows what a filter found", () => {
  it("keeps what it found while it is written, though it no longer says what was asked for", () => {
    open(LINKS, "Repository");
    expect(fields()).toEqual(["items › 0 › title", "items › 0 › url"]);

    expect(writes("items › 0 › title", ["Repositor", "", "Code"])).toBe(true);
    expect(fields()).toEqual(["items › 0 › title", "items › 0 › url"]);

    // Another filter asks again.
    type(filter(), "Site");
    expect(fields()).toEqual(["items › 1 › title", "items › 1 › url"]);
    type(filter(), "Repository");
    expect(fields()).toEqual([]);
    expect(within(form()).getByText(TEXTS.noField)).toBeTruthy();
  });

  it("asks the files of a part apart from its options, and keeps the place it found from one language to the next", () => {
    open({ value: { id: 1, title: { en: "Useful" } }, documents: [linksIn("en", ["Repository", "Site"]), linksIn("pt", ["Código", "Página"])] }, "Useful");
    const openFile = (language: string): boolean => fireEvent.click(screen.getByRole("tab", { name: fill(TEXTS.contentIn, { language }) }));
    expect(fields()).toEqual(["title › en"]);

    openFile("en");
    expect(fields()).toEqual([]);
    expect(within(form()).getByText(TEXTS.noField)).toBeTruthy();

    type(filter(), "Repository");
    expect(fields()).toEqual(["items › 0 › title", "items › 0 › url"]);
    // The file of another language says the same thing in its own words.
    openFile("pt");
    expect(fields()).toEqual(["items › 0 › title", "items › 0 › url"]);
    expect((field("items › 0 › title") as HTMLInputElement).value).toBe("Código");
  });

  it("shows what is added to what it found: an option of an item, and an item of the list", () => {
    open(LINKS, "Repository", LINK_HINTS);
    writes("items › 0 › title", ["Code"]);

    fireEvent.change(within(form()).getByRole("combobox", { name: "items › 0 › Add option" }), { target: { value: "description" } });
    expect(fields()).toEqual(["items › 0 › title", "items › 0 › url", "items › 0 › description"]);

    fireEvent.click(within(form()).getByRole("button", { name: "Add item: items" }));
    expect(fields()).toEqual(["items › 0 › title", "items › 0 › url", "items › 0 › description", "items › 2 › title", "items › 2 › url"]);
    const json = screen.getByRole("textbox", { name: "JSON of this part" }) as HTMLTextAreaElement;
    const { items } = JSON.parse(json.value) as { items: JsonValue[] };
    expect(items).toHaveLength(3);

    // Once the list is written another way, no item of it was just added, and another filter shows only what it asks for.
    type(json, JSON.stringify({ items: [...items, { title: "Fourth", url: "" }] }));
    type(filter(), "Site");
    expect(fields()).toEqual(["items › 1 › title", "items › 1 › url"]);
  });
});
