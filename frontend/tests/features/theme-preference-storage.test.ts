// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readThemePreference, resolveStoredTheme, saveThemePreference } from "@/features/theme-switcher";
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
