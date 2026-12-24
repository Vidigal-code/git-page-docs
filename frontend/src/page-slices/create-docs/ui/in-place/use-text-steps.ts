"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { Point } from "./caret";
import { pressedOn, textsOf, type Pressed } from "./pressed-part";
import type { PagePress } from "./use-page-press";

/** The key that goes on to the next text of a page to be written, and to the one before with Shift. */
const TEXT_KEY = "F2";
/** A point that is in no text: the writing starts after all its letters then. */
const NOWHERE: Point = { x: -1, y: -1 };

interface TextStepsOptions {
  /** What the page draws the text that is being written in; null while none is. */
  textOf: () => Element | null;
  /** Whether something of the page is a text that is written where it is. */
  isWritable: (pressed: Pressed) => boolean;
  /** Presses a text, for it to be written. */
  press: (press: Omit<PagePress, "pressed">) => void;
}

/** The texts of a page after the one that is being written, or before it, from the nearest; the ones the window shows or has yet to show while none is. */
function textsFrom(page: Element, text: Element | null, step: 1 | -1): HTMLElement[] {
  const texts = textsOf(page);
  const at = text instanceof HTMLElement ? texts.indexOf(text) : -1;
  if (at < 0) return texts.filter(each => each.getClientRects()[0].bottom > 0);
  return step > 0 ? texts.slice(at + 1) : texts.slice(0, at).reverse();
}

/** Goes through the texts of a page with a key, each written where it is, without the pointer. */
export function useTextSteps(region: RefObject<HTMLElement | null>, options: TextStepsOptions): void {
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const page = region.current;
      const isAsked = event.key === TEXT_KEY && !(event.ctrlKey || event.metaKey || event.altKey);
      if (!page || !isAsked || event.defaultPrevented || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      const { textOf, isWritable, press } = latest.current;
      const target = textsFrom(page, textOf(), event.shiftKey ? -1 : 1).find((text) => {
        const pressed = pressedOn(text, NOWHERE, page);
        return pressed !== undefined && isWritable(pressed);
      });
      if (target) press({ target, point: NOWHERE, isKey: false });
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [region]);
}
