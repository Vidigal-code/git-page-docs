"use client";

import { useEffect, useRef, type RefObject } from "react";
import { isKeyPress } from "./browser";

/** The least a place is from the edges of what is seen of the page, for the lines around it to be seen too. */
const EDGE = 48;

/** What is seen of the page, from the top of the window. */
interface Room {
  start: number;
  end: number;
}

/** Something of the page that was pressed, and how far down in it the press was: from 0, its top, to 1. */
interface Pressed {
  element: Element;
  depth: number;
}

/**
 * How far a page is scrolled for a place of it to be seen: nothing while it
 * is seen already, or when nothing of the page is; or else as far as leaves
 * the place in the middle of what is seen.
 */
export function scrollToSee(place: number, { start, end }: Room): number {
  const isSeen = place >= start + EDGE && place <= end - EDGE;
  return isSeen || end - start < 2 * EDGE ? 0 : place - (start + end) / 2;
}

function readPress(event: MouseEvent, element: Element): Pressed {
  const { top, height } = element.getBoundingClientRect();
  // A key presses no point of a button, so its middle stands for one.
  const depth = isKeyPress(event) || height === 0 ? 0.5 : (event.clientY - top) / height;
  return { element, depth };
}

/** Whether an element stands still while the window is scrolled. */
const standsStill = (element: Element): boolean => ["fixed", "sticky"].includes(getComputedStyle(element).position);

/** Whether an element goes with the page when the window is scrolled: it is there, and nothing that holds it stands still. */
function goesWithPage(element: Element): boolean {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (standsStill(node)) return false;
  }
  return element.isConnected;
}

/**
 * What stands for something that was pressed once it is no longer drawn. The
 * bars that edit a part leave the page while its editor is open, so what
 * follows them, or what holds them, is what they edit; its start is the place
 * of it that is told.
 */
function drawnFor(pressed: Pressed): Pressed {
  let element = pressed.element;
  while (element.getClientRects().length === 0) {
    const next = element.nextElementSibling ?? element.parentElement;
    if (!next) return pressed;
    element = next;
  }
  return element === pressed.element ? pressed : { element, depth: 0 };
}

/** What is seen of the page above an editor that stands under it, or beside one that stands at its side. */
function roomBeside(editor: Element, page: Element, pressed: DOMRect): Room {
  const covered = editor.getBoundingClientRect();
  const header = page.querySelector("header");
  return {
    start: header && standsStill(header) ? header.getBoundingClientRect().bottom : 0,
    end: covered.left <= pressed.left ? covered.top : window.innerHeight,
  };
}

/**
 * Keeps in sight what the editor of a part was opened from. The editor takes
 * the end of the window, or its side, where the page is drawn again in less
 * room: what was pressed would be left under it, and what is typed be drawn
 * where it is not seen. The page is scrolled once, when the editor opens, and
 * only as it has to.
 */
export function usePressedInView(studio: RefObject<HTMLElement | null>, page: RefObject<HTMLElement | null>, editor: object | null): void {
  const pressed = useRef<Pressed | null>(null);

  useEffect(() => {
    const root = studio.current;
    if (!root) return undefined;
    const onClick = (event: MouseEvent): void => {
      const { target } = event;
      if (!(target instanceof Element)) return;
      if (page.current?.contains(target)) pressed.current = readPress(event, target);
      // A list that is open was opened from what was pressed on the page; the bar of the studio edits something else.
      else if (!target.closest("dialog")) pressed.current = null;
    };
    root.addEventListener("click", onClick, true);
    return () => root.removeEventListener("click", onClick, true);
  }, [page, studio]);

  useEffect(() => {
    const from = pressed.current && drawnFor(pressed.current);
    const panel = studio.current?.querySelector("dialog[open]");
    if (!editor || !from || !panel || !page.current || !goesWithPage(from.element)) return;
    const box = from.element.getBoundingClientRect();
    const top = scrollToSee(box.top + box.height * from.depth, roomBeside(panel, page.current, box));
    if (top !== 0) window.scrollBy({ top, behavior: "instant" });
  }, [editor, page, studio]);
}
