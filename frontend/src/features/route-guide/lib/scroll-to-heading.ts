"use client";

import { replaceAddress } from "@/shared/lib/replace-address";

const DEFAULT_SCROLL_PADDING = 80;
const SCROLLABLE_OVERFLOW_VALUES = new Set(["auto", "scroll", "overlay"]);
/** How long the page that has a heading may take to be drawn once it was opened, in milliseconds. */
const HEADING_WAIT_MS = 2000;

interface ScrollToHeadingOptions {
  behavior?: ScrollBehavior;
  scrollPadding?: number;
  preferredContainer?: HTMLElement | null;
}

function canScrollVertically(element: HTMLElement): boolean {
  if (element.scrollHeight <= element.clientHeight) {
    return false;
  }

  const { overflowY } = window.getComputedStyle(element);
  return SCROLLABLE_OVERFLOW_VALUES.has(overflowY);
}

function findScrollContainer(element: HTMLElement, preferredContainer?: HTMLElement | null): HTMLElement | null {
  if (preferredContainer?.contains(element) && canScrollVertically(preferredContainer)) {
    return preferredContainer;
  }

  let parent = element.parentElement;
  while (parent && parent !== document.body) {
    if (canScrollVertically(parent)) {
      return parent;
    }
    parent = parent.parentElement;
  }

  return null;
}

function scrollElementInsideContainer(
  element: HTMLElement,
  container: HTMLElement,
  options: Required<Pick<ScrollToHeadingOptions, "behavior" | "scrollPadding">>,
): void {
  const elementTop = element.getBoundingClientRect().top;
  const containerTop = container.getBoundingClientRect().top;
  const nextTop = elementTop - containerTop + container.scrollTop - options.scrollPadding;

  container.scrollTo({
    top: Math.max(0, nextTop),
    behavior: options.behavior,
  });
}

export function scrollToHeadingElement(element: HTMLElement, options: ScrollToHeadingOptions = {}): void {
  let ancestor: HTMLElement | null = element;
  while (ancestor) {
    if (ancestor instanceof HTMLDetailsElement) ancestor.open = true;
    ancestor = ancestor.parentElement;
  }
  const behavior = options.behavior ?? "smooth";
  const scrollPadding = options.scrollPadding ?? DEFAULT_SCROLL_PADDING;
  const container = findScrollContainer(element, options.preferredContainer);

  if (container) {
    scrollElementInsideContainer(element, container, { behavior, scrollPadding });
    return;
  }

  element.scrollIntoView({ behavior, block: "start", inline: "nearest" });
}

/** The element a heading names in a part of the page: a page made of several containers writes the container of each heading before its name. */
export function headingIn(root: ParentNode, headingId: string): HTMLElement | null {
  const id = CSS.escape(headingId);
  return root.querySelector<HTMLElement>(`[id="${id}"]`) ?? root.querySelector<HTMLElement>(`[id$="--${id}"]`);
}

/** The element a heading names in what its reader sees: what is open over the page, and then the page. */
function headingElement(headingId: string): HTMLElement | null {
  for (const root of [...document.querySelectorAll("dialog[open]"), document]) {
    const element = headingIn(root, headingId);
    if (element) return element;
  }
  return null;
}

export function scrollToHeadingId(headingId: string, options: ScrollToHeadingOptions = {}): boolean {
  const element = headingElement(headingId);
  if (!element) {
    return false;
  }

  scrollToHeadingElement(element, options);
  return true;
}

/** Takes the reader to a heading as soon as the page that has it is drawn. What it answers with gives the heading up. */
function scrollOnceDrawn(headingId: string, onReached: () => void): () => void {
  const startedAt = performance.now();
  const look = (): void => {
    if (scrollToHeadingId(headingId)) onReached();
    else if (performance.now() - startedAt < HEADING_WAIT_MS) frame = requestAnimationFrame(look);
  };
  let frame = requestAnimationFrame(look);
  return () => cancelAnimationFrame(frame);
}

/** Takes the reader to a heading of the page being read: a step of its own in the history of the browser. */
export function goToHeading(headingId: string): void {
  scrollOnceDrawn(headingId, () => pushHeadingHash(headingId));
}

/** Takes the reader to a heading of a page that was just opened: the step of that page in the history names it. What it answers with gives the heading up. */
export function openAtHeading(headingId: string): () => void {
  return scrollOnceDrawn(headingId, () => replaceAddress(headingHash(headingId)));
}

/** The heading the hash of an address names; the hash as it is written when it is not well written. */
export function headingOfHash(hash: string): string {
  const name = hash.replace(/^#/, "");
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

export function getCurrentHeadingHash(): string {
  return typeof window === "undefined" ? "" : headingOfHash(window.location.hash);
}

const headingHash = (headingId: string): string => `#${encodeURIComponent(headingId)}`;

export function pushHeadingHash(headingId: string): void {
  const nextUrl = `${window.location.pathname}${window.location.search}${headingHash(headingId)}`;

  window.history.pushState(null, "", nextUrl);
}
