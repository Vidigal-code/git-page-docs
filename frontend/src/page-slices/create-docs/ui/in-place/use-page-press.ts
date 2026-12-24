"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { isKeyPress, isRepeatedPress } from "../browser";
import { isOverScreen, isPlainPress } from "../use-click-edit";
import type { Point } from "./caret";
import { endsChoosing, isOnMoved, pressedOn, type Pressed } from "./pressed-part";

/** A press on something of the page that is changed there. */
export interface PagePress {
  pressed: Pressed;
  target: Element;
  point: Point;
  /** Whether it was made with a key. */
  isKey: boolean;
}

interface PagePressOptions {
  /** Whether the page draws the documentation as it is kept: a press on what it draws otherwise waits until it does. */
  isDrawn: boolean;
  /** Whether something of the page is inside of what is being written, where a press puts the caret. */
  isWritten: (node: Node) => boolean;
  /** Whether the page shows what was pressed as it is by now, though the last change is still to be drawn. */
  isAsKept: (pressed: Pressed) => boolean;
  onPress: (press: PagePress) => void;
  /** Told of a press on anything else, which the page hears as its reader would press it. */
  onOther: () => void;
}

/** How far a pointer may go while it is down for the press to be one of the place it is on, in pixels. */
const STILL = 4;

/** What is done with the presses of a page besides hearing them. */
export interface PagePresses {
  /** Lets one press through: the page does with it what it does for its reader. */
  letThrough: (press: () => void) => void;
  /** Presses something of the page, as a pointer would. */
  press: (press: Omit<PagePress, "pressed">) => void;
}

/**
 * Hears the presses on a page whose parts are changed where they are drawn.
 * Each is taken before the page hears it, so no link is followed and nothing
 * else answers.
 */
export function usePagePress(region: RefObject<HTMLElement | null>, options: PagePressOptions): PagePresses {
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  const isLetThrough = useRef(false);
  /** Where the pointer went down last. */
  const down = useRef<Point | null>(null);
  const waiting = useRef<Omit<PagePress, "pressed"> | null>(null);
  const { isDrawn } = options;

  const [presses] = useState((): PagePresses => ({
    letThrough: (press) => {
      isLetThrough.current = true;
      try {
        press();
      } finally {
        isLetThrough.current = false;
      }
    },
    press: (press) => {
      const page = region.current;
      const pressed = page && pressedOn(press.target, press.point, page);
      if (!pressed) return;
      const { isDrawn: isDrawnNow, isAsKept, onPress } = latest.current;
      if (isDrawnNow || isAsKept(pressed)) onPress({ ...press, pressed });
      else waiting.current = press;
    },
  }));

  useEffect(() => {
    const page = region.current;
    if (!page) return undefined;
    const onDown = ({ clientX: x, clientY: y }: PointerEvent): void => {
      down.current = { x, y };
    };
    const hasMoved = ({ x, y }: Point): boolean => down.current !== null && Math.hypot(x - down.current.x, y - down.current.y) > STILL;
    const onClick = (event: MouseEvent): void => {
      const { target } = event;
      if (isLetThrough.current || isOverScreen() || !(target instanceof Element)) return;
      const { isWritten, onOther } = latest.current;
      if (isWritten(target)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const point = { x: event.clientX, y: event.clientY };
      const isKey = isKeyPress(event);
      if (!isKey && isOnMoved(target) && hasMoved(point)) return;
      const pressed = pressedOn(target, point, page);
      waiting.current = null;
      if (!pressed || event.button !== 0 || (!isRepeatedPress(event) && !isPlainPress(event))) {
        onOther();
        return;
      }
      if (!isKey && endsChoosing(pressed)) return;
      event.preventDefault();
      event.stopPropagation();
      // The second of two quick presses is none: the first one opened what it landed on.
      if (isRepeatedPress(event)) return;
      presses.press({ target, point, isKey });
    };
    const listeners = new AbortController();
    const { signal } = listeners;
    page.addEventListener("pointerdown", onDown, { capture: true, signal });
    page.addEventListener("click", onClick, { capture: true, signal });
    return () => listeners.abort();
  }, [presses, region]);

  useEffect(() => {
    const page = region.current;
    const press = waiting.current;
    if (!isDrawn || !page || !press) return;
    waiting.current = null;
    // What was pressed may have been drawn again meanwhile, at the same place.
    const target = press.target.isConnected ? press.target : document.elementFromPoint(press.point.x, press.point.y);
    const pressed = target && page.contains(target) ? pressedOn(target, press.point, page) : undefined;
    if (target && pressed) latest.current.onPress({ ...press, target, pressed });
  }, [isDrawn, region]);

  return presses;
}
