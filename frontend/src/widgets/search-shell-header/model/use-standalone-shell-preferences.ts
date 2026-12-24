"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { LanguageCode, LayoutItem } from "@/entities/docs";
import { useThemeSelection } from "@/features/theme-switcher";
import { toFullPath } from "@/shared/lib/base-path";
import { replaceAddress } from "@/shared/lib/replace-address";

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
  const { replace } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const safeSearchParams = useMemo(
    () => searchParams ?? new URLSearchParams(),
    [searchParams],
  );

  const languageStorageKey = buildStorageKey("language", siteName);
  const themeModeStorageKey = buildStorageKey("mode", siteName);
  const themeLayoutStorageKey = buildStorageKey("theme", siteName);

  const [language, setLanguage] = useState<LanguageCode>(defaultLanguage);
  const [languageRestored, setLanguageRestored] = useState(false);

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

  const getCurrentSearchParams = useCallback((): URLSearchParams => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search);
    }
    return new URLSearchParams(searchParams?.toString() ?? "");
  }, [searchParams]);

  const replaceUrl = useCallback((path: string, params: URLSearchParams) => {
    const qs = params.toString();
    const fullPath = toFullPath(path || "/");
    if (typeof window !== "undefined") {
      replaceAddress(qs ? `${fullPath}?${qs}` : fullPath);
    } else {
      replace(qs ? `${path || "/"}?${qs}` : path || "/");
    }
  }, [replace]);

  const { nextMode, ...theme } = useThemeSelection({
    scope: "standalone",
    layouts,
    themeSelectionMode,
    configuredDefaultMode,
    initialThemeBaseId,
    searchParams: safeSearchParams,
    themeModeStorageKey,
    themeLayoutStorageKey,
    pathname: getCurrentPathname(),
    getCurrentSearchParams,
    replaceUrlWithoutNavigation: replaceUrl,
  });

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

  // Persist language when changed
  useEffect(() => {
    if (!languageRestored) return;
    try {
      window.localStorage.setItem(languageStorageKey, String(language));
    } catch {
      /* ignore */
    }
  }, [language, languageStorageKey, languageRestored]);

  function onLanguageChange(newLang: LanguageCode) {
    setLanguage(newLang);
    const params = getCurrentSearchParams();
    params.set("lang", newLang);
    replaceUrl(getCurrentPathname(), params);
  }

  return { language, onLanguageChange, ...theme, nextModeIsDark: nextMode === "dark" };
}
