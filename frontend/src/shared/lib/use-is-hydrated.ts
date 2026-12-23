"use client";

import { useSyncExternalStore } from "react";

/** Whether the browser has the page never changes while the page is open. */
const subscribe = (): (() => void) => () => undefined;
const readInBrowser = (): boolean => true;
const readOnServer = (): boolean => false;

/**
 * Whether the browser already took the page over. It is false in the static
 * render and while that render is taken over, so what is drawn then is what
 * the server drew; the browser value arrives right after.
 */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(subscribe, readInBrowser, readOnServer);
}
