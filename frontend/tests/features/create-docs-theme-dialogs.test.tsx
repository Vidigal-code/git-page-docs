// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { getStudioTexts } from "@/page-slices/create-docs/content";
import type { FolderNames } from "@/page-slices/create-docs/model/folders";
import { StudioError } from "@/page-slices/create-docs/model/project";
import type { NewTheme, ThemeSummary } from "@/page-slices/create-docs/model/themes";
import { FoldersDialog } from "@/page-slices/create-docs/ui/folders-dialog";
import { NameDialog } from "@/page-slices/create-docs/ui/name-dialog";
import { NewThemeDialog } from "@/page-slices/create-docs/ui/new-theme-dialog";
import { ThemesDialog } from "@/page-slices/create-docs/ui/themes-dialog";

const TEXTS = getStudioTexts("en");
/** What the file of a template says, as much of it as the dialog hands over. */
const TEMPLATE = JSON.stringify({ id: "brand-dark", colors: {}, components: {} });

const theme = (id: string, name: string, mode: ThemeSummary["mode"], given: Partial<ThemeSummary> = {}): ThemeSummary => ({ id, name, mode, isOffered: true, isOwn: false, ...given });
/** A theme of the project, then three official ones, of which the site offers two. */
const THEMES: readonly ThemeSummary[] = [
  theme("ocean-dark", "Ocean Dark", "dark", { isOwn: true }),
  theme("matrix-dark", "Matrix Dark", "dark"),
  theme("matrix-light", "Matrix Light", "light"),
  theme("nord-dark", "Nord Dark", "dark", { isOffered: false }),
];

/** The same project once a template was brought in: one more theme of its own, and a list that offers one official theme. */
const WITH_TEMPLATE: readonly ThemeSummary[] = [
  theme("brand-dark", "Brand Dark", "dark", { isOwn: true }),
  theme("ocean-dark", "Ocean Dark", "dark", { isOwn: true }),
  theme("matrix-dark", "Matrix Dark", "dark"),
  theme("matrix-light", "Matrix Light", "light", { isOffered: false }),
  theme("nord-dark", "Nord Dark", "dark", { isOffered: false }),
];

beforeEach(() => {
  // jsdom has no matchMedia; a field with choices asks it for the size of the screen.
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the themes of the site, in the studio", () => {
  function open(onSave = vi.fn<(ids: string[]) => void>(), onImport: (text: string) => void = vi.fn<(text: string) => void>()) {
    const handlers = { onSave, onNew: vi.fn(), onImport, onFolders: vi.fn(), onEdit: vi.fn<(id: string) => void>(), onRemove: vi.fn<(id: string) => void>(), onCancel: vi.fn() };
    render(<ThemesDialog texts={TEXTS} themes={THEMES} {...handlers} />);
    const dialog = screen.getByRole("dialog", { name: "Themes of the site" });
    const templateField = within(dialog).getByLabelText<HTMLInputElement>("Import a template (JSON)", { selector: "input" });
    return {
      ...handlers,
      dialog,
      templateField,
      chooseTemplate: (file: File): boolean => fireEvent.change(templateField, { target: { files: [file] } }),
      box: (name: string): HTMLInputElement => within(dialog).getByRole<HTMLInputElement>("checkbox", { name }),
      press: (name: string): boolean => fireEvent.click(within(dialog).getByRole("button", { name })),
      rows: (): string[] => within(dialog).getAllByRole("listitem").map(row => row.textContent ?? ""),
      count: (): string => within(dialog).getByRole("status").textContent ?? "",
    };
  }

  it("lists the themes of the project, which are always offered, and ticks the official ones the site offers", () => {
    const { dialog, box, rows, count } = open();

    expect(rows()).toEqual(["Ocean DarkyoursDark", "Matrix DarkDark", "Matrix LightLight", "Nord DarkDark"]);
    expect(within(dialog).queryByRole("checkbox", { name: "Ocean Dark" })).toBeNull();
    expect([box("Matrix Dark").checked, box("Matrix Light").checked, box("Nord Dark").checked]).toEqual([true, true, false]);
    expect(count()).toBe("3 of 4 offered");
  });

  it("saves the official themes that are ticked, in the order they are listed", () => {
    const { box, press, count, onSave } = open();

    fireEvent.click(box("Nord Dark"));
    fireEvent.click(box("Matrix Dark"));
    expect(count()).toBe("3 of 4 offered");
    press("Save");
    expect(onSave).toHaveBeenLastCalledWith(["matrix-light", "nord-dark"]);

    press("Offer every official theme");
    expect(count()).toBe("4 of 4 offered");
    press("Save");
    expect(onSave).toHaveBeenLastCalledWith(["matrix-dark", "matrix-light", "nord-dark"]);
  });

  it("says why the themes could not be offered, until another one is ticked", () => {
    const { dialog, box, press } = open(vi.fn(() => {
      throw new StudioError("lastTheme");
    }));

    fireEvent.click(box("Matrix Dark"));
    fireEvent.click(box("Matrix Light"));
    press("Save");
    expect(within(dialog).getByRole("alert").textContent).toBe(TEXTS.problems.lastTheme);
    fireEvent.click(box("Nord Dark"));
    expect(within(dialog).queryByRole("alert")).toBeNull();
  });

  it("searches the themes by name and by id, and says when there is none", () => {
    const { dialog, rows } = open();
    const search = within(dialog).getByRole("searchbox", { name: "Search the themes" });

    fireEvent.change(search, { target: { value: "  MATRIX " } });
    expect(rows()).toEqual(["Matrix DarkDark", "Matrix LightLight"]);
    fireEvent.change(search, { target: { value: "ocean-dark" } });
    expect(rows()).toEqual(["Ocean DarkyoursDark"]);
    fireEvent.change(search, { target: { value: "solar" } });
    expect(within(dialog).queryAllByRole("listitem")).toEqual([]);
    expect(within(dialog).getByText("No theme with that name.")).not.toBeNull();
  });

  it("edits and removes a theme of the project, and none of the official ones", () => {
    const { dialog, press, onEdit, onRemove } = open();

    press("Edit: Ocean Dark");
    expect(onEdit).toHaveBeenLastCalledWith("ocean-dark");
    press("Remove: Ocean Dark");
    expect(onRemove).toHaveBeenLastCalledWith("ocean-dark");
    expect(within(dialog).queryByRole("button", { name: "Edit: Matrix Dark" })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: "Remove: Matrix Dark" })).toBeNull();
  });

  it("makes a theme, names the folders and closes, each by a button", () => {
    const { press, onNew, onFolders, onCancel } = open();

    press("New theme");
    press("Folders");
    expect([onNew.mock.calls.length, onFolders.mock.calls.length]).toEqual([1, 1]);
    press("Cancel");
    press("Close");
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it("asks for a file of JSON with its button, and hands over what the file says", async () => {
    const onImport = vi.fn<(text: string) => void>();
    const { dialog, press, templateField, chooseTemplate } = open(undefined, onImport);
    const asked = vi.spyOn(templateField, "click");

    expect(templateField.type).toBe("file");
    expect(templateField.accept).toBe(".json,application/json");
    press("Import a template (JSON)");
    expect(asked).toHaveBeenCalledTimes(1);

    chooseTemplate(new File([TEMPLATE], "brand-dark.json", { type: "application/json" }));
    await vi.waitFor(() => expect(onImport).toHaveBeenCalledWith(TEMPLATE));
    expect(within(dialog).queryByRole("alert")).toBeNull();
  });

  it("says in the dialog itself why a template was not brought in, until something else is chosen", async () => {
    const { dialog, box, chooseTemplate } = open(undefined, () => {
      throw new StudioError("themeExists", "matrix-dark");
    });

    chooseTemplate(new File([TEMPLATE], "matrix-dark.json"));
    expect((await within(dialog).findByRole("alert")).textContent).toBe("There is already a theme with that name: matrix-dark");
    fireEvent.click(box("Matrix Dark"));
    expect(within(dialog).queryByRole("alert")).toBeNull();
  });

  it("says that the file of a template could not be read, and brings nothing in", async () => {
    const onImport = vi.fn<(text: string) => void>();
    const { dialog, chooseTemplate } = open(undefined, onImport);
    const unread = new File([TEMPLATE], "brand-dark.json");
    vi.spyOn(unread, "text").mockRejectedValue(new DOMException("The file could not be read.", "NotReadableError"));

    chooseTemplate(unread);
    expect((await within(dialog).findByRole("alert")).textContent).toContain("The file could not be read.");
    expect(onImport).not.toHaveBeenCalled();
  });

  it("brings nothing in when no file is chosen", () => {
    const onImport = vi.fn<(text: string) => void>();
    const { dialog, templateField } = open(undefined, onImport);

    fireEvent.change(templateField, { target: { files: [] } });
    expect(onImport).not.toHaveBeenCalled();
    expect(within(dialog).queryByRole("alert")).toBeNull();
  });
});

describe("the themes of the site, while the project changes under the dialog", () => {
  function open() {
    const onSave = vi.fn<(ids: string[]) => void>();
    const handlers = { onSave, onNew: vi.fn(), onImport: vi.fn<(text: string) => void>(), onFolders: vi.fn(), onEdit: vi.fn<(id: string) => void>(), onRemove: vi.fn<(id: string) => void>(), onCancel: vi.fn() };
    const { rerender } = render(<ThemesDialog texts={TEXTS} themes={THEMES} {...handlers} />);
    const dialog = screen.getByRole("dialog", { name: "Themes of the site" });
    return {
      onSave,
      /** The project keeps another list, as it does once a template is brought in. */
      bringTemplateIn: (): void => rerender(<ThemesDialog texts={TEXTS} themes={WITH_TEMPLATE} {...handlers} />),
      box: (name: string): HTMLInputElement => within(dialog).getByRole<HTMLInputElement>("checkbox", { name }),
      ticks: (): boolean[] => ["Matrix Dark", "Matrix Light", "Nord Dark"].map(name => within(dialog).getByRole<HTMLInputElement>("checkbox", { name }).checked),
      save: (): boolean => fireEvent.click(within(dialog).getByRole("button", { name: "Save" })),
      count: (): string => within(dialog).getByRole("status").textContent ?? "",
      rows: (): number => within(dialog).getAllByRole("listitem").length,
    };
  }

  it("ticks what the project offers now, while its user ticked nothing", () => {
    const { bringTemplateIn, ticks, count, rows } = open();
    expect(ticks()).toEqual([true, true, false]);

    bringTemplateIn();
    expect(rows()).toBe(5);
    expect(ticks()).toEqual([true, false, false]);
    expect(count()).toBe("3 of 5 offered");
  });

  it("keeps what its user ticked and did not save yet, and saves it", () => {
    const { bringTemplateIn, box, ticks, count, save, onSave } = open();
    fireEvent.click(box("Nord Dark"));
    expect(ticks()).toEqual([true, true, true]);

    bringTemplateIn();
    expect(ticks()).toEqual([true, true, true]);
    expect(count()).toBe("5 of 5 offered");
    save();
    expect(onSave).toHaveBeenCalledWith(["matrix-dark", "matrix-light", "nord-dark"]);
  });

  it("keeps every official theme ticked once all of them were asked for", () => {
    const { bringTemplateIn, ticks } = open();
    fireEvent.click(screen.getByRole("button", { name: "Offer every official theme" }));
    expect(ticks()).toEqual([true, true, true]);

    bringTemplateIn();
    expect(ticks()).toEqual([true, true, true]);
  });
});

describe("a new theme", () => {
  function open(onCreate = vi.fn<(theme: NewTheme) => void>()) {
    const onCancel = vi.fn();
    render(<NewThemeDialog texts={TEXTS} themes={THEMES} startsFrom="matrix-dark" onCreate={onCreate} onCancel={onCancel} />);
    const dialog = screen.getByRole("dialog", { name: "New theme" });
    return {
      onCreate,
      onCancel,
      dialog,
      name: within(dialog).getByRole<HTMLInputElement>("textbox", { name: "Name of the theme" }),
      mode: within(dialog).getByRole<HTMLSelectElement>("combobox", { name: "Mode" }),
      base: within(dialog).getByRole<HTMLSelectElement>("combobox", { name: "Start from" }),
      create: (): boolean => fireEvent.click(within(dialog).getByRole("button", { name: "Create" })),
    };
  }

  it("is two themes unless one mode is asked for, and starts as a copy of the theme the site opens with", () => {
    const { name, mode, base, create, onCreate } = open();

    expect(Array.from(mode.options).map(option => option.textContent)).toEqual(["Dark", "Light", "Light and dark (two themes)"]);
    expect(mode.value).toBe("pair");
    expect(base.value).toBe("matrix-dark");
    expect(Array.from(base.options).map(option => option.textContent)).toEqual(["Ocean Dark", "Matrix Dark", "Matrix Light", "Nord Dark"]);

    fireEvent.change(name, { target: { value: "  Sunset " } });
    create();
    expect(onCreate).toHaveBeenLastCalledWith({ name: "Sunset", mode: "pair", baseId: "matrix-dark", startsSite: true });

    fireEvent.change(mode, { target: { value: "light" } });
    fireEvent.change(base, { target: { value: "ocean-dark" } });
    create();
    expect(onCreate).toHaveBeenLastCalledWith({ name: "Sunset", mode: "light", baseId: "ocean-dark", startsSite: true });
  });

  it("says why the theme could not be made, until its name is written again", () => {
    const { dialog, name, create, onCancel } = open(vi.fn((made: NewTheme) => {
      throw new StudioError("themeExists", made.name);
    }));

    fireEvent.change(name, { target: { value: "Ocean" } });
    create();
    expect(within(dialog).getByRole("alert").textContent).toContain("Ocean");
    fireEvent.change(name, { target: { value: "Oceanic" } });
    expect(within(dialog).queryByRole("alert")).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("the folders of the project, and the name of something added", () => {
  it("are asked with the names they have now, and saved as they are written", () => {
    const onSave = vi.fn<(names: FolderNames) => void>((names) => {
      if (names.docs === names.layouts) throw new StudioError("invalidFolder", names.docs);
    });
    render(<FoldersDialog texts={TEXTS} names={{ docs: "gitpagedocs", layouts: "gitpagelayouts" }} onSave={onSave} onCancel={vi.fn()} />);
    const dialog = screen.getByRole("dialog", { name: "Folders of the project" });
    const docs = within(dialog).getByRole<HTMLInputElement>("textbox", { name: "Documentation folder" });
    const layouts = within(dialog).getByRole<HTMLInputElement>("textbox", { name: "Layouts folder" });
    const save = (): boolean => fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    expect([docs.value, layouts.value]).toEqual(["gitpagedocs", "gitpagelayouts"]);
    expect(dialog.textContent).toContain("gitpagedocsconfig.json");

    fireEvent.change(docs, { target: { value: "docs" } });
    fireEvent.change(layouts, { target: { value: "docs" } });
    save();
    expect(within(dialog).getByRole("alert").textContent).toContain("docs");

    fireEvent.change(layouts, { target: { value: "layouts" } });
    expect(within(dialog).queryByRole("alert")).toBeNull();
    save();
    expect(onSave).toHaveBeenLastCalledWith({ docs: "docs", layouts: "layouts" });
  });

  it("is asked for under what the dialog says it is the name of", () => {
    const onCreate = vi.fn<(name: string) => void>();
    const onCancel = vi.fn();
    render(<NameDialog title="Add a page to this container" label="Title" hint="The container shows its pages one at a time." texts={TEXTS} onCreate={onCreate} onCancel={onCancel} />);
    const dialog = screen.getByRole("dialog", { name: "Add a page to this container" });

    expect(dialog.textContent).toContain("The container shows its pages one at a time.");
    fireEvent.change(within(dialog).getByRole("textbox", { name: "Title" }), { target: { value: "  Second part " } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Create" }));
    expect(onCreate).toHaveBeenLastCalledWith("Second part");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
