// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readThemePreference, resolveStartingTheme, resolveStoredTheme, saveThemePreference } from "@/features/theme-switcher";
import { makeLayouts } from "../widgets-model/fixtures";

const KEYS = { layout: "site:theme", mode: "site:mode" };
const layouts = makeLayouts();
const layout = (id: string) => layouts.find((item) => item.id === id);

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("saveThemePreference", () => {
  it("keeps the theme and its mode", () => {
    saveThemePreference(KEYS, "mono-dark", "dark");

    expect(window.localStorage.getItem(KEYS.layout)).toBe("mono-dark");
    expect(window.localStorage.getItem(KEYS.mode)).toBe("dark");
  });

  it("keeps only the mode of a site whose theme family is fixed", () => {
    saveThemePreference(KEYS, undefined, "light");

    expect(window.localStorage.getItem(KEYS.layout)).toBeNull();
    expect(window.localStorage.getItem(KEYS.mode)).toBe("light");
  });

  it("ignores a mode that is neither light nor dark and a blocked store", () => {
    saveThemePreference(KEYS, "mono-dark", "sepia");
    expect(window.localStorage.getItem(KEYS.mode)).toBeNull();

    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(() => saveThemePreference(KEYS, "mono-dark", "dark")).not.toThrow();
  });
});

describe("readThemePreference", () => {
  it("reads the saved theme of the catalogue and its mode", () => {
    saveThemePreference(KEYS, "aurora-light", "light");

    expect(readThemePreference(KEYS, layouts)).toEqual({ layout: layout("aurora-light"), mode: "light" });
  });

  it("drops a theme the catalogue no longer has, and reads nothing from a blocked store", () => {
    window.localStorage.setItem(KEYS.layout, "retired");
    expect(readThemePreference(KEYS, layouts)).toEqual({ layout: undefined, mode: undefined });

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readThemePreference(KEYS, layouts)).toEqual({});
  });
});

describe("resolveStoredTheme", () => {
  it("is the saved theme", () => {
    saveThemePreference(KEYS, "mono-dark", "dark");

    expect(resolveStoredTheme(KEYS, layouts, layout("aurora-dark"))?.id).toBe("mono-dark");
  });

  it("is the theme on screen in the saved mode when only a mode is saved", () => {
    saveThemePreference(KEYS, undefined, "light");

    expect(resolveStoredTheme(KEYS, layouts, layout("aurora-dark"))?.id).toBe("aurora-light");
  });

  it("is nothing when the browser keeps no theme", () => {
    expect(resolveStoredTheme(KEYS, layouts, layout("aurora-dark"))).toBeUndefined();
  });
});

describe("resolveStartingTheme", () => {
  const start = { layouts, requestedMode: null, baseThemeId: "aurora-dark", defaultMode: "dark" } as const;

  it("is the theme the browser keeps", () => {
    saveThemePreference(KEYS, "mono-dark", "dark");

    expect(resolveStartingTheme(KEYS, start)).toBe(layout("mono-dark"));
  });

  it("is the theme of the site in the mode the address asks for, whatever the browser keeps", () => {
    saveThemePreference(KEYS, "mono-dark", "dark");

    expect(resolveStartingTheme(KEYS, { ...start, requestedMode: "light" })).toBe(layout("aurora-light"));
  });

  it("is the theme of the site in the mode the browser keeps, or else in the configured one", () => {
    expect(resolveStartingTheme(KEYS, start)).toBe(layout("aurora-dark"));
    expect(resolveStartingTheme(KEYS, { ...start, defaultMode: "light" })).toBe(layout("aurora-light"));

    saveThemePreference(KEYS, undefined, "light");
    expect(resolveStartingTheme(KEYS, start)).toBe(layout("aurora-light"));
  });

  it("is the first theme of the catalogue when the site names one it does not have", () => {
    expect(resolveStartingTheme(KEYS, { ...start, baseThemeId: "gone" })).toBe(layout("aurora-dark"));
    expect(resolveStartingTheme(KEYS, { ...start, baseThemeId: undefined, layouts: [layouts[2]] })).toBe(layout("mono-dark"));
  });

  it("is nothing without a catalogue", () => {
    expect(resolveStartingTheme(KEYS, { ...start, layouts: [] })).toBeUndefined();
  });

  it("still follows the address and the configuration when the browser refuses its store", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("The document is sandboxed.", "SecurityError");
    });

    expect(resolveStartingTheme(KEYS, start)).toBe(layout("aurora-dark"));
    expect(resolveStartingTheme(KEYS, { ...start, requestedMode: "light" })).toBe(layout("aurora-light"));
  });
});
