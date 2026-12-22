// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeSelector } from "@/features/theme-selector";
import { filterOptions } from "@/shared/lib/filter-options";
import { DropdownSelector } from "@/shared/ui/dropdown-selector";
import { SelectionDialog } from "@/shared/ui/selection-dialog";

const THEMES = [
  { id: "matrix-dark", label: "Matrix Dark" },
  { id: "nord-dark", label: "Nord Dark" },
  { id: "cafe-dark", label: "Café Dark" },
];
const SEARCH = { search: "Search themes", empty: "No theme found" };
const originalScroll = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
let isSmallScreen = false;

beforeEach(() => {
  isSmallScreen = false;
  vi.stubGlobal("matchMedia", (media: string): MediaQueryList => ({
    matches: media === "(hover: hover)" ? !isSmallScreen : isSmallScreen, media, onchange: null,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
    addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: () => true,
  }));
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  if (originalScroll) Object.defineProperty(Element.prototype, "scrollIntoView", originalScroll);
  else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

const labelsOf = (list: HTMLElement): (string | null)[] => within(list).getAllByRole("button").map(button => button.textContent);

describe("the options a search leaves", () => {
  it("are the ones whose name has every word typed, whatever the case and the accents", () => {
    expect(filterOptions(THEMES, "dark").map(option => option.id)).toEqual(["matrix-dark", "nord-dark", "cafe-dark"]);
    expect(filterOptions(THEMES, "  CAFE ").map(option => option.id)).toEqual(["cafe-dark"]);
    expect(filterOptions(THEMES, "dark nor").map(option => option.id)).toEqual(["nord-dark"]);
    expect(filterOptions(THEMES, "solar")).toEqual([]);
  });

  it("are all of them while nothing is typed", () => {
    expect(filterOptions(THEMES, "")).toEqual(THEMES);
    expect(filterOptions(THEMES, "   ")).toEqual(THEMES);
  });
});

describe("the search of a list of choices in a dialog", () => {
  it("filters what is listed as it is typed, and says when nothing is found", () => {
    render(<SelectionDialog title="Theme" options={THEMES} selectedId="nord-dark" onSelect={vi.fn()} onClose={vi.fn()} search={SEARCH} />);
    const dialog = screen.getByRole("dialog", { name: "Theme" });
    const field = within(dialog).getByRole("searchbox", { name: "Search themes" });

    fireEvent.change(field, { target: { value: "matrix" } });
    expect(within(dialog).getAllByRole("button").map(button => button.textContent)).toContain("Matrix Dark");
    expect(within(dialog).queryByRole("button", { name: "Nord Dark" })).toBeNull();

    fireEvent.change(field, { target: { value: "solar" } });
    expect(within(dialog).getByRole("status").textContent).toBe("No theme found");
    expect(within(dialog).queryByRole("button", { name: "Matrix Dark" })).toBeNull();
  });

  it("chooses the first one found when Enter is pressed in the field", () => {
    const onSelect = vi.fn();
    render(<SelectionDialog title="Theme" options={THEMES} selectedId="nord-dark" onSelect={onSelect} onClose={vi.fn()} search={SEARCH} />);
    const field = screen.getByRole("searchbox", { name: "Search themes" });
    fireEvent.change(field, { target: { value: "caf" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("cafe-dark");
  });

  it("is left out for a single choice, and for a list that asks for none", () => {
    const { unmount } = render(<SelectionDialog title="Theme" options={THEMES.slice(0, 1)} selectedId="matrix-dark" onSelect={vi.fn()} onClose={vi.fn()} search={SEARCH} />);
    expect(screen.queryByRole("searchbox")).toBeNull();
    unmount();
    render(<SelectionDialog title="Language" options={THEMES} selectedId="matrix-dark" onSelect={vi.fn()} onClose={vi.fn()} />);
    expect(screen.queryByRole("searchbox")).toBeNull();
  });
});

describe("the search of a dropdown of choices", () => {
  it("stands over the list on a wide screen and filters it", () => {
    const onSelect = vi.fn();
    render(<DropdownSelector label="Theme selector" selectedId="nord-dark" onSelect={onSelect} options={THEMES} search={SEARCH} />);
    fireEvent.click(screen.getByRole("button", { name: "Theme selector" }));
    const list = screen.getByRole("list", { name: "Theme selector" });
    expect(labelsOf(list)).toEqual(["Matrix Dark", "Nord Dark", "Café Dark"]);

    fireEvent.change(screen.getByRole("searchbox", { name: "Search themes" }), { target: { value: "café" } });
    expect(labelsOf(list)).toEqual(["Café Dark"]);
    fireEvent.click(within(list).getByRole("button", { name: "Café Dark" }));
    expect(onSelect).toHaveBeenCalledWith("cafe-dark");
  });

  it("starts empty every time the list is opened", () => {
    render(<DropdownSelector label="Theme selector" selectedId="nord-dark" onSelect={vi.fn()} options={THEMES} search={SEARCH} />);
    const trigger = screen.getByRole("button", { name: "Theme selector" });
    fireEvent.click(trigger);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "matrix" } });
    fireEvent.keyDown(trigger, { key: "Escape" });
    fireEvent.click(trigger);
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("");
    expect(labelsOf(screen.getByRole("list", { name: "Theme selector" }))).toHaveLength(3);
  });

  it("is in the dialog a small screen opens", () => {
    isSmallScreen = true;
    render(<DropdownSelector label="Theme selector" dialogTitle="Theme" selectedId="nord-dark" onSelect={vi.fn()} options={THEMES} search={SEARCH} />);
    fireEvent.click(screen.getByRole("button", { name: "Theme selector" }));
    expect(within(screen.getByRole("dialog", { name: "Theme" })).getByRole("searchbox", { name: "Search themes" })).not.toBeNull();
  });
});

describe("the theme selector", () => {
  const layouts = THEMES.map(theme => ({ id: theme.id, name: theme.label }));

  it("lets the reader search the themes when it is given the words of the search", () => {
    render(<ThemeSelector layouts={layouts} value="nord-dark" onChange={vi.fn()} search={SEARCH} />);
    fireEvent.click(screen.getByRole("button", { name: "Theme selector" }));
    fireEvent.change(screen.getByRole("searchbox", { name: "Search themes" }), { target: { value: "nord" } });
    expect(labelsOf(screen.getByRole("list", { name: "Theme selector" }))).toEqual(["Nord Dark"]);
  });

  it("has no search with a single theme", () => {
    render(<ThemeSelector layouts={layouts.slice(0, 1)} value="matrix-dark" onChange={vi.fn()} search={SEARCH} />);
    fireEvent.click(screen.getByRole("button", { name: "Theme selector" }));
    expect(screen.queryByRole("searchbox")).toBeNull();
  });
});
