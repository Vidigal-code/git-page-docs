"use client";

import { useCallback, useRef, type RefCallback } from "react";

const NONE = -1;

const controlsOf = (row: HTMLElement): HTMLElement[] => [...row.querySelectorAll<HTMLElement>("button")];

/**
 * Keeps the focus in a row of controls that is drawn anew with each page: whoever
 * goes from a document to the next with the keyboard goes on from the same control.
 * React lets go of the row before it takes it out of the page, so the control that
 * has the focus is still known then, by its place in the row.
 */
export function useFocusInRow(): RefCallback<HTMLElement> {
  const focused = useRef(NONE);
  return useCallback((row: HTMLElement | null) => {
    if (!row) return undefined;
    controlsOf(row).at(focused.current === NONE ? Infinity : focused.current)?.focus({ preventScroll: true });
    focused.current = NONE;
    return () => {
      const { activeElement } = document;
      focused.current = activeElement instanceof HTMLElement ? controlsOf(row).indexOf(activeElement) : NONE;
    };
  }, []);
}
