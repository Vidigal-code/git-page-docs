// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import { addContainer, type AddableType } from "@/page-slices/create-docs/model/containers";
import { StudioError, format, root, type Project } from "@/page-slices/create-docs/model/project";
import { AddDialog } from "@/page-slices/create-docs/ui/add-dialog";
import { PathDialog } from "@/page-slices/create-docs/ui/path-dialog";
import { SearchPanel } from "@/page-slices/create-docs/ui/search-panel";

const TEXTS = getStudioTexts("en");
const VERSION_FILE = "gitpagedocs/docs/versions/1.0/config.json";
const PICTURE = "gitpagedocs/docs/versions/1.0/en/md/photo.png";
const PAGE = "gitpagedocs/docs/versions/1.0/en/md/guide.md";
const TEMPLATE = "gitpagelayouts/templates/ocean-light.json";

function documentation(): Project {
  const base: Project = {
    [root]: format({ site: { name: "Docs", languages: { en: true } }, versionControl: { versions: [{ id: "1.0", path: VERSION_FILE }] } }),
    [VERSION_FILE]: format({}),
    [PICTURE]: new Uint8Array([1, 2, 3]),
    [TEMPLATE]: format({ id: "ocean-light", mode: "light" }),
  };
  return addContainer(base, { type: "md", title: "Guide", languages: ["en"] }).files;
}

beforeEach(() => {
  // jsdom has no matchMedia; a field with choices asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("what is done to a file of the documentation", () => {
  it("is offered for every file the search lists, the ones of bytes included", () => {
    const onFile = vi.fn();
    render(<SearchPanel files={documentation()} language="en" texts={TEXTS} onEdit={vi.fn()} onOpen={vi.fn()} onFile={onFile} onClose={vi.fn()} />);
    const files = screen.getByRole("region", { name: "Files" });

    fireEvent.click(within(files).getByRole("button", { name: "File actions: photo.png" }));
    expect(onFile).toHaveBeenLastCalledWith(PICTURE);
    fireEvent.click(within(files).getByRole("button", { name: "File actions: guide.md" }));
    expect(onFile).toHaveBeenLastCalledWith(PAGE);
    // The file of a theme is edited as the theme it is, and is still a file.
    fireEvent.click(within(files).getByRole("button", { name: "File actions: ocean-light.json" }));
    expect(onFile).toHaveBeenLastCalledWith(TEMPLATE);
    // Only a file is a file: a container is edited and removed where it is drawn.
    expect(within(screen.getByRole("region", { name: "Containers" })).queryByRole("button", { name: /File actions/ })).toBeNull();
  });

  it("is given another path in a dialog that says why it could not be", () => {
    const onRename = vi.fn((to: string) => {
      if (to === PAGE) throw new StudioError("pageExists", to);
    });
    const onCancel = vi.fn();
    render(<PathDialog texts={TEXTS} path={PICTURE} onRename={onRename} onCancel={onCancel} />);
    const dialog = screen.getByRole("dialog", { name: "Rename" });
    const path = within(dialog).getByRole<HTMLInputElement>("textbox", { name: "Path" });
    expect(path.value).toBe(PICTURE);

    fireEvent.change(path, { target: { value: PAGE } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Rename" }));
    expect(within(dialog).getByRole("alert").textContent).toBe(`There is already a file with that name: ${PAGE}`);

    fireEvent.change(path, { target: { value: `  ${PICTURE.replace("photo", "cover")} ` } });
    expect(within(dialog).queryByRole("alert")).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "Rename" }));
    expect(onRename).toHaveBeenLastCalledWith(PICTURE.replace("photo", "cover"));

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("what is added to a documentation", () => {
  it("is a container, a page made of containers or a version, which is asked for its name", () => {
    const onCreate = vi.fn<(type: AddableType, title: string) => void>();
    render(<AddDialog texts={TEXTS} language="en" onCreate={onCreate} onCancel={vi.fn()} />);
    const dialog = screen.getByRole("dialog", { name: "Add to the documentation" });
    const types = within(dialog).getByRole<HTMLSelectElement>("combobox", { name: "Type" });
    expect(Array.from(types.options).map(option => option.textContent)).toEqual(expect.arrayContaining(["Text (Markdown)", "Page made of containers", "Version"]));

    fireEvent.change(within(dialog).getByRole("textbox", { name: "Title" }), { target: { value: " Guide " } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Create" }));
    expect(onCreate).toHaveBeenLastCalledWith("md", "Guide");

    fireEvent.change(types, { target: { value: "version" } });
    fireEvent.change(within(dialog).getByRole("textbox", { name: "Name of the version" }), { target: { value: "2.0" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Create" }));
    expect(onCreate).toHaveBeenLastCalledWith("version", "2.0");
  });
});
