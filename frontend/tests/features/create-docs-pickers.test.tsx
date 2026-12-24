// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { PLAIN_HINTS, choicesOf, type FormHints } from "@/page-slices/create-docs/model/form";
import type { JsonValue } from "@/page-slices/create-docs/model/project";
import { IconPicker } from "@/page-slices/create-docs/ui/icon-picker";
import { JsonForm } from "@/page-slices/create-docs/ui/json-form";

const TEXTS = getStudioTexts("en");
/** How long the first set of icons may take to arrive: a set is thousands of drawings. */
const SET_TIMEOUT = { timeout: 30_000 };

beforeEach(() => {
  // jsdom has no matchMedia; a field with choices asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
  // Nor does it scroll: a list at the center of the page brings its current choice into view.
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A form that keeps what is written in it, as the editor of a part does. */
function Form({ start, hints, onValue }: Readonly<{ start: JsonValue; hints: FormHints; onValue: (value: JsonValue) => void }>) {
  const [value, setValue] = useState(start);
  return (
    <JsonForm value={value} hints={hints} texts={TEXTS} language="en" filter=""
      onChange={(next) => {
        setValue(next);
        onValue(next);
      }} />
  );
}

function open(start: JsonValue, hints: Partial<FormHints>) {
  const onValue = vi.fn<(value: JsonValue) => void>();
  render(<Form start={start} hints={{ ...PLAIN_HINTS, ...hints }} onValue={onValue} />);
  return onValue;
}

const button = (name: string): HTMLButtonElement => screen.getByRole<HTMLButtonElement>("button", { name });
const textbox = (name: string): HTMLInputElement => screen.getByRole<HTMLInputElement>("textbox", { name });

describe("the items of a list that go inside one another", () => {
  const MENU: JsonValue = { menus: [{ id: 1, en: { title: "Start" } }, { id: 2, en: { title: "Guides" } }, { id: 3, en: { title: "Install" } }] };
  const nesting: Partial<FormHints> = { nesting: path => (path.at(-1) === "menus" || path.at(-1) === "submenus" ? "submenus" : null) };

  it("go under the item above them and out of it again, by a button of each", () => {
    const onValue = open(MENU, nesting);

    // The first item has none above it to go under.
    expect(button("Move under the item above: menus › Start").disabled).toBe(true);
    expect(screen.queryByRole("button", { name: /^Move out of the submenu/ })).toBeNull();

    fireEvent.click(button("Move under the item above: menus › Guides"));
    expect(onValue).toHaveBeenLastCalledWith({ menus: [{ id: 1, en: { title: "Start" }, submenus: [{ id: 2, en: { title: "Guides" } }] }, { id: 3, en: { title: "Install" } }] });

    // What an item holds is a list of its own, whose items go one level deeper or back out.
    fireEvent.click(button("Start"));
    fireEvent.click(button("Move out of the submenu: menus › 0 › submenus › Guides"));
    expect(onValue).toHaveBeenLastCalledWith({ menus: [{ id: 1, en: { title: "Start" }, submenus: [] }, { id: 2, en: { title: "Guides" } }, { id: 3, en: { title: "Install" } }] });
  });

  it("have neither button in a list of any other kind", () => {
    open(MENU, {});
    expect(screen.queryByRole("button", { name: /^Move under the item above/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Move out of the submenu/ })).toBeNull();
    expect(button("Move down: menus › Start").disabled).toBe(false);
  });
});

describe("what chooses the value of a field", () => {
  it("lists what the documentation has beside a field that is also written", () => {
    const hints: Partial<FormHints> = { choices: path => (path.at(-1) === "pathClick" ? choicesOf(["page:1", "page:2"]) : null), written: path => path.at(-1) === "pathClick" };
    const onValue = open({ title: "Start", pathClick: "url:https://example.com" }, hints);

    // What is written stays as it is, whatever there is to choose from.
    expect(textbox("pathClick").value).toBe("url:https://example.com");
    expect(screen.queryByRole("button", { name: "Choose from the documentation: title" })).toBeNull();

    fireEvent.click(button("Choose from the documentation: pathClick"));
    const list = screen.getByRole("dialog", { name: "pathClick" });
    fireEvent.change(within(list).getByRole("searchbox", { name: "Filter the fields" }), { target: { value: "2" } });
    expect(within(list).queryByRole("button", { name: "page:1" })).toBeNull();
    fireEvent.click(within(list).getByRole("button", { name: "page:2" }));

    expect(onValue).toHaveBeenLastCalledWith({ title: "Start", pathClick: "page:2" });
    expect(screen.queryByRole("dialog", { name: "pathClick" })).toBeNull();
    fireEvent.change(textbox("pathClick"), { target: { value: "docs/intro.md" } });
    expect(onValue).toHaveBeenLastCalledWith({ title: "Start", pathClick: "docs/intro.md" });
  });

  it("keeps a field that is only chosen as the list it was", () => {
    open({ mode: "dark" }, { choices: () => choicesOf(["dark", "light"]) });
    expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "mode" }).value).toBe("dark");
    expect(screen.queryByRole("button", { name: /^Choose from the documentation/ })).toBeNull();
  });

  it("puts the color field of the browser beside a color that is written", () => {
    const onValue = open({ primary: "#22C55E", shadow: "0 0 4px rgba(0, 0, 0, 0.4)", name: "Ocean" }, {});

    const color = screen.getByLabelText<HTMLInputElement>("Choose a color: primary");
    expect(color.type).toBe("color");
    // The field of the browser writes a color in small letters.
    expect(color.value).toBe("#22c55e");
    // A shadow is drawn with a color, which is chosen in the same way.
    expect(screen.getByLabelText<HTMLInputElement>("Choose a color: shadow").value).toBe("#000000");
    expect(screen.queryByLabelText("Choose a color: name")).toBeNull();

    fireEvent.change(color, { target: { value: "#0ea5e9" } });
    expect(onValue).toHaveBeenLastCalledWith({ primary: "#0ea5e9", shadow: "0 0 4px rgba(0, 0, 0, 0.4)", name: "Ocean" });
    expect(textbox("primary").value).toBe("#0ea5e9");
  });

  it("opens every icon there is for a field that names one, and writes the one chosen", async () => {
    const onValue = open({ icon: "FiHome", label: "Home" }, { icon: path => path.at(-1) === "icon" });

    expect(screen.queryByRole("button", { name: "Choose an icon: label" })).toBeNull();
    fireEvent.click(button("Choose an icon: icon"));
    const picker = await screen.findByRole("dialog", { name: "Choose an icon" }, SET_TIMEOUT);
    // The picker opens on the set of the icon the field names.
    expect(within(picker).getByRole<HTMLSelectElement>("combobox", { name: "Icon family" }).value).toBe("Fi");

    fireEvent.change(within(picker).getByRole("searchbox", { name: "Search the icons" }), { target: { value: "search" } });
    fireEvent.click(await within(picker).findByRole("button", { name: "FiSearch" }, SET_TIMEOUT));

    expect(onValue).toHaveBeenLastCalledWith({ icon: "FiSearch", label: "Home" });
    expect(screen.queryByRole("dialog", { name: "Choose an icon" })).toBeNull();
    expect(textbox("icon").value).toBe("FiSearch");
  });
});

describe("the dialog of the icons", () => {
  function pick(value: string) {
    const onChoose = vi.fn<(tag: string) => void>();
    const onCancel = vi.fn<() => void>();
    render(<IconPicker texts={TEXTS} value={value} onChoose={onChoose} onCancel={onCancel} />);
    const picker = screen.getByRole("dialog", { name: "Choose an icon" });
    return { onChoose, onCancel, picker, cells: (): HTMLElement[] => within(picker).getAllByRole("button", { pressed: false }) };
  }
  const search = (picker: HTMLElement, text: string): boolean => fireEvent.change(within(picker).getByRole("searchbox", { name: "Search the icons" }), { target: { value: text } });

  it("draws a set a part at a time, and the rest when more is asked for", async () => {
    const { picker, cells } = pick("FiHome");

    await within(picker).findByRole("button", { name: "FiActivity" }, SET_TIMEOUT);
    const total = Number(/^(\d+) icons$/.exec(within(picker).getByRole("status").textContent ?? "")?.[1]);
    expect(total).toBeGreaterThan(120);
    expect(cells()).toHaveLength(120);

    fireEvent.click(within(picker).getByRole("button", { name: "Show more" }));
    expect(cells()).toHaveLength(Math.min(total, 240) - 1);
    // The icon the field names is the one marked, once it is among the ones drawn.
    expect(within(picker).getByRole("button", { name: "FiHome", pressed: true })).not.toBeNull();
  });

  it("searches the set that is open by name, and says when it has no such icon", async () => {
    const { picker, onChoose } = pick("FiHome");
    await within(picker).findByRole("button", { name: "FiActivity" }, SET_TIMEOUT);

    search(picker, "  ARROW-nothing ");
    expect(within(picker).getByText("No icon with that name.")).not.toBeNull();
    expect(within(picker).getByRole("status").textContent).toBe("0 icons");
    expect(within(picker).queryByRole("button", { name: "Show more" })).toBeNull();

    search(picker, "arrowup");
    const found = within(picker).getAllByRole("button", { pressed: false }).map(cell => cell.getAttribute("aria-label"));
    expect(found).toContain("FiArrowUp");
    expect(found.every(name => name?.toLowerCase().includes("arrowup"))).toBe(true);
    fireEvent.click(within(picker).getByRole("button", { name: "FiArrowUp" }));
    expect(onChoose).toHaveBeenCalledWith("FiArrowUp");
  });

  it("opens another set when its family is chosen, and the first set for a field that names no icon", async () => {
    const { picker, onCancel } = pick("");
    const family = within(picker).getByRole<HTMLSelectElement>("combobox", { name: "Icon family" });
    // The families are offered by what each is called, in that order.
    const offered = Array.from(family.options).map(option => option.textContent ?? "");
    expect(offered).toEqual([...offered].sort((one, other) => one.localeCompare(other)));
    expect(family.value).toBe(family.options[0].value);

    fireEvent.change(family, { target: { value: "Go" } });
    expect(picker.querySelector("[aria-busy='true']")).not.toBeNull();
    await within(picker).findByRole("button", { name: "GoAlert" }, SET_TIMEOUT);
    await waitFor(() => expect(picker.querySelector("[aria-busy='true']")).toBeNull());
    expect(within(picker).getAllByRole("button", { pressed: false }).every(cell => cell.getAttribute("aria-label")?.startsWith("Go"))).toBe(true);

    fireEvent.click(within(picker).getByRole("button", { name: "Close" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
