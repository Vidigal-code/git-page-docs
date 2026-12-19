import { resolveThemeByMode, type LayoutItem, type ThemeMode } from "@/entities/docs";

/** Names under which the browser keeps the theme of a site and its mode. */
export interface ThemePreferenceKeys {
  layout: string;
  mode: string;
}

export interface StoredThemePreference {
  /** The saved theme, when the catalogue still has it. */
  layout?: LayoutItem;
  mode?: ThemeMode;
}

function parseMode(value: string | null | undefined): ThemeMode | undefined {
  return value === "dark" || value === "light" ? value : undefined;
}

/** Keeps the theme in the browser at the moment it is chosen, so no later page starts from an older one. */
export function saveThemePreference(keys: ThemePreferenceKeys, themeId: string | undefined, mode: string | undefined): void {
  const savedMode = parseMode(mode);
  try {
    if (themeId) window.localStorage.setItem(keys.layout, themeId);
    if (savedMode) window.localStorage.setItem(keys.mode, savedMode);
  } catch {
    // A blocked browser store leaves the theme applied to the page that is open.
  }
}

/** The theme the browser keeps for a site; empty when it keeps none or its store is blocked. */
export function readThemePreference(keys: ThemePreferenceKeys, layouts: readonly LayoutItem[]): StoredThemePreference {
  try {
    const savedId = window.localStorage.getItem(keys.layout);
    return {
      layout: savedId ? layouts.find((layout) => layout.id === savedId) : undefined,
      mode: parseMode(window.localStorage.getItem(keys.mode)),
    };
  } catch {
    return {};
  }
}

/** What decides the theme a page starts on when its address names none. */
export interface ThemeStart {
  layouts: LayoutItem[];
  /** The mode the address asks for. */
  requestedMode: ThemeMode | null;
  /** The theme the site starts on. */
  baseThemeId: string | undefined;
  defaultMode: ThemeMode;
}

/**
 * The theme a page starts on when its address names none: the one the browser
 * keeps, unless the address asks for a mode; or else the theme of the site in
 * the mode the address asks for, the browser keeps or the site configures. A
 * browser that refuses its store keeps nothing, so the address and the
 * configuration still decide.
 */
export function resolveStartingTheme(keys: ThemePreferenceKeys, { layouts, requestedMode, baseThemeId, defaultMode }: ThemeStart): LayoutItem | undefined {
  const saved = readThemePreference(keys, layouts);
  if (!requestedMode && saved.layout) return saved.layout;
  const base = layouts.find((layout) => layout.id === baseThemeId) ?? layouts[0];
  return base ? resolveThemeByMode(layouts, base, requestedMode ?? saved.mode ?? defaultMode) : undefined;
}

/**
 * The theme a page should show after the browser store changed elsewhere: the
 * saved theme (or the one on screen, when none is saved) in the saved mode.
 * Nothing when the browser keeps no theme for the site.
 */
export function resolveStoredTheme(keys: ThemePreferenceKeys, layouts: LayoutItem[], current: LayoutItem | undefined): LayoutItem | undefined {
  const saved = readThemePreference(keys, layouts);
  const base = saved.layout ?? current;
  if (!base || (!saved.layout && !saved.mode)) return undefined;
  return saved.mode ? resolveThemeByMode(layouts, base, saved.mode) : base;
}
