// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { PLAIN_HINTS } from "@/page-slices/create-docs/model/form";
import type { Part } from "@/page-slices/create-docs/model/parts";
import type { JsonObject, JsonValue } from "@/page-slices/create-docs/model/project";
import { themeHints } from "@/page-slices/create-docs/model/theme-hints";
import type { NewTheme } from "@/page-slices/create-docs/model/themes";
import { JsonForm } from "@/page-slices/create-docs/ui/json-form";
import { NewThemeDialog } from "@/page-slices/create-docs/ui/new-theme-dialog";
import { PartEditor, type PartEditorProps } from "@/page-slices/create-docs/ui/part-editor";
import { ThemeForm } from "@/page-slices/create-docs/ui/theme-form";

const TEXTS = getStudioTexts("en");
const nord = (): JsonObject => JSON.parse(readFileSync("gitpagelayouts/templates/nord-dark.json", "utf8")) as JsonObject;
let isSmallScreen = false;

beforeEach(() => {
  isSmallScreen = false;
  // jsdom has no matchMedia; what has a list for small screens asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: isSmallScreen, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function Editor({ start, filter, onValue }: Readonly<{ start: JsonValue; filter: string; onValue: (value: JsonValue) => void }>) {
  const [value, setValue] = useState(start);
  return (
    <ThemeForm value={value} hints={themeHints()} texts={TEXTS} language="en" filter={filter}
      onChange={(next) => {
        setValue(next);
        onValue(next);
      }} />
  );
}

function open(start: JsonValue = nord(), filter = "") {
  const onValue = vi.fn<(value: JsonValue) => void>();
  render(<Editor start={start} filter={filter} onValue={onValue} />);
  return { onValue, last: () => onValue.mock.lastCall![0] as Record<string, Record<string, Record<string, unknown>>> };
}

const tab = (name: string): HTMLElement => screen.getByRole("tab", { name });
const press = (name: string): boolean => fireEvent.click(screen.getByRole("button", { name }));
const change = (element: HTMLElement, value: string): boolean => fireEvent.change(element, { target: { value } });

describe("the form of a theme", () => {
  it("is in parts, each a press away, that open at the colors with every one of them in sight", () => {
    open();
    expect(screen.getAllByRole("tab").map(item => item.textContent)).toEqual(["Colors", "Texts", "Components", "Motion", "About"]);
    expect(tab("Colors").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "colors › primary" }).value).toBe("#88C0D0");
    expect(screen.queryByRole("textbox", { name: "typography › fontFamily" })).toBeNull();

    fireEvent.click(tab("Texts"));
    expect(screen.getByRole("textbox", { name: "typography › fontFamily" })).not.toBeNull();
    expect(screen.queryByRole("textbox", { name: "colors › primary" })).toBeNull();
    fireEvent.click(tab("About"));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "id" }).disabled).toBe(true);
  });

  it("lists its parts at the center of a small screen", () => {
    isSmallScreen = true;
    open();
    expect(screen.queryByRole("tab")).toBeNull();
    change(screen.getByRole("combobox", { name: "Parts of the theme" }), "motion");
    expect(screen.getByRole("button", { name: "Add to the background: Stars" })).not.toBeNull();
  });

  it("looks through the whole theme when its fields are filtered", () => {
    open(nord(), "focusGlow");
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.getByRole("textbox", { name: "components › select › focusGlow" })).not.toBeNull();
  });

  it("has what is drawn with a color go with it, and leaves what the JSON was written with by hand", () => {
    const { last } = open();
    change(screen.getByRole("textbox", { name: "colors › primary" }), "#102030");
    expect(last().components.checkbox.accentColor).toBe("#102030");
    expect(last().components.button.hoverGlow).toBe("0 0 0 3px rgba(16, 32, 48, 0.18)");
  });

  it("chooses the color of a border or of a glow as it chooses any other", () => {
    const { last } = open();
    fireEvent.click(tab("Components"));
    const picker = screen.getByLabelText<HTMLInputElement>("Choose a color: components › button › hoverGlow");
    expect(picker.value).toBe("#88c0d0");
    change(picker, "#ff0000");
    expect(last().components.button.hoverGlow).toBe("0 0 0 3px rgba(255, 0, 0, 0.18)");
  });

  it("moves a measure or a number with a slider, which keeps its unit and its limits while it is moved", () => {
    const { last } = open();
    fireEvent.click(tab("Components"));
    const slider = screen.getByRole<HTMLInputElement>("slider", { name: "Adjust: components › card › padding" });
    expect(slider.value).toBe("24");
    change(slider, "40");
    expect(last().components.card.padding).toBe("40px");
    const pill = screen.getByRole<HTMLInputElement>("slider", { name: "Adjust: components › button › borderRadius" });
    const { max } = pill;
    change(screen.getByRole("textbox", { name: "components › button › borderRadius" }), "999px");
    expect(pill.max).toBe("999");
    change(pill, "12");
    expect(pill.max).toBe(max);
    // A list of measures is written, for each side is one.
    expect(screen.queryByRole("slider", { name: "Adjust: components › button › padding" })).toBeNull();
  });

  it("adds a movement to the background in one press, and shows it below to be changed", () => {
    const { last } = open();
    fireEvent.click(tab("Motion"));
    press("Add to the background: Waves");
    expect(last().backgroundEffects).toMatchObject({ enabled: true, layers: [{ id: "waves-1", kind: "waves" }] });
    press("Add to the background: Frame by frame");
    expect((last().backgroundEffects.layers as unknown as JsonObject[])[1].frames).toHaveLength(3);
    expect(screen.getByRole("button", { name: "waves-1" })).not.toBeNull();
    for (let added = 2; added < 8; added++) press("Add to the background: Stars");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Add to the background: Stars" }).disabled).toBe(true);
  });

  it("chooses how the containers enter in one press, and says which one it is", () => {
    const { last } = open();
    fireEvent.click(tab("Motion"));
    const entrances = within(screen.getByRole("group", { name: "How the containers enter" }));
    const pressed = (): string[] => entrances.getAllByRole("button", { pressed: true }).map(item => item.textContent ?? "");
    expect(pressed()).toEqual(["Still"]);
    fireEvent.click(entrances.getByRole("button", { name: "Slide" }));
    expect(last().animations.containers).toMatchObject({ enabled: true, effect: "slide" });
    expect(pressed()).toEqual(["Slide"]);
    fireEvent.click(entrances.getByRole("button", { name: "Still" }));
    expect(pressed()).toEqual(["Still"]);
  });
});

describe("the form of any value", () => {
  it("shows some of its keys when it is told which, and every one it has when it is filtered", () => {
    const value: JsonValue = { name: "x", group: { inside: "y" }, other: "z" };
    const { rerender } = render(<JsonForm value={value} hints={PLAIN_HINTS} texts={TEXTS} language="en" filter="" keys={["name", "other"]} onChange={() => undefined} />);
    expect(screen.getAllByRole("textbox").map(field => field.getAttribute("aria-label"))).toEqual(["name", "other"]);
    // One group alone needs no heading over it.
    rerender(<JsonForm value={value} hints={PLAIN_HINTS} texts={TEXTS} language="en" filter="" keys={["group"]} onChange={() => undefined} />);
    expect(screen.getAllByRole("textbox").map(field => field.getAttribute("aria-label"))).toEqual(["group › inside"]);
    expect(screen.queryByRole("button", { name: "group" })).toBeNull();
    rerender(<JsonForm value={value} hints={PLAIN_HINTS} texts={TEXTS} language="en" filter="other" keys={["group"]} onChange={() => undefined} />);
    expect(screen.getAllByRole("textbox").map(field => field.getAttribute("aria-label"))).toEqual(["other"]);
  });
});

describe("the page while something is changed without a pause", () => {
  const SITE: Part = { value: { name: "Docs" }, documents: [] };
  const DARK = "gitpagelayouts/templates/x-dark.json";
  const LIGHT = "gitpagelayouts/templates/x-light.json";
  const PAIR: Part = { documents: [{ language: "", path: DARK, text: '{ "mode": "dark" }' }, { language: "", path: LIGHT, text: '{ "mode": "light" }' }] };

  function edit(part: Part, options: Partial<PartEditorProps> = {}) {
    const onDraft = vi.fn<(part: Part) => void>();
    render(<PartEditor title="Part" part={part} hints={PLAIN_HINTS} documentHints={PLAIN_HINTS} language="en" texts={TEXTS} onDraft={onDraft} onSave={vi.fn()} onCancel={() => undefined} {...options} />);
    return onDraft;
  }

  it("is drawn while the change goes on, and with the last one at the end", () => {
    vi.useFakeTimers();
    const onDraft = edit(SITE);
    const field = screen.getByRole("textbox", { name: "name" });
    for (let moment = 1; moment <= 40; moment++) {
      change(field, `Docs ${moment}`);
      act(() => {
        vi.advanceTimersByTime(25);
      });
    }
    expect(onDraft.mock.calls.length).toBeGreaterThan(3);
    expect(onDraft.mock.calls.length).toBeLessThan(20);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onDraft).toHaveBeenLastCalledWith({ value: { name: "Docs 40" }, documents: [] });
  });

  it("is told which of the files of the part is in front, each under the name it is given", () => {
    const onSheet = vi.fn<(id: string) => void>();
    edit(PAIR, { onSheet, nameSheet: sheet => (sheet.id === DARK ? "Dark" : "Light") });
    expect(onSheet).toHaveBeenLastCalledWith(DARK);
    fireEvent.click(tab("Light"));
    expect(onSheet).toHaveBeenLastCalledWith(LIGHT);
  });

  it("is edited by the form it is given in place of the plain one", () => {
    edit(SITE, { renderForm: form => <button type="button" onClick={() => form.onChange({ name: `${form.filter}!` })}>Own form</button> });
    expect(screen.queryByRole("textbox", { name: "name" })).toBeNull();
    press("Own form");
    expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "JSON of this part" }).value).toContain('"name": "!"');
  });
});

describe("a new theme", () => {
  it("is what the site starts with, unless it is said not to be", () => {
    const onCreate = vi.fn<(theme: NewTheme) => void>();
    render(<NewThemeDialog texts={TEXTS} themes={[{ id: "nord-dark", name: "Nord Dark", mode: "dark", isOffered: true, isOwn: false }]} startsFrom="nord-dark" onCreate={onCreate} onCancel={() => undefined} />);
    change(screen.getByRole("textbox", { name: "Name of the theme" }), "Ocean");
    const starts = screen.getByRole<HTMLInputElement>("checkbox", { name: "Start the site with this theme" });
    expect(starts.checked).toBe(true);
    fireEvent.submit(starts.closest("form")!);
    expect(onCreate).toHaveBeenLastCalledWith({ name: "Ocean", mode: "pair", baseId: "nord-dark", startsSite: true });
    fireEvent.click(starts);
    fireEvent.submit(starts.closest("form")!);
    expect(onCreate).toHaveBeenLastCalledWith({ name: "Ocean", mode: "pair", baseId: "nord-dark", startsSite: false });
  });
});
