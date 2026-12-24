"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { caretBox } from "./caret";

/** The room kept between a bar, what it is of and the edges of what is seen, in pixels. */
const GAP = 8;
/** How far to the right of the window the middle of something is, from 0 to 1, for a panel to stand at its left. */
const RIGHT_SIDE = 0.6;
/** How much of the window the header of a page is kept out of, at the most: a taller one leaves no room under it. */
const HEADER_SHARE = 1 / 3;

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** The room a bar has: what is seen of the page, in the coordinates of the window. */
type View = Box;

export type PanelSide = "left" | "right";

const between = (least: number, value: number, most: number): number => Math.max(least, Math.min(value, most));

/**
 * Where a bar of a size stands: above what it is of, or under it where there
 * is no room above, and always inside what is seen. Over something taller
 * than the window it stays at the top.
 */
export function barPlace(target: Box, size: Readonly<{ width: number; height: number }>, view: View): { top: number; left: number } {
  const [first, last] = [view.top + GAP, view.bottom - size.height - GAP];
  const [start, end] = [view.left + GAP, view.right - size.width - GAP];
  const above = target.top - size.height - GAP;
  const under = target.bottom + GAP;
  const wanted = above >= first || under > last ? above : under;
  return { top: between(first, wanted, Math.max(first, last)), left: between(start, target.left, Math.max(start, end)) };
}

/** The side of the window a panel stands at: the one away from what it changes, which is then seen while it changes. */
export const panelSide = ({ left, right }: Pick<Box, "left" | "right">, width: number): PanelSide => ((left + right) / 2 > width * RIGHT_SIDE ? "left" : "right");

/**
 * How far the page has to go up for something to be seen over a bar that
 * stands at the end of the window, whatever the bar is of. What is taller than
 * what is seen stays where it was pressed: no place shows all of it.
 */
export function hiddenBelow(target: Pick<Box, "top" | "bottom">, view: Pick<View, "top" | "bottom">): number {
  const hidden = target.bottom + GAP - view.bottom;
  const room = target.top - GAP - view.top;
  return hidden > 0 && hidden <= room ? hidden : 0;
}

/** The end of what is seen of the window: a keyboard on the screen takes a part of it. */
function windowEnd(): number {
  const { visualViewport, innerHeight } = window;
  return visualViewport ? visualViewport.offsetTop + visualViewport.height : innerHeight;
}

/** What is seen of the page between its header, which stays at the top of the window, and the bar of the studio; without the room a panel has at a side. */
function seenView(page: Element, dock: Element | null, panel: HTMLElement | null): View {
  // The name of the site may be drawn elsewhere too, as in the menu of a small screen.
  const header = page.querySelector("header:has([data-part='brand'])")?.getBoundingClientRect();
  const top = Math.max(window.visualViewport?.offsetTop ?? 0, header ? Math.min(header.bottom, window.innerHeight * HEADER_SHARE) : 0);
  const reserved = dock?.getBoundingClientRect();
  // A bar that is not on the screen has no place on it.
  const bottom = reserved && reserved.height > 0 ? Math.min(windowEnd(), reserved.top) : windowEnd();
  const view = { top, bottom, left: 0, right: document.documentElement.clientWidth };
  const box = panel?.getBoundingClientRect();
  if (!box) return view;
  return panel?.dataset.side === "left" ? { ...view, left: box.right } : { ...view, right: box.left };
}

interface BarPlaceOptions {
  /** What moves with the page the bar is over. */
  region: RefObject<HTMLElement | null>;
  /** What the bar is of, as the page draws it now; null while it does not. */
  targetOf: () => Element | null;
  /** The bar of the studio, which stands at the end of the window over the page. */
  dock: RefObject<HTMLElement | null>;
  /** Whether a panel is open at a side of the window. */
  hasPanel: boolean;
}

/** What says where the bar stands to its styles. */
function writePlace(bar: HTMLElement, page: Element, { target, dock }: { target: Element; dock: Element | null }): void {
  const box = target.getBoundingClientRect();
  const panel = bar.querySelector<HTMLElement>("[data-panel]");
  if (panel) panel.dataset.side = panelSide(box, document.documentElement.clientWidth);
  const view = seenView(page, dock, panel);
  // How wide the bar can be decides how tall it is, which decides where it stands.
  bar.style.setProperty("--bar-room", `${Math.round(view.right - view.left - 2 * GAP)}px`);
  const { top, left } = barPlace(box, bar.getBoundingClientRect(), view);
  bar.style.setProperty("--bar-top", `${Math.round(top)}px`);
  bar.style.setProperty("--bar-left", `${Math.round(left)}px`);
  bar.dataset.placed = "";
}

/** Where the caret is in something that is being written; undefined while it is not. */
const caretIn = (target: Element): Box | undefined => (target.contains(document.activeElement) ? caretBox() : undefined);

/** What a piece of HTML is written in. The page did not draw it until it was pressed, so all of it is brought where it is seen, if it fits there. */
const sourceAround = (target: Element): Box | undefined => target.closest("[data-source]")?.getBoundingClientRect();

/**
 * Brings what is changed where it is seen: what was just made may be anywhere
 * on the page, the caret goes on under the bar of the studio, and the bar of
 * a small screen stands over the end of the page, with a keyboard under it.
 */
function reveal(bar: HTMLElement, page: Element, { target, dock }: { target: Element; dock: Element | null }): void {
  const place = bar.getBoundingClientRect();
  const isAtEnd = place.bottom >= windowEnd() - GAP;
  const { top, bottom } = seenView(page, dock, null);
  const view = { top, bottom: isAtEnd ? place.top : bottom };
  const caret = caretIn(target);
  const box = caret ?? target.getBoundingClientRect();
  const isOutside = box.top >= view.bottom || box.bottom <= view.top;
  if (isOutside && !caret) target.scrollIntoView({ block: "center", behavior: "instant" });
  else if (caret || isAtEnd) {
    const source = sourceAround(target);
    window.scrollBy({ top: (source && hiddenBelow(source, view)) || hiddenBelow(box, view), behavior: "instant" });
  }
}

/** What the page draws that the bar is of, for its styles to show which one it is. */
const MARK = "data-open-here";

/**
 * Keeps a bar beside what it is of while the page is scrolled, drawn again or
 * given another size. The place is written on the bar itself, once for each
 * frame at the most, so following the page draws nothing else again.
 */
export function useBarPlace(bar: RefObject<HTMLElement | null>, { region, targetOf, dock, hasPanel }: BarPlaceOptions): void {
  const readTarget = useRef(targetOf);
  useLayoutEffect(() => {
    readTarget.current = targetOf;
  }, [targetOf]);

  useLayoutEffect(() => {
    const element = bar.current;
    const page = region.current;
    if (!element || !page) return undefined;
    let frame = 0;
    let marked: Element | null = null;
    /** Whether what is changed has to be brought where it is seen: it is another, or something came over it. */
    let isToReveal = false;
    const mark = (target: Element | null): void => {
      if (target === marked) return;
      isToReveal = true;
      marked?.removeAttribute(MARK);
      target?.setAttribute(MARK, "");
      marked = target;
    };
    const place = (): void => {
      frame = 0;
      element.style.setProperty("--bar-keyboard", `${Math.max(0, Math.round(window.innerHeight - windowEnd()))}px`);
      const target = readTarget.current();
      mark(target);
      if (!target) return;
      const around = { target, dock: dock.current };
      writePlace(element, page, around);
      if (!isToReveal) return;
      isToReveal = false;
      reveal(element, page, around);
    };
    const ask = (): void => {
      if (frame === 0) frame = requestAnimationFrame(place);
    };
    const askToReveal = (): void => {
      isToReveal = true;
      ask();
    };
    place();
    const sizes = new ResizeObserver(ask);
    sizes.observe(element);
    sizes.observe(page);
    const changes = new MutationObserver(ask);
    changes.observe(page, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-alignment", "data-position", "style"] });
    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener("scroll", ask, { capture: true, passive: true, signal });
    window.addEventListener("resize", ask, { signal });
    window.visualViewport?.addEventListener("resize", askToReveal, { signal });
    page.addEventListener("input", askToReveal, { signal });
    window.visualViewport?.addEventListener("scroll", ask, { signal });
    return () => {
      cancelAnimationFrame(frame);
      mark(null);
      sizes.disconnect();
      changes.disconnect();
      listeners.abort();
    };
  }, [bar, dock, hasPanel, region]);
}
