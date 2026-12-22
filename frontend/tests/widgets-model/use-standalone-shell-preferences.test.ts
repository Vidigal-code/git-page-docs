// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook, cleanup } from "@testing-library/react";
import type { LayoutItem } from "@/entities/docs";
import { useStandaloneShellPreferences } from "@/widgets/search-shell-header/model/use-standalone-shell-preferences";
import { buildHomeHref } from "@/widgets/search-shell-header/model/home-href";
import { STORAGE_KEYS, makeLayouts, setWindowUrl } from "./fixtures";

const nav = vi.hoisted(() => ({ searchParams: new URLSearchParams(), pathname: "/search", replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: nav.replace, push: vi.fn() }),
  usePathname: () => nav.pathname,
  useSearchParams: () => nav.searchParams,
}));

type Args = Parameters<typeof useStandaloneShellPreferences>[0];

function setup(search = "", overrides: Partial<Args> = {}, layouts: LayoutItem[] = makeLayouts()) {
  setWindowUrl(`/search${search}`);
  nav.searchParams = new URLSearchParams(search);
  return renderHook(
    ({ layouts: current }) =>
      useStandaloneShellPreferences({
        siteName: "Demo Docs",
        defaultLanguage: "en",
        availableLanguages: ["en", "pt"],
        layouts: current,
        configuredDefaultMode: "dark",
        initialThemeBaseId: "aurora-dark",
        ...overrides,
      }),
    { initialProps: { layouts } },
  );
}

/** A browser that refuses its store, as a frame without an origin does. */
function refuseStorage(): void {
  const refuse = () => {
    throw new DOMException("The document is sandboxed.", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(refuse);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(refuse);
}

afterEach(cleanup);

describe("useStandaloneShellPreferences", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("restores the language from the URL first, then from storage, and persists it", () => {
    window.localStorage.setItem(STORAGE_KEYS.language, "pt");
    const fromUrl = setup("?lang=en");
    expect(fromUrl.result.current.language).toBe("en");
    expect(window.localStorage.getItem(STORAGE_KEYS.language)).toBe("en");

    window.localStorage.setItem(STORAGE_KEYS.language, "pt");
    const fromStorage = setup("?lang=fr");
    expect(fromStorage.result.current.language).toBe("pt");

    window.localStorage.setItem(STORAGE_KEYS.language, "de");
    const fallback = setup();
    expect(fallback.result.current.language).toBe("en");
  });

  it("keeps the internal default out of the URL and persists mode and theme", () => {
    const { result } = setup();
    expect(result.current.activeThemeId).toBe("aurora-dark");
    expect(result.current.activeLayout?.id).toBe("aurora-dark");
    expect(result.current.nextModeIsDark).toBe(false);
    expect(result.current.canToggleMode).toBe(true);
    expect(window.location.search).toBe("");
    expect(window.localStorage.getItem(STORAGE_KEYS.mode)).toBe("dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("aurora-dark");
  });

  it("does not reread theme storage on unrelated renders of a standalone page", () => {
    const layouts = makeLayouts();
    const { rerender } = setup("", {}, layouts);
    const read = vi.spyOn(Storage.prototype, "getItem");
    rerender({ layouts });
    expect(read).not.toHaveBeenCalledWith(STORAGE_KEYS.theme);
    expect(read).not.toHaveBeenCalledWith(STORAGE_KEYS.mode);
  });

  it("resolves the requested mode within a fixed family when layouts arrive", () => {
    window.localStorage.setItem(STORAGE_KEYS.theme, "mono-dark");
    window.localStorage.setItem(STORAGE_KEYS.mode, "dark");
    const search = "?theme=mono-dark&modetheme=light&lang=pt";
    const { result, rerender } = setup(search, {
      themeSelectionMode: "fixed",
      configuredDefaultMode: "dark",
    }, []);

    rerender({ layouts: makeLayouts() });

    expect(result.current.activeThemeId).toBe("aurora-light");
    expect(result.current.activeLayout?.mode).toBe("light");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("mono-dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.mode)).toBe("light");
    expect(window.location.search).toBe(search);
  });

  it("switches and restores a fixed family mode without changing the saved family", () => {
    window.localStorage.setItem(STORAGE_KEYS.theme, "mono-dark");
    const firstVisit = setup("?theme=mono-dark&modetheme=light", { themeSelectionMode: "fixed" });
    expect(firstVisit.result.current.canToggleMode).toBe(true);
    act(() => firstVisit.result.current.onToggleMode());
    expect(firstVisit.result.current.activeThemeId).toBe("aurora-dark");
    firstVisit.unmount();
    const nextVisit = setup("", { themeSelectionMode: "fixed", configuredDefaultMode: "light" });
    expect(nextVisit.result.current.activeThemeId).toBe("aurora-dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.mode)).toBe("dark");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("mono-dark");
  });

  it("reports the destination mode for the toggle label", () => {
    const { result } = setup("", { themeSelectionMode: "fixed" });
    expect(result.current.nextModeIsDark).toBe(false);
    act(() => result.current.onToggleMode());
    expect(result.current.nextModeIsDark).toBe(true);
  });

  it("does not expose a mode toggle for an incomplete catalogue", () => {
    const layouts = makeLayouts().filter(layout => layout.id !== "aurora-light");
    const { result } = setup("?modetheme=light", { themeSelectionMode: "fixed" }, layouts);
    expect(result.current.canToggleMode).toBe(false);
    act(() => result.current.onToggleMode());
    expect(result.current.activeThemeId).toBe("aurora-dark");
  });

  it("locks the family but permits mode changes when fixed configuration arrives", () => {
    const options: Partial<Args> = { themeSelectionMode: "selectable" };
    const search = "?theme=mono-dark&modetheme=dark";
    const { result, rerender } = setup(search, options);
    expect(result.current.activeThemeId).toBe("mono-dark");

    options.themeSelectionMode = "fixed";
    options.configuredDefaultMode = "light";
    rerender({ layouts: makeLayouts() });
    act(() => {
      result.current.onThemeChange("mono-dark");
      result.current.onToggleMode();
    });

    expect(result.current.activeThemeId).toBe("aurora-light");
    expect(result.current.canToggleMode).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("mono-dark");
    expect(window.location.search).toBe("?theme=aurora-light&modetheme=light");
  });

  it("leaves the mode its address asks for as it is, since the settings that arrive later may fix the family", () => {
    // The catalogue the browser keeps arrives before the settings of the site, so the shell starts as one that offers every theme.
    const options: Partial<Args> = { themeSelectionMode: "selectable" };
    const search = "?theme=mono-dark&modetheme=light";
    const { result, rerender } = setup(search, options);
    expect(result.current.activeThemeId).toBe("mono-dark");
    expect(window.location.search).toBe(search);

    // The settings arrive and fix the family: what reads the address next reads what the reader wrote.
    options.themeSelectionMode = "fixed";
    nav.searchParams = new URLSearchParams(window.location.search);
    rerender({ layouts: makeLayouts() });
    expect(result.current.activeThemeId).toBe("aurora-light");
    expect(window.location.search).toBe(search);
  });

  it("waits for the layouts before restoring the theme requested in the URL", () => {
    const { result, rerender } = setup("?theme=mono-dark", {}, []);
    expect(result.current.activeThemeId).toBe("");
    expect(result.current.activeLayout).toBeUndefined();
    expect(result.current.canToggleMode).toBe(false);

    rerender({ layouts: makeLayouts() });
    expect(result.current.activeThemeId).toBe("mono-dark");
    // Already in the URL: nothing to rewrite.
    expect(window.location.search).toBe("?theme=mono-dark");
  });

  it("resolves modetheme from the URL and reflects the explicit theme back into the URL", () => {
    window.localStorage.setItem(STORAGE_KEYS.theme, "mono-dark");
    const { result } = setup("?modetheme=light");
    expect(result.current.activeThemeId).toBe("aurora-light");
    expect(window.location.search).toBe("?modetheme=light&theme=aurora-light");
  });

  it("restores a saved theme, then a saved mode, silently", () => {
    window.localStorage.setItem(STORAGE_KEYS.theme, "mono-dark");
    window.localStorage.setItem(STORAGE_KEYS.mode, "light");
    const savedTheme = setup();
    expect(savedTheme.result.current.activeThemeId).toBe("mono-dark");
    expect(window.location.search).toBe("");

    window.localStorage.clear();
    window.localStorage.setItem(STORAGE_KEYS.mode, "light");
    const savedMode = setup();
    expect(savedMode.result.current.activeThemeId).toBe("aurora-light");
    expect(window.location.search).toBe("");
  });

  it("writes the language and theme choices to the URL without navigating", () => {
    const { result } = setup("?q=docs");
    act(() => result.current.onLanguageChange("pt"));
    expect(result.current.language).toBe("pt");
    expect(window.location.pathname).toBe("/search");
    expect(window.location.search).toBe("?q=docs&lang=pt");
    expect(nav.replace).not.toHaveBeenCalled();

    act(() => result.current.onThemeChange("mono-dark"));
    expect(result.current.activeThemeId).toBe("mono-dark");
    expect(result.current.canToggleMode).toBe(false);
    expect(window.location.search).toBe("?q=docs&lang=pt&theme=mono-dark&modetheme=dark");

    act(() => result.current.onToggleMode());
    expect(result.current.activeThemeId).toBe("mono-dark");

    act(() => result.current.onThemeChange("aurora-dark"));
    act(() => result.current.onToggleMode());
    expect(result.current.activeThemeId).toBe("aurora-light");
    expect(result.current.nextModeIsDark).toBe(true);
    expect(window.location.search).toBe("?q=docs&lang=pt&theme=aurora-light&modetheme=light");
    expect(window.localStorage.getItem(STORAGE_KEYS.mode)).toBe("light");
  });

  it("omits modetheme for an unknown theme id", () => {
    const { result } = setup();
    act(() => result.current.onThemeChange("ghost"));
    expect(window.location.search).toBe("?theme=ghost");
    expect(result.current.activeLayout?.id).toBe("aurora-dark");
  });

  it("strips the base path from the window pathname before rewriting the URL", () => {
    vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_BASE_PATH", "/git-page-docs");
    setWindowUrl("/git-page-docs/search");
    const { result } = setup();
    setWindowUrl("/git-page-docs/search");
    act(() => result.current.onLanguageChange("pt"));
    expect(window.location.pathname).toBe("/git-page-docs/search");
    expect(window.location.search).toBe("?lang=pt");

    setWindowUrl("/git-page-docs");
    act(() => result.current.onLanguageChange("en"));
    expect(window.location.pathname).toBe("/git-page-docs/");
    expect(window.location.search).toBe("?lang=en");
  });

  it("gives the mode its address asks for when the browser refuses its store", () => {
    refuseStorage();
    const { result } = setup("?modetheme=light");
    expect(result.current.language).toBe("en");
    expect(result.current.activeThemeId).toBe("aurora-light");
    act(() => result.current.onLanguageChange("pt"));
    expect(result.current.language).toBe("pt");
    act(() => result.current.onToggleMode());
    expect(result.current.activeThemeId).toBe("aurora-dark");
  });

  it("starts on the theme of the site, not on the first of a catalogue that arrives late, when the browser refuses its store", () => {
    refuseStorage();
    const [auroraDark, auroraLight, monoDark] = makeLayouts();
    const { result, rerender } = setup("", {}, []);
    rerender({ layouts: [monoDark, auroraDark, auroraLight] });
    expect(result.current.activeThemeId).toBe("aurora-dark");
    expect(result.current.activeLayout?.id).toBe("aurora-dark");
  });
});

describe("buildHomeHref", () => {
  it("returns the site root carrying the active theme and its mode", () => {
    expect(buildHomeHref({ themeId: "skyline-dark", mode: "dark" })).toBe("/?theme=skyline-dark&modetheme=dark");
    expect(buildHomeHref({ themeId: "aurora-light", mode: "light" })).toBe("/?theme=aurora-light&modetheme=light");
  });

  it("carries whichever of theme or mode is known and encodes the id", () => {
    expect(buildHomeHref({ themeId: "skyline-dark" })).toBe("/?theme=skyline-dark");
    expect(buildHomeHref({ mode: "dark" })).toBe("/?modetheme=dark");
    expect(buildHomeHref({ themeId: "my theme/x", mode: "dark" })).toBe("/?theme=my+theme%2Fx&modetheme=dark");
  });

  it("returns the bare root when nothing is known", () => {
    expect(buildHomeHref()).toBe("/");
    expect(buildHomeHref({ themeId: "" })).toBe("/");
  });

describe("theme kept in the browser by a standalone page", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("saves the theme at the moment it is chosen", () => {
    const { result } = setup();
    const saved: string[] = [];
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation((key, value) => { saved.push(`${key}=${value}`); });

    // Read inside the same act: nothing has rendered yet, so the save cannot come from an effect.
    act(() => {
      result.current.onThemeChange("mono-dark");
      expect(saved).toEqual([`${STORAGE_KEYS.theme}=mono-dark`, `${STORAGE_KEYS.mode}=dark`]);
    });
    setItem.mockRestore();
  });

  it("saves the mode at the moment it is toggled", () => {
    const { result } = setup();

    act(() => result.current.onToggleMode());

    expect(result.current.activeThemeId).toBe("aurora-light");
    expect(window.localStorage.getItem(STORAGE_KEYS.theme)).toBe("aurora-light");
    expect(window.localStorage.getItem(STORAGE_KEYS.mode)).toBe("light");
  });

  it("follows the theme chosen in another tab and leaves an address without a theme alone", () => {
    const { result } = setup();
    expect(result.current.activeThemeId).toBe("aurora-dark");

    window.localStorage.setItem(STORAGE_KEYS.theme, "mono-dark");
    window.localStorage.setItem(STORAGE_KEYS.mode, "dark");
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEYS.theme }));
    });

    expect(result.current.activeThemeId).toBe("mono-dark");
    expect(window.location.search).toBe("");
  });

  it("rewrites an address that names a theme when the page regains focus on another one", () => {
    const { result } = setup("?theme=aurora-dark&modetheme=dark");
    expect(result.current.activeThemeId).toBe("aurora-dark");

    window.localStorage.setItem(STORAGE_KEYS.theme, "aurora-light");
    window.localStorage.setItem(STORAGE_KEYS.mode, "light");
    act(() => {
      window.dispatchEvent(new Event("focus"));
    });

    expect(result.current.activeThemeId).toBe("aurora-light");
    expect(window.location.search).toBe("?theme=aurora-light&modetheme=light");
  });
});
});
