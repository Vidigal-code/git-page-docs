"use client";

import { useMemo, useRef } from "react";
import { menuBlockStorageKey } from "@/features/nav-menu-block-preference";

function buildStorageKey(prefix: string, siteName: string): string {
  return `git-page-docs:${prefix}:${siteName.toLowerCase().replaceAll(" ", "-")}`;
}

const preferenceKeys = (siteName: string) => ({
  languageStorageKey: buildStorageKey("language", siteName),
  versionStorageKey: buildStorageKey("version", siteName),
  themeModeStorageKey: buildStorageKey("mode", siteName),
  themeLayoutStorageKey: buildStorageKey("theme", siteName),
});

/**
 * Forgets what the browser keeps of what a reader chose on a site: its theme,
 * its mode, its version and the lock of its menu. The language they read in is
 * theirs, whatever the site, and stays.
 */
export function forgetReaderChoices(siteName: string): void {
  const { versionStorageKey, themeModeStorageKey, themeLayoutStorageKey } = preferenceKeys(siteName);
  try {
    for (const key of [versionStorageKey, themeModeStorageKey, themeLayoutStorageKey, menuBlockStorageKey(siteName)]) window.localStorage.removeItem(key);
  } catch {
    // A browser that blocks its storage kept none of it.
  }
}

export function useDocsPreferences(siteName: string) {
  const languageRestoredRef = useRef(false);
  const themeModeRestoredRef = useRef(false);
  const keys = useMemo(() => preferenceKeys(siteName), [siteName]);

  return { ...keys, languageRestoredRef, themeModeRestoredRef };
}
