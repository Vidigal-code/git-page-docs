"use client";

import { useCallback, useSyncExternalStore } from "react";

const isFalseOnServer = () => false;

/**
 * Tracks a CSS media query, re-rendering when it flips. It is `false` on the
 * server and while hydrating, so both renders stay consistent.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    const mediaQuery = window.matchMedia(query);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, isFalseOnServer);
}
