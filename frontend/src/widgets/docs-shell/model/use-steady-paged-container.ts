"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/** What a content marks itself with while it loads what it is about to draw. */
const LOADING = '[aria-busy="true"]';

/**
 * Holds the height the container had while its new page loads, so the site
 * does not collapse under the reader and come back. Returns what lets go of it.
 */
function holdHeightWhileLoading(element: HTMLElement, height: number): (() => void) | undefined {
  if (height <= 0 || !element.querySelector(LOADING)) return undefined;
  element.style.minHeight = `${height}px`;
  const observer = new MutationObserver(() => {
    if (!element.querySelector(LOADING)) release();
  });
  const release = (): void => {
    observer.disconnect();
    element.style.minHeight = "";
  };
  observer.observe(element, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-busy"] });
  return release;
}

/**
 * Keeps a paginated container in place when its page changes. The pages of a
 * container differ in height, so a reader who pressed a control under a long
 * page would be left far below the new one: when the start of the container is
 * above the screen, or under the header of the site, it is brought back into
 * view. A container whose start is on screen does not move the site at all.
 *
 * `position` is the page the container shows, or undefined when it has no pages.
 * The space kept above the container is its own `scroll-margin-top`.
 */
export function useSteadyPagedContainer<T extends HTMLElement>(position: number | undefined): RefObject<T | null> {
  const container = useRef<T | null>(null);
  const shown = useRef(position);
  const height = useRef(0);

  useLayoutEffect(() => {
    const previous = shown.current;
    shown.current = position;
    const element = container.current;
    if (!element || previous === undefined || position === undefined || previous === position) return undefined;
    const release = holdHeightWhileLoading(element, height.current);
    const reserved = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    if (element.getBoundingClientRect().top < reserved) element.scrollIntoView({ block: "start", behavior: "instant" });
    return release;
  }, [position]);

  // The height of the page on show, known before the next one replaces it.
  useLayoutEffect(() => {
    if (position !== undefined && container.current && !container.current.style.minHeight) height.current = container.current.offsetHeight;
  });

  return container;
}
