"use client";

import { useEffect, useRef } from "react";
import type { ThemePreferenceKeys } from "./theme-preference-storage";

/**
 * Calls `onChange` when the theme kept in the browser may have changed
 * elsewhere: another tab wrote it, or this tab is looked at again.
 */
export function useThemePreferenceSync(keys: ThemePreferenceKeys, onChange: () => void): void {
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });

  const { layout, mode } = keys;
  useEffect(() => {
    const notify = () => latest.current();
    const onStorage = (event: StorageEvent) => {
      if (event.key === layout || event.key === mode) notify();
    };
    const onVisibilityChange = () => {
      if (!document.hidden) notify();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", notify);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", notify);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [layout, mode]);
}
