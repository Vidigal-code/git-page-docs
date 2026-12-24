// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useThemeSelection } from "@/features/theme-switcher";
import { STORAGE_KEYS, flushMicrotasks, makeLayouts, setWindowUrl } from "./fixtures";

type Options = Parameters<typeof useThemeSelection>[0];

async function setup(search: string, given: Partial<Options> = {}) {
  setWindowUrl(`/docs${search}`);
  const replaceUrlWithoutNavigation = (path: string, params: URLSearchParams): void => setWindowUrl(`${path}?${params.toString()}`);
  const getCurrentSearchParams = (): URLSearchParams => new URLSearchParams(window.location.search);
  const layouts = makeLayouts();
  const hook = renderHook((changed: Partial<Options>) => useThemeSelection({
    scope: "document", layouts, configuredDefaultMode: "dark", initialThemeBaseId: "aurora-dark", searchParams: getCurrentSearchParams(),
    themeModeStorageKey: STORAGE_KEYS.mode, themeLayoutStorageKey: STORAGE_KEYS.theme, pathname: "/docs", getCurrentSearchParams, replaceUrlWithoutNavigation,
    ...given, ...changed,
  }), { initialProps: {} });
  await act(async () => { await flushMicrotasks(); });
  return hook;
}

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("a theme shown because the page that hosts the documentation asks for it", () => {
  it("is drawn while it is asked for, and leaves the choice of the reader as it was", async () => {
    const { result, rerender } = await setup("?theme=aurora-light&modetheme=light");
    rerender({ shownThemeId: "mono-dark" });
    expect(result.current.activeThemeId).toBe("mono-dark");
    expect(result.current.activeLayout?.id).toBe("mono-dark");
    expect(window.location.search).toBe("?theme=aurora-light&modetheme=light");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("aurora-light");

    rerender({ shownThemeId: undefined });
    expect(result.current.activeThemeId).toBe("aurora-light");
  });

  it("waits for the theme to be there: one that was just made comes with the next reading of the documentation", async () => {
    const { result, rerender } = await setup("?theme=aurora-dark&modetheme=dark");
    rerender({ shownThemeId: "brand-dark" });
    expect(result.current.activeThemeId).toBe("aurora-dark");

    const layouts = makeLayouts();
    rerender({ shownThemeId: "brand-dark", layouts: [{ ...layouts[0], id: "brand-dark" }, ...layouts] });
    expect(result.current.activeThemeId).toBe("brand-dark");
  });

  it("is drawn on a site that lets no reader choose a theme too", async () => {
    const { result, rerender } = await setup("", { themeSelectionMode: "fixed" });
    rerender({ shownThemeId: "mono-dark" });
    expect(result.current.activeThemeId).toBe("mono-dark");
    rerender({ shownThemeId: undefined });
    expect(result.current.activeThemeId).toBe("aurora-dark");
  });

  it("gives its place to the theme the reader chooses meanwhile, until another is asked for", async () => {
    const { result, rerender } = await setup("?theme=aurora-dark&modetheme=dark");
    rerender({ shownThemeId: "mono-dark" });
    act(() => result.current.onThemeChange("aurora-light"));
    expect(result.current.activeThemeId).toBe("aurora-light");
    rerender({ shownThemeId: "mono-dark" });
    expect(result.current.activeThemeId).toBe("aurora-light");

    rerender({ shownThemeId: undefined });
    rerender({ shownThemeId: "mono-dark" });
    expect(result.current.activeThemeId).toBe("mono-dark");
  });

  it("is drawn again as soon as more of it is written, whatever its reader looked at meanwhile", async () => {
    const { result, rerender } = await setup("?theme=aurora-dark&modetheme=dark");
    rerender({ shownThemeId: "mono-dark" });
    act(() => result.current.onThemeChange("aurora-light"));
    expect(result.current.activeThemeId).toBe("aurora-light");
    rerender({ shownThemeId: "mono-dark", layouts: makeLayouts() });
    expect(result.current.activeThemeId).toBe("mono-dark");
  });

  it("goes to its other mode with the switch of the page", async () => {
    const { result, rerender } = await setup("?theme=mono-dark&modetheme=dark");
    rerender({ shownThemeId: "aurora-dark" });
    expect(result.current.canToggleMode).toBe(true);
    act(() => result.current.onToggleMode());
    expect(result.current.activeThemeId).toBe("aurora-light");
  });
});
