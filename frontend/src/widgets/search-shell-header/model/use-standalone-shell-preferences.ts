"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { resolveThemeByMode, type LanguageCode, type LayoutItem } from "@/entities/docs";
import { THEME_URL_PARAM } from "@/shared/config/constants";
import { toFullPath } from "@/shared/lib/base-path";
import { useIsomorphicLayoutEffect } from "@/shared/lib/use-isomorphic-layout-effect";
import {
  parseThemeMode, readThemePreference, resolveStoredTheme, saveThemePreference, useFixedFamilyMode, useThemePreferenceSync,
} from "@/features/theme-switcher";

const STORAGE_KEY_PREFIX = "git-page-docs";

function buildStorageKey(prefix: string, siteName: string): string {
  return `${STORAGE_KEY_PREFIX}:${prefix}:${siteName.toLowerCase().replaceAll(" ", "-")}`;
}

export interface UseStandaloneShellPreferencesArgs {
  siteName: string;
  defaultLanguage: LanguageCode;
  availableLanguages: LanguageCode[];
  layouts: LayoutItem[];
  themeSelectionMode?: "fixed" | "selectable";
  configuredDefaultMode: "light" | "dark";
  initialThemeBaseId: string | undefined;
  /** Optional: use for pathname when window is not available (SSR) */
  fallbackPathname?: string;
}

export function useStandaloneShellPreferences({
  siteName,
  defaultLanguage,
  availableLanguages,
  layouts,
  themeSelectionMode = "selectable",
  configuredDefaultMode,
  initialThemeBaseId,
  fallbackPathname = "/",
}: UseStandaloneShellPreferencesArgs) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const safeSearchParams = useMemo(
    () => searchParams ?? new URLSearchParams(),
    [searchParams],
  );

  const languageStorageKey = buildStorageKey("language", siteName);
  const themeModeStorageKey = buildStorageKey("mode", siteName);
  const themeLayoutStorageKey = buildStorageKey("theme", siteName);
  const preferenceKeys = useMemo(() => ({ layout: themeLayoutStorageKey, mode: themeModeStorageKey }), [themeLayoutStorageKey, themeModeStorageKey]);

  const [language, setLanguage] = useState<LanguageCode>(defaultLanguage);
  const [languageRestored, setLanguageRestored] = useState(false);

  const initialThemeBase = layouts.find((l) => l.id === initialThemeBaseId) ?? layouts[0];
  const initialThemeId = initialThemeBase
    ? resolveThemeByMode(layouts, initialThemeBase, configuredDefaultMode).id
    : layouts[0]?.id ?? "";

  const [preferredThemeId, setPreferredThemeId] = useState(initialThemeId);
  const { mode: fixedFamilyMode, selectMode: setFixedFamilyMode } = useFixedFamilyMode({
    selectionMode: themeSelectionMode, defaultMode: configuredDefaultMode,
    storageKey: themeModeStorageKey, requestedMode: parseThemeMode(safeSearchParams.get("modetheme")),
  });
  const fixedThemeId = initialThemeBase ? resolveThemeByMode(layouts, initialThemeBase, fixedFamilyMode).id : "";
  const activeThemeId = themeSelectionMode === "fixed" ? fixedThemeId : preferredThemeId;
  const [themeRestored, setThemeRestored] = useState(false);
  // True only when the theme came from the URL or a user action. The internal
  // default must never be written back to the URL: standalone wrappers mount
  // before remote repository configs load, and a polluted `theme` param would
  // override the repository's defaultTheme.
  const [themeExplicit, setThemeExplicit] = useState(false);

  function getCurrentPathname(): string {
    if (typeof window !== "undefined") {
      const base = (process.env.NEXT_PUBLIC_GITPAGEDOCS_BASE_PATH ?? "").trim();
      const full = window.location.pathname;
      if (base && full.startsWith(base)) {
        return full.slice(base.length) || "/";
      }
      return full || "/";
    }
    return pathname ?? fallbackPathname;
  }

  function getCurrentSearchParams(): URLSearchParams {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search);
    }
    return new URLSearchParams(searchParams?.toString() ?? "");
  }

  function replaceUrl(path: string, params: URLSearchParams) {
    const qs = params.toString();
    const fullPath = toFullPath(path || "/");
    const nextUrl = qs ? `${fullPath}?${qs}` : fullPath;
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", nextUrl);
    } else {
      router.replace(qs ? `${path || "/"}?${qs}` : path || "/");
    }
  }

  // Restore language from URL → localStorage
  useEffect(() => {
    const langFromQuery = safeSearchParams.get("lang") as LanguageCode | null;
    if (langFromQuery && availableLanguages.includes(langFromQuery)) {
      setLanguage(langFromQuery);
      setLanguageRestored(true);
      return;
    }
    if (languageRestored) return;
    try {
      const saved = window.localStorage.getItem(languageStorageKey) as LanguageCode | null;
      if (saved && availableLanguages.includes(saved)) {
        setLanguage(saved);
      }
    } catch {
      /* ignore */
    }
    setLanguageRestored(true);
  }, [safeSearchParams, availableLanguages, languageStorageKey, languageRestored]);

  // Follow explicit URL themes while restoring storage only once layouts are available.
  // Standalone pages load `layouts` asynchronously; without the length guard the
  // effect would "restore" against an empty array and lock onto layouts[0].
  // This runs before paint so that when the layouts arrive from cache, the
  // requested theme is already active in the first painted frame.
  useIsomorphicLayoutEffect(() => {
    if (themeSelectionMode === "fixed" || layouts.length === 0) return;
    const urlThemeId = safeSearchParams.get(THEME_URL_PARAM);
    const layoutFromUrl = urlThemeId ? layouts.find((l) => l.id === urlThemeId) : null;
    if (layoutFromUrl) {
      setPreferredThemeId(layoutFromUrl.id);
      setThemeExplicit(true);
      setThemeRestored(true);
      return;
    }
    // A cached catalogue can precede a newly published theme; keep its URL intact.
    if (urlThemeId || themeRestored) return;
    const urlMode = parseThemeMode(safeSearchParams.get("modetheme"));
    try {
      // Precedence: URL (theme/modetheme) > theme persisted in localStorage > repo
      // default. Storage restores stay non-explicit so they are never written back
      // to the URL (see themeExplicit).
      if (!urlMode) {
        const savedThemeId = window.localStorage.getItem(themeLayoutStorageKey);
        const savedLayout = savedThemeId ? layouts.find((l) => l.id === savedThemeId) : null;
        if (savedLayout) {
          setPreferredThemeId(savedLayout.id);
          setThemeRestored(true);
          return;
        }
      }
      const savedMode = parseThemeMode(window.localStorage.getItem(themeModeStorageKey));
      const mode = urlMode ?? savedMode ?? configuredDefaultMode;
      if (urlMode) {
        setThemeExplicit(true);
      }
      const baseLayout = layouts.find((l) => l.id === initialThemeBaseId) ?? layouts[0];
      if (baseLayout) {
        const resolved = resolveThemeByMode(layouts, baseLayout, mode);
        setPreferredThemeId(resolved.id);
      }
    } catch {
      /* ignore */
    }
    setThemeRestored(true);
  }, [themeSelectionMode, safeSearchParams, configuredDefaultMode, layouts, initialThemeBaseId, themeModeStorageKey, themeLayoutStorageKey]);

  // Persist language when changed
  useEffect(() => {
    if (!languageRestored) return;
    try {
      window.localStorage.setItem(languageStorageKey, String(language));
    } catch {
      /* ignore */
    }
  }, [language, languageStorageKey, languageRestored]);

  // Persist theme mode and layout when changed
  useEffect(() => {
    if (themeSelectionMode === "fixed" || !themeRestored) return;
    const activeLayout = layouts.find((l) => l.id === activeThemeId);
    if (activeLayout?.mode) {
      try {
        window.localStorage.setItem(themeModeStorageKey, activeLayout.mode);
        window.localStorage.setItem(themeLayoutStorageKey, activeThemeId);
      } catch {
        /* ignore */
      }
    }
  }, [themeSelectionMode, themeRestored, activeThemeId, layouts, themeModeStorageKey, themeLayoutStorageKey]);

  // Reflect the theme in the URL only when it was explicitly chosen (URL param
  // or user action) — never for the internal default (see themeExplicit).
  useEffect(() => {
    if (themeSelectionMode === "fixed" || !themeRestored || !themeExplicit || !activeThemeId) return;
    const activeLayout = layouts.find((l) => l.id === activeThemeId);
    if (!activeLayout?.mode) return;
    const params = getCurrentSearchParams();
    if (params.get(THEME_URL_PARAM) !== activeThemeId) {
      params.set(THEME_URL_PARAM, activeThemeId);
      params.set("modetheme", activeLayout.mode);
      replaceUrl(getCurrentPathname(), params);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync once when restored
  }, [themeSelectionMode, themeRestored, themeExplicit, activeThemeId]);

  // A theme chosen in another tab, or on a page left open, is followed here too.
  useThemePreferenceSync(preferenceKeys, () => {
    if (layouts.length === 0) return;
    if (themeSelectionMode === "fixed") {
      setFixedFamilyMode(readThemePreference(preferenceKeys, layouts).mode ?? configuredDefaultMode);
      return;
    }
    const stored = resolveStoredTheme(preferenceKeys, layouts, layouts.find((l) => l.id === activeThemeId));
    if (!stored || stored.id === activeThemeId) return;
    setPreferredThemeId(stored.id);
    // An address that names a theme must name the one on screen, or a reload would bring the old one back.
    if (getCurrentSearchParams().has(THEME_URL_PARAM)) syncThemeToUrl(stored.id, stored.mode === "dark" || stored.mode === "light" ? stored.mode : undefined);
  });

  function onLanguageChange(newLang: LanguageCode) {
    setLanguage(newLang);
    const params = getCurrentSearchParams();
    params.set("lang", newLang);
    replaceUrl(getCurrentPathname(), params);
  }

  function syncThemeToUrl(themeId: string, mode?: "dark" | "light") {
    const params = getCurrentSearchParams();
    params.set(THEME_URL_PARAM, themeId);
    if (mode) params.set("modetheme", mode);
    replaceUrl(getCurrentPathname(), params);
  }

  function onThemeChange(themeId: string) {
    if (themeSelectionMode === "fixed") return;

    setThemeExplicit(true);
    setPreferredThemeId(themeId);
    const layout = layouts.find((l) => l.id === themeId);
    // Saved at once: a page opened right after the choice already starts from it.
    if (layout) saveThemePreference(preferenceKeys, layout.id, layout.mode);
    syncThemeToUrl(themeId, layout?.mode === "dark" || layout?.mode === "light" ? layout.mode : undefined);
  }

  function onToggleMode() {
    if (!canToggleMode || !pairedLayout) return;
    if (themeSelectionMode === "fixed") setFixedFamilyMode(nextMode);
    else {
      setThemeExplicit(true);
      setPreferredThemeId(pairedLayout.id);
    }
    saveThemePreference(preferenceKeys, themeSelectionMode === "fixed" ? undefined : pairedLayout.id, nextMode);
    syncThemeToUrl(pairedLayout.id, nextMode);
  }

  const activeLayout = layouts.find((l) => l.id === activeThemeId) ?? layouts[0];
  const nextMode = activeLayout?.mode === "dark" ? "light" : "dark";
  const pairedLayout = activeLayout ? resolveThemeByMode(layouts, activeLayout, nextMode) : undefined;
  const nextModeIsDark = nextMode === "dark";
  const canToggleMode = Boolean(pairedLayout && pairedLayout.id !== activeLayout?.id);

  return {
    language,
    onLanguageChange,
    activeThemeId,
    onThemeChange,
    onToggleMode,
    activeLayout,
    nextModeIsDark,
    canToggleMode,
  };
}
