// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { PLAIN_HINTS, type FormHints } from "@/page-slices/create-docs/model/form";
import { documentHints, formHints } from "@/page-slices/create-docs/model/hints";
import type { Part, PartRef } from "@/page-slices/create-docs/model/parts";
import { writtenSiteDefaults } from "@/page-slices/create-docs/model/site-sections";
import { PartEditor } from "@/page-slices/create-docs/ui/part-editor";
import { official } from "./create-docs-fixtures";

const TEXTS = getStudioTexts("en");
const AFTER_DRAFT_MS = 1000;
const PAGE: Part = { value: { id: 1, title: { en: "Notes" }, marginTop: "0px", titleCss: "", actions: { iconSize: "20px" } }, documents: [] };

function open(part: Part, hints: FormHints = PLAIN_HINTS) {
  const onDraft = vi.fn<(part: Part) => void>();
  const onSave = vi.fn<(part: Part) => void>();
  render(<PartEditor title="Part" part={part} hints={hints} documentHints={PLAIN_HINTS} language="en" texts={TEXTS} onDraft={onDraft} onSave={onSave} onCancel={() => undefined} />);
  return { onDraft, onSave };
}

const form = (): HTMLElement => screen.getByRole("region", { name: "Form" });
const json = (): HTMLTextAreaElement => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "JSON of this part" });
const field = (name: string): HTMLInputElement => within(form()).getByRole<HTMLInputElement>("textbox", { name });
const saveButton = (): HTMLButtonElement => screen.getByRole<HTMLButtonElement>("button", { name: "Save" });
const type = (element: HTMLElement, value: string): boolean => fireEvent.change(element, { target: { value } });
const wait = (): void => {
  act(() => {
    vi.advanceTimersByTime(AFTER_DRAFT_MS);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("an edit that would break the layout of the page", () => {
  it("is neither drawn nor saved, and its field and limits are said until it is put right", () => {
    const { onDraft, onSave } = open(PAGE);

    type(field("marginTop"), "900px");
    wait();
    expect(onDraft).not.toHaveBeenCalled();
    expect(saveButton().disabled).toBe(true);
    expect(field("marginTop").getAttribute("aria-invalid")).toBe("true");
    expect(field("titleCss").getAttribute("aria-invalid")).not.toBe("true");
    const alert = screen.getByRole("alert").textContent;
    for (const said of ["marginTop", "0px", "120px"]) expect(alert).toContain(said);
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });
    expect(onSave).not.toHaveBeenCalled();

    type(field("marginTop"), "40px");
    wait();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(onDraft).toHaveBeenCalledTimes(1);
    fireEvent.click(saveButton());
    expect(onSave).toHaveBeenCalledWith({ value: { ...(PAGE.value as object), marginTop: "40px" }, documents: [] });
  });

  it("is a style that takes a text out of its place as well, and what is written in the JSON", () => {
    const { onDraft } = open(PAGE);

    type(field("titleCss"), "color: red; position: fixed");
    expect(screen.getByRole("alert").textContent).toContain("position: fixed");
    type(field("titleCss"), "color: red");
    expect(screen.queryByRole("alert")).toBeNull();

    type(json(), JSON.stringify({ ...(PAGE.value as object), actions: { iconSize: "300px" } }));
    wait();
    expect(screen.getByRole("alert").textContent).toContain("actions › iconSize");
    expect(onDraft).not.toHaveBeenCalled();
  });

  it("does not hold back what is edited beside something the documentation came with", () => {
    const { onSave } = open({ value: { ...(PAGE.value as object), marginTop: "900px" }, documents: [] });

    type(field("title › en"), "Diary");
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(saveButton());
    expect(onSave).toHaveBeenCalledTimes(1);

    type(field("marginTop"), "901px");
    expect(saveButton().disabled).toBe(true);
  });

  it("is said with the sheet it is on when another one is in front", () => {
    const theme = (mode: string) => JSON.stringify({ id: mode, mode, typography: { fontSize: { base: "1rem" } } });
    const documents = ["dark", "light"].map(mode => ({ language: "", path: `${mode}.json`, text: theme(mode) }));
    render(<PartEditor title="Part" part={{ documents }} hints={PLAIN_HINTS} documentHints={PLAIN_HINTS} language="en" texts={TEXTS} nameSheet={sheet => `The ${sheet.id.replace(".json", "")} one`}
      onSave={() => undefined} onCancel={() => undefined} />);

    type(field("typography › fontSize › base"), "20rem");
    expect(screen.getByRole("alert").textContent).not.toContain("The dark one");
    fireEvent.click(screen.getByRole("tab", { name: "The light one" }));
    expect(screen.getByRole("alert").textContent).toContain("The dark one › typography › fontSize › base");
    expect(field("typography › fontSize › base").getAttribute("aria-invalid")).not.toBe("true");
  });
});

describe("the sheets of an editor", () => {
  const documentsIn = (languages: readonly string[]): Part => ({ value: { id: 1 }, documents: languages.map(language => ({ language, path: `${language}.md`, text: "" })) });

  it("are a press away while there are few of them, and a list once a documentation has many languages", () => {
    open(documentsIn(["en", "pt", "es"]));
    expect(screen.getAllByRole("tab")).toHaveLength(4);
    cleanup();

    open(documentsIn(["en", "pt", "es", "fr", "de", "it"]));
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.getByRole("combobox", { name: "Editing" })).not.toBeNull();
  });
});

describe("what a form moves a measure between", () => {
  const files = official();
  const sources = (ref: PartRef) => ({ files, ref, themes: [], siteDefaults: writtenSiteDefaults(), language: "en", pageName: String });

  it("is what keeps the layout, in every part that says one", () => {
    expect(formHints(sources({ kind: "container", type: "md", id: 1 })).range(["marginTop"], "0px")).toMatchObject({ min: 0, max: 120 });
    expect(formHints(sources({ kind: "site" })).range(["containerMode", "modern", "menu", "width"], "300px")).toMatchObject({ min: 200, max: 480 });
    expect(documentHints(sources({ kind: "site" })).range(["routeDefaults", "actions", "iconSize"], "20px")).toMatchObject({ min: 12, max: 28 });
    expect(documentHints(sources({ kind: "container", type: "links", id: 1 })).range(["columns"], 2)).toMatchObject({ min: 1, max: 4 });
    const theme = documentHints(sources({ kind: "theme", id: "matrix-dark" }));
    expect(theme.range(["components", "header", "height"], "80px")).toMatchObject({ min: 40, max: 120 });
    // What no layout depends on goes as far as its unit does.
    expect(theme.range(["components", "button", "borderRadius"], "12px")).toMatchObject({ min: 0, max: 80 });
  });
});
