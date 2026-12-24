"use client";

import { useCallback, useMemo, useState } from "react";
import { resolveThemeByMode, type LayoutItem, type ThemeMode } from "@/entities/docs";
import { THEME_MODE_URL_PARAM, THEME_URL_PARAM } from "@/shared/config/constants";
import { useIsomorphicLayoutEffect } from "@/shared/lib/use-isomorphic-layout-effect";
import { readThemePreference, resolveStartingTheme, resolveStoredTheme, saveThemePreference } from "./theme-preference-storage";
import { parseThemeMode, useFixedFamilyMode } from "./use-fixed-family-mode";
import { useShownTheme } from "./use-shown-theme";
import { useThemePreferenceSync } from "./use-theme-preference-sync";

interface ThemeSelectionOptions {
  scope: "document" | "standalone";
  layouts: LayoutItem[];
  themeSelectionMode?: "fixed" | "selectable";
  configuredDefaultMode: ThemeMode;
  initialThemeBaseId: string | undefined;
  /** The theme the page draws for now, whatever its reader chose and whether or not the site lets one be chosen. */
  shownThemeId?: string;
  searchParams: Pick<URLSearchParams, "get">;
  themeModeStorageKey: string;
  themeLayoutStorageKey: string;
  pathname: string;
  getCurrentSearchParams: () => URLSearchParams;
  replaceUrlWithoutNavigation: (nextPathname: string, params: URLSearchParams) => void;
}

interface ThemeSelection {
  /** The theme a visit starts with, before its reader chooses one; undefined for a site with no theme. */
  startingThemeId: string | undefined;
  activeThemeId: string;
  activeLayout: LayoutItem | undefined;
  nextMode: ThemeMode;
  canToggleMode: boolean;
  onThemeChange: (themeId: string) => void;
  onToggleMode: () => void;
}

export function useThemeSelection({
  scope,
  layouts,
  themeSelectionMode = "selectable",
  configuredDefaultMode,
  initialThemeBaseId,
  shownThemeId,
  searchParams,
  themeModeStorageKey,
  themeLayoutStorageKey,
  pathname,
  getCurrentSearchParams,
  replaceUrlWithoutNavigation,
}: ThemeSelectionOptions): ThemeSelection {
  const fixed = themeSelectionMode === "fixed";
  const requestedId = searchParams.get(THEME_URL_PARAM);
  const requestedMode = parseThemeMode(searchParams.get(THEME_MODE_URL_PARAM));
  const [preferredThemeId, setPreferredThemeId] = useState<string>();
  const { mode: fixedFamilyMode, selectMode: setFixedFamilyMode } = useFixedFamilyMode({
    selectionMode: themeSelectionMode, defaultMode: configuredDefaultMode,
    storageKey: themeModeStorageKey, requestedMode,
  });
  const baseMode = fixed ? fixedFamilyMode : configuredDefaultMode;
  const initialLayout = useMemo(() => {
    const base = layouts.find((layout) => layout.id === initialThemeBaseId) ?? layouts[0];
    return base && resolveThemeByMode(layouts, base, baseMode);
  }, [initialThemeBaseId, layouts, baseMode]);
  const chosenThemeId = (!fixed && preferredThemeId) || initialLayout?.id || "";
  const preferenceKeys = useMemo(() => ({ layout: themeLayoutStorageKey, mode: themeModeStorageKey }), [themeLayoutStorageKey, themeModeStorageKey]);

  const chosenLayout = useMemo(() => layouts.find((layout) => layout.id === chosenThemeId) ?? layouts[0], [layouts, chosenThemeId]);
  const { shownLayout, leaveShown } = useShownTheme(layouts, shownThemeId);
  const activeThemeId = shownLayout?.id ?? chosenThemeId;
  const activeLayout = shownLayout ?? chosenLayout;
  const nextMode = activeLayout?.mode === "dark" ? "light" : "dark";
  const pairedLayout = useMemo(() => activeLayout && resolveThemeByMode(layouts, activeLayout, nextMode), [activeLayout, layouts, nextMode]);
  const canToggleMode = Boolean(pairedLayout && pairedLayout.id !== activeLayout?.id);

  const syncThemeToUrl = useCallback((themeId: string, mode?: ThemeMode) => {
    const params = getCurrentSearchParams();
    if (params.get(THEME_URL_PARAM) === themeId && params.get(THEME_MODE_URL_PARAM) === (mode ?? null)) return;
    params.set(THEME_URL_PARAM, themeId);
    if (mode) params.set(THEME_MODE_URL_PARAM, mode);
    else params.delete(THEME_MODE_URL_PARAM);
    replaceUrlWithoutNavigation(pathname, params);
  }, [getCurrentSearchParams, pathname, replaceUrlWithoutNavigation]);

  useIsomorphicLayoutEffect(() => {
    if (fixed || !initialLayout) return;
    if (requestedId === preferredThemeId && (!requestedMode || requestedMode === chosenLayout?.mode)) return;
    // A selection can update history before the router publishes its next snapshot.
    const live = getCurrentSearchParams();
    if (live.get(THEME_URL_PARAM) !== requestedId || parseThemeMode(live.get(THEME_MODE_URL_PARAM)) !== requestedMode) return;
    const fallback = scope === "document" ? initialLayout : undefined;
    const theme = requestedId
      ? layouts.find((layout) => layout.id === requestedId) ?? fallback
      : resolveStartingTheme(preferenceKeys, {
        layouts, requestedMode, baseThemeId: initialThemeBaseId, defaultMode: configuredDefaultMode,
      });
    if (!theme) return;
    if (preferredThemeId !== theme.id) {
      setPreferredThemeId(theme.id);
      saveThemePreference(preferenceKeys, theme.id, theme.mode);
    }
    if (scope === "standalone" && !requestedId && !requestedMode) return;
    // A standalone shell can stand before a documentation that is still loading, and learns only from the settings of its
    // site whether the family is fixed: the mode its address asks for is read by what comes next, so it stays as written.
    const modeContradictsTheme = scope === "document" && requestedMode !== null && requestedMode !== theme.mode;
    if (theme.id !== requestedId || modeContradictsTheme) syncThemeToUrl(theme.id, theme.mode);
  }, [fixed, scope, preferenceKeys, configuredDefaultMode, layouts, initialThemeBaseId, initialLayout, chosenLayout?.mode,
    requestedId, requestedMode, preferredThemeId, getCurrentSearchParams, syncThemeToUrl]);

  useThemePreferenceSync(preferenceKeys, () => {
    if (fixed) {
      setFixedFamilyMode(readThemePreference(preferenceKeys, layouts).mode ?? configuredDefaultMode);
      return;
    }
    const stored = resolveStoredTheme(preferenceKeys, layouts, chosenLayout);
    if (stored && stored.id !== chosenThemeId) {
      setPreferredThemeId(stored.id);
      if (scope === "document" || getCurrentSearchParams().has(THEME_URL_PARAM)) syncThemeToUrl(stored.id, stored.mode);
    }
  });

  function onThemeChange(themeId: string) {
    if (fixed) return;

    leaveShown();
    setPreferredThemeId(themeId);
    const layout = layouts.find((item) => item.id === themeId);
    if (layout) saveThemePreference(preferenceKeys, layout.id, layout.mode);
    syncThemeToUrl(themeId, layout?.mode);
  }

  function onToggleMode() {
    if (!canToggleMode || !pairedLayout) {
      return;
    }
    leaveShown();
    if (fixed) setFixedFamilyMode(nextMode);
    else setPreferredThemeId(pairedLayout.id);
    saveThemePreference(preferenceKeys, fixed ? undefined : pairedLayout.id, nextMode);
    syncThemeToUrl(pairedLayout.id, nextMode);
  }

  return { startingThemeId: initialLayout?.id, activeThemeId, activeLayout, nextMode, canToggleMode, onThemeChange, onToggleMode };
}
