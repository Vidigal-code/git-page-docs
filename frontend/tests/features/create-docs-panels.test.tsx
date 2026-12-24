// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { addContainer } from "@/page-slices/create-docs/model/containers";
import { blankProject, format, root, type Project } from "@/page-slices/create-docs/model/project";
import type { SearchEntry } from "@/page-slices/create-docs/model/search";
import { Dock, type DockAction, type StudioMode, type StudioView } from "@/page-slices/create-docs/ui/dock";
import { SearchPanel } from "@/page-slices/create-docs/ui/search-panel";

const TEXTS = getStudioTexts("en");
const LANGUAGES = ["en", "pt"];

afterEach(cleanup);

function documentation(): Project {
  const version = "gitpagedocs/docs/versions/1.0.0/config.json";
  const official: Project = {
    [root]: format({ site: { name: "Official", languages: { en: true, pt: true } }, versionControl: { versions: [{ id: "1.0.0", path: version }] } }),
    [version]: "{}",
    "gitpagedocs/icon.png": new Uint8Array([1]),
  };
  const text = addContainer(blankProject(official, "Mine"), { type: "md", title: "Quick start", languages: LANGUAGES });
  return addContainer(text.files, { type: "video", title: "Tour", languages: LANGUAGES }).files;
}

describe("the bar of the studio", () => {
  function open(view: StudioView = "documentation", disabled: readonly DockAction[] = ["undo", "redo"], mode: StudioMode | null = "clickEdit") {
    const onView = vi.fn<(view: StudioView) => void>();
    const onAction = vi.fn<(action: DockAction) => void>();
    const onMore = vi.fn<() => void>();
    render(<Dock view={view} texts={TEXTS} mode={mode} disabled={new Set(disabled)} onView={onView} onAction={onAction} onMore={onMore} />);
    return { onView, onAction, onMore, bar: screen.getByRole("navigation", { name: "Documentation studio" }) };
  }
  const tab = (name: string): HTMLElement => screen.getByRole("tab", { name });
  const button = (name: string): HTMLButtonElement => screen.getByRole<HTMLButtonElement>("button", { name });

  it("has the two views as tabs, with the one shown marked, and goes from one to the other by the arrows", () => {
    const { onView } = open("documentation");

    expect(within(screen.getByRole("tablist", { name: "Views of the studio" })).getAllByRole("tab").map(each => each.textContent)).toEqual(["Documentation", "Search"]);
    expect(tab("Documentation").getAttribute("aria-selected")).toBe("true");
    expect(tab("Search").getAttribute("aria-selected")).toBe("false");
    expect([tab("Documentation").tabIndex, tab("Search").tabIndex]).toEqual([0, -1]);

    fireEvent.click(tab("Search"));
    expect(onView).toHaveBeenLastCalledWith("search");
    fireEvent.keyDown(tab("Documentation"), { key: "ArrowRight" });
    expect(onView).toHaveBeenLastCalledWith("search");
    expect(document.activeElement).toBe(tab("Search"));
    fireEvent.keyDown(tab("Documentation"), { key: "ArrowLeft" });
    expect(onView).toHaveBeenLastCalledWith("search");
    fireEvent.keyDown(tab("Documentation"), { key: "Enter" });
    expect(onView).toHaveBeenCalledTimes(3);
  });

  it("says what a press on the documentation does, on the buttons that choose it", () => {
    const { onAction } = open("documentation", [], "clickEdit");
    const pressed = (): (string | null)[] => ["Edit by click", "Content"].map(name => button(name).getAttribute("aria-pressed"));

    expect(pressed()).toEqual(["true", "false"]);
    // An action that turns nothing on and off says nothing of being pressed.
    expect(button("Add").hasAttribute("aria-pressed")).toBe(false);
    fireEvent.click(button("Edit by click"));
    expect(onAction).toHaveBeenLastCalledWith("clickEdit");
    cleanup();

    open("documentation", [], "content");
    expect(pressed()).toEqual(["false", "true"]);
    cleanup();

    open("documentation", [], null);
    expect(pressed()).toEqual(["false", "false"]);
  });

  it("has the way to edit that is used most before every other action", () => {
    const { bar } = open();
    const names = within(bar).getAllByRole("button").map(each => each.textContent);
    expect(names.slice(0, 5)).toEqual(["Edit by click", "Content", "Undo", "Redo", "Add"]);
  });

  it("asks for each action by its button, says the keys of the ones that have them, and offers only what can be done now", () => {
    const { onAction, onMore } = open("search", ["redo", "content"]);

    expect(tab("Search").getAttribute("aria-selected")).toBe("true");
    expect(button("Undo").disabled).toBe(false);
    expect(button("Redo").disabled).toBe(true);
    expect(button("Content").disabled).toBe(true);
    expect(button("Undo").title).toBe("Undo (Ctrl+Z)");
    expect(button("Export").getAttribute("aria-keyshortcuts")).toBe("Control+E Meta+E");
    expect(button("Add").title).toBe("Add");

    const actions = [
      ["Undo", "undo"], ["Add", "add"], ["Header", "header"], ["Footer", "footer"], ["Navigation", "navigation"], ["Menu", "menu"], ["Appearance", "appearance"],
      ["Themes", "themes"], ["Settings", "settings"], ["Import", "import"], ["Export", "export"], ["Reset", "reset"], ["Clear all", "clear"],
    ];
    for (const [name, action] of actions) {
      fireEvent.click(button(name));
      expect(onAction).toHaveBeenLastCalledWith(action);
    }
    fireEvent.click(button("More"));
    expect(onMore).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledTimes(actions.length);
  });

  it("edits what the page being read shows by a button of its own", () => {
    const { onAction } = open("documentation", []);

    fireEvent.click(button("Content"));
    expect(onAction).toHaveBeenLastCalledWith("content");
    // The actions a small screen lists in a dialog are marked, and the ones it keeps are not.
    expect(["Edit by click", "Undo", "Redo", "Add"].map(name => button(name).dataset.secondary)).toEqual([undefined, undefined, undefined, undefined]);
    expect(["Content", "Header"].map(name => button(name).dataset.secondary)).toEqual(["true", "true"]);
  });
});

describe("the search of the studio", () => {
  function open(files: Project = documentation()) {
    const onEdit = vi.fn<(entry: SearchEntry) => void>();
    const onOpen = vi.fn<(pageId: number) => void>();
    const onClose = vi.fn<() => void>();
    render(<SearchPanel files={files} language="en" texts={TEXTS} onEdit={onEdit} onOpen={onOpen} onFile={vi.fn()} onClose={onClose} />);
    const panel = screen.getByRole("tabpanel", { name: "Search" });
    const ask = (query: string): boolean => fireEvent.change(within(panel).getByRole("searchbox", { name: "Search" }), { target: { value: query } });
    return { onEdit, onOpen, onClose, panel, ask };
  }
  const group = (name: string): HTMLElement => screen.getByRole("region", { name });

  it("lists everything the documentation has under its groups before anything is asked", () => {
    const { panel } = open();
    expect(within(panel).getAllByRole("heading", { level: 2 }).map(heading => heading.textContent)).toEqual(["Containers", "Menu", "Settings of the site", "Files"]);
    expect(within(group("Containers")).getAllByRole("listitem")).toHaveLength(2);
    expect(within(panel).getByRole("status").textContent).toMatch(/^\d+ found$/);
    expect(document.activeElement).toBe(within(panel).getByRole("searchbox", { name: "Search" }));
  });

  it("finds a container by what it says, opens the page that shows it and edits it", () => {
    const { ask, onOpen, onEdit } = open();
    ask("tour");

    const containers = within(group("Containers"));
    expect(containers.getAllByRole("listitem")).toHaveLength(1);
    fireEvent.click(containers.getByRole("button", { name: "Open: Tour" }));
    expect(onOpen).toHaveBeenCalledWith(2);
    fireEvent.click(containers.getByRole("button", { name: "Edit: Tour" }));
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ ref: { kind: "container", type: "video", id: 2 } }));

    fireEvent.click(within(group("Menu")).getByRole("button", { name: "Edit: Tour" }));
    expect(onEdit).toHaveBeenLastCalledWith(expect.objectContaining({ ref: { kind: "menu" }, field: "Tour" }));
    expect(within(group("Menu")).queryByRole("button", { name: /^Open: / })).toBeNull();
  });

  it("lists a file of bytes by its path, with nothing to edit it with", () => {
    const { ask } = open();
    ask("icon.png");
    const files = within(group("Files"));
    expect(files.getByText("gitpagedocs/icon.png")).not.toBeNull();
    expect(files.queryByRole("button", { name: /^Edit/ })).toBeNull();
    expect(files.getAllByRole("button").map(button => button.getAttribute("aria-label"))).toEqual(["File actions: icon.png"]);

    ask("quick-start.md en/");
    expect(within(group("Files")).getByRole("button", { name: "Edit: quick-start.md" })).not.toBeNull();
  });

  it("says when nothing is found, and goes back to the documentation with Escape", () => {
    const { ask, panel, onClose } = open();
    ask("nothing of the kind");
    expect(within(panel).getByRole("status").textContent).toBe("Nothing found.");
    expect(within(panel).queryByRole("listitem")).toBeNull();

    fireEvent.keyDown(within(panel).getByRole("searchbox", { name: "Search" }), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("keeps the page under it from scrolling while it is open", () => {
    document.body.style.overflow = "auto";
    const { panel } = open();
    expect(panel).not.toBeNull();
    expect(document.body.style.overflow).toBe("hidden");
    cleanup();
    expect(document.body.style.overflow).toBe("auto");
    document.body.style.overflow = "";
  });
});
