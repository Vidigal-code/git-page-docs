"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export interface Point {
  x: number;
  y: number;
}

export const INITIAL_SCALE = 1;
export const MIN_SCALE = 0.25;
export const MAX_SCALE = 8;
export const ZOOM_STEP = 1.25;
const KEYBOARD_SCROLL_PX = 48;
const WHEEL_ZOOM_SENSITIVITY = 0.0015;
const ORIGIN: Point = { x: 0, y: 0 };

/** The scale after zooming by `factor`, within the limits. */
export function zoomScale(scale: number, factor: number): number {
  return Math.min(Math.max(scale * factor, MIN_SCALE), MAX_SCALE);
}

/** Scroll position that keeps the point under `origin` (viewport coordinates) in place when the diagram grows by `ratio`. */
export function scrollAfterZoom(scroll: Point, origin: Point, ratio: number): Point {
  return { x: (scroll.x + origin.x) * ratio - origin.x, y: (scroll.y + origin.y) * ratio - origin.y };
}

export type KeyAction =
  | { type: "zoom"; factor: number }
  | { type: "scroll"; delta: Point }
  | { type: "reset" };

const KEY_ACTIONS: Readonly<Record<string, KeyAction>> = {
  "+": { type: "zoom", factor: ZOOM_STEP },
  "=": { type: "zoom", factor: ZOOM_STEP },
  "-": { type: "zoom", factor: 1 / ZOOM_STEP },
  "0": { type: "reset" },
  ArrowLeft: { type: "scroll", delta: { x: -KEYBOARD_SCROLL_PX, y: 0 } },
  ArrowRight: { type: "scroll", delta: { x: KEYBOARD_SCROLL_PX, y: 0 } },
  ArrowUp: { type: "scroll", delta: { x: 0, y: -KEYBOARD_SCROLL_PX } },
  ArrowDown: { type: "scroll", delta: { x: 0, y: KEYBOARD_SCROLL_PX } },
};

/** What a key press does in the viewport, or `undefined` when the key does nothing here. */
export function actionForKey(key: string): KeyAction | undefined {
  return KEY_ACTIONS[key];
}

export interface PanZoom {
  scale: number;
  viewportRef: RefObject<HTMLDivElement | null>;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  handlers: {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  };
}

/**
 * The diagram scrolls inside its viewport in both directions. Drag with the
 * mouse or use the arrow keys to move, and Ctrl/⌘ + wheel, the buttons or the
 * keyboard to zoom; touch screens scroll natively.
 */
export function usePanZoom(): PanZoom {
  const [scale, setScale] = useState(INITIAL_SCALE);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef(INITIAL_SCALE);
  const drag = useRef<Point | null>(null);
  /** Scroll position to apply once the diagram has its new size. */
  const pendingScroll = useRef<Point | null>(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const target = pendingScroll.current;
    pendingScroll.current = null;
    if (viewport && target) viewport.scrollTo({ left: target.x, top: target.y });
  }, [scale]);

  const applyScale = useCallback((next: number, scroll: Point) => {
    pendingScroll.current = scroll;
    scaleRef.current = next;
    setScale(next);
  }, []);

  const zoomAt = useCallback((factor: number, origin?: Point) => {
    const viewport = viewportRef.current;
    const current = scaleRef.current;
    const next = zoomScale(current, factor);
    if (next === current) return;
    const center = origin ?? { x: (viewport?.clientWidth ?? 0) / 2, y: (viewport?.clientHeight ?? 0) / 2 };
    const scroll = { x: viewport?.scrollLeft ?? 0, y: viewport?.scrollTop ?? 0 };
    applyScale(next, scrollAfterZoom(scroll, center, next / current));
  }, [applyScale]);

  const reset = useCallback(() => applyScale(INITIAL_SCALE, ORIGIN), [applyScale]);

  // The wheel listener must be able to cancel the page zoom, which React's passive listener cannot.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const bounds = viewport.getBoundingClientRect();
      zoomAt(Math.exp(-event.deltaY * WHEEL_ZOOM_SENSITIVITY), { x: event.clientX - bounds.left, y: event.clientY - bounds.top });
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const runKeyAction = (action: KeyAction) => {
    if (action.type === "zoom") zoomAt(action.factor);
    else if (action.type === "reset") reset();
    else viewportRef.current?.scrollBy({ left: action.delta.x, top: action.delta.y });
  };

  return {
    scale,
    viewportRef,
    zoomIn: () => zoomAt(ZOOM_STEP),
    zoomOut: () => zoomAt(1 / ZOOM_STEP),
    reset,
    handlers: {
      onPointerDown: (event) => {
        // Touch and pen scroll the viewport natively.
        if (event.button !== 0 || event.pointerType !== "mouse") return;
        drag.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      },
      onPointerMove: (event) => {
        const last = drag.current;
        if (!last) return;
        drag.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.scrollBy({ left: last.x - event.clientX, top: last.y - event.clientY });
      },
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onKeyDown: (event) => {
        const action = actionForKey(event.key);
        if (!action) return;
        event.preventDefault();
        runKeyAction(action);
      },
    },
  };
}
