// @vitest-environment jsdom
import { cleanup, renderHook, act } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { LayoutItem } from "@/entities/docs";
import type { PartRef } from "@/page-slices/create-docs/model/parts";
import { templatePath } from "@/page-slices/create-docs/model/themes";
import { useChosenTheme } from "@/page-slices/create-docs/ui/use-chosen-theme";
import { useThemeEditing } from "@/page-slices/create-docs/ui/use-theme-editing";

const layout = (id: string, mode: "dark" | "light"): LayoutItem => ({ id, name: id, author: "", file: `templates/${id}.json`, preview: "", supportsLightAndDarkModes: false, mode });
const OFFICIAL = [layout("aurora-dark", "dark"), layout("aurora-light", "light")];

function setup(address: string, layouts?: LayoutItem[]) {
  window.history.replaceState(null, "", address);
  return renderHook(({ shown }) => useChosenTheme(shown), { initialProps: { shown: layouts } });
}
const search = (): string => window.location.search;

afterEach(cleanup);

describe("a theme the studio chooses for the page", () => {
  it("is named by the address once the documentation that has it is drawn, with its mode", () => {
    const { result, rerender } = setup("/create-docs?theme=aurora-dark&modetheme=dark&id=100", OFFICIAL);
    act(() => result.current("brand-light"));
    expect(search()).toBe("?theme=aurora-dark&modetheme=dark&id=100");

    rerender({ shown: [layout("brand-light", "light"), ...OFFICIAL] });
    expect(search()).toBe("?theme=brand-light&modetheme=light&id=100");
  });

  it("is named at once when the page has it already", () => {
    const { result } = setup("/create-docs?id=100", OFFICIAL);
    act(() => result.current("aurora-light"));
    expect(search()).toBe("?id=100&theme=aurora-light&modetheme=light");
  });

  it("is chosen once: what the reader chooses afterwards stays when the documentation is drawn again", () => {
    const { result, rerender } = setup("/create-docs", OFFICIAL);
    act(() => result.current("aurora-light"));
    window.history.replaceState(null, "", "/create-docs?theme=aurora-dark&modetheme=dark");
    rerender({ shown: [...OFFICIAL] });
    expect(search()).toBe("?theme=aurora-dark&modetheme=dark");
  });

  it("waits while there is no documentation to draw", () => {
    const { result, rerender } = setup("/create-docs", undefined);
    act(() => result.current("aurora-dark"));
    expect(search()).toBe("");
    rerender({ shown: OFFICIAL });
    expect(search()).toBe("?theme=aurora-dark&modetheme=dark");
  });
});

describe("the theme the page is drawn with while one is edited", () => {
  const editorOf = (ref: PartRef, ...paths: string[]) => ({ ref, part: { documents: paths.map(path => ({ language: "", path, text: "{}" })) } });
  const PAIR = editorOf({ kind: "theme", id: "aurora-dark" }, templatePath("aurora-dark"), templatePath("aurora-light"));
  type Editor = Parameters<typeof useThemeEditing>[1];
  const edited = (editor: Editor) => renderHook(({ open }) => useThemeEditing(OFFICIAL, open), { initialProps: { open: editor } });

  it("is the one whose file is in front, and the one that was asked for until the editor says which", () => {
    const { result } = edited(PAIR);
    expect(result.current.shownThemeId).toBe("aurora-dark");
    act(() => result.current.onSheet(templatePath("aurora-light")));
    expect(result.current.shownThemeId).toBe("aurora-light");
  });

  it("is none once the editor is closed, or while something else is edited", () => {
    const { result, rerender } = edited(PAIR);
    rerender({ open: null });
    expect(result.current.shownThemeId).toBeUndefined();
    rerender({ open: editorOf({ kind: "file", path: templatePath("aurora-dark") }, templatePath("aurora-dark")) });
    expect(result.current.shownThemeId).toBeUndefined();
  });

  it("forgets the file that was in front of the theme edited before", () => {
    const { result, rerender } = edited(PAIR);
    act(() => result.current.onSheet(templatePath("aurora-light")));
    rerender({ open: editorOf({ kind: "theme", id: "brand-dark" }, templatePath("brand-dark")) });
    expect(result.current.shownThemeId).toBe("brand-dark");
  });
});
