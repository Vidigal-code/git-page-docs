/**
 * @file use-document-theme-vars.ts
 * @description Mirrors the active shell palette onto <html>, keeping
 * document-level surfaces — the window scrollbar above all — in step with the
 * theme on live theme switches. Runtime counterpart of ThemePreloadScript,
 * which applies the cached palette to :root before first paint. What a theme
 * wrote stays until another one is written, and not only until its shell is
 * gone, so navigation between shells never flashes back to the default palette.
 */
"use client";

import type { CSSProperties } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/** The variables the theme on the document wrote: the next one may say fewer. */
let written: readonly string[] = [];

export function useDocumentThemeVars(themeVars: CSSProperties | undefined): void {
  useIsomorphicLayoutEffect(() => {
    const vars = Object.entries(themeVars ?? {}).filter((entry): entry is [string, string] => {
      const [name, value] = entry as [string, unknown];
      return name.startsWith("--") && typeof value === "string" && value !== "";
    });
    // Nothing is said while a theme is still being read: the one before it stays.
    if (vars.length === 0) return;
    const rootStyle = document.documentElement.style;
    const names = vars.map(([name]) => name);
    for (const name of written) {
      if (!names.includes(name)) rootStyle.removeProperty(name);
    }
    for (const [name, value] of vars) rootStyle.setProperty(name, value);
    written = names;
  }, [themeVars]);
}
