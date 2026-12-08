"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export const INITIAL_SCALE = 1;
export const MIN_SCALE = 0.25;
export const MAX_SCALE = 8;
export const ZOOM_STEP = 1.25;
/** A diagram is never opened smaller than this to be seen whole: below it the text is too small to read, so it scrolls. */
export const SMALLEST_WHOLE_SCALE = 0.5;
const KEYBOARD_SCROLL_PX = 48;
/** How far one press of a move button takes the diagram. */
export const PAN_STEP_PX = 96;
const WHEEL_ZOOM_SENSITIVITY = 0.0015;
const ORIGIN: Point = { x: 0, y: 0 };

/** `scale` brought within the limits. */
export function clampScale(scale: number): number {
  return Math.min(Math.max(scale, MIN_SCALE), MAX_SCALE);
}

/** The scale after zooming by `factor`, within the limits. */
export function zoomScale(scale: number, factor: number): number {
  return clampScale(scale * factor);
}

/** The scale typed as a percentage, with or without its sign, within the limits; null when the text is no number. */
export function scaleFromPercent(text: string): number | null {
  const digits = text.trim().replace(/%$/, "").trim().replace(",", ".");
  const percent = digits === "" ? Number.NaN : Number(digits);
  return Number.isFinite(percent) && percent > 0 ? clampScale(percent / 100) : null;
}

/** How a scale is shown and typed: a whole percentage. */
export function percentOf(scale: number): string {
  return `${Math.round(scale * 100)}%`;
}

/**
 * The scale at which a diagram of `size` is seen whole in `room`, never above
 * its own size nor too small to read. Without a measured room, as before the
 * first layout, it is the diagram's own size.
 */
export function fitScale(size: Size, room: Size): number {
  const measured = size.width > 0 && size.height > 0 && room.width > 0 && room.height > 0;
  if (!measured) return INITIAL_SCALE;
  return Math.max(SMALLEST_WHOLE_SCALE, Math.min(room.width / size.width, room.height / size.height, INITIAL_SCALE));
}

/**
 * The point of the diagram, in its own size, that is under `origin` (viewport
 * coordinates) while the viewport is scrolled to `scroll`. The drawing starts
 * at `start` inside what scrolls: the margin around it, and the room that
 * centers a diagram smaller than the viewport.
 */
export function pointUnder(scroll: Point, origin: Point, start: Point, scale: number): Point {
  return { x: (scroll.x + origin.x - start.x) / scale, y: (scroll.y + origin.y - start.y) / scale };
}

/** Scroll position that brings `point` of the diagram under `origin`, with the drawing at `scale` starting at `start`. */
export function scrollToPoint(point: Point, origin: Point, start: Point, scale: number): Point {
  return { x: point.x * scale + start.x - origin.x, y: point.y * scale + start.y - origin.y };
}

export const PAN_DIRECTIONS = ["up", "left", "right", "down"] as const;
export type PanDirection = (typeof PAN_DIRECTIONS)[number];

const PAN_DELTAS: Readonly<Record<PanDirection, Point>> = {
  up: { x: 0, y: -PAN_STEP_PX },
  left: { x: -PAN_STEP_PX, y: 0 },
  right: { x: PAN_STEP_PX, y: 0 },
  down: { x: 0, y: PAN_STEP_PX },
};

/** How far the viewport scrolls for one press of the button that moves it in `direction`. */
export function panDelta(direction: PanDirection): Point {
  return PAN_DELTAS[direction];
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

/** A point of the diagram to be kept under `origin` of the viewport. */
interface Anchor {
  point: Point;
  origin: Point;
}

/** Where the viewport is scrolled to once the diagram has its new size: the middle of the diagram, or a point kept in place. */
type ScrollTarget = Anchor | "center";

function pixels(value: string): number {
  return Number.parseFloat(value) || 0;
}

/** The margin kept around the diagram, which is the padding of its canvas. */
function marginOf(viewport: HTMLElement): { start: Point; total: Size } {
  const canvas = viewport.firstElementChild;
  if (!canvas) return { start: ORIGIN, total: { width: 0, height: 0 } };
  const style = getComputedStyle(canvas);
  const start = { x: pixels(style.paddingLeft), y: pixels(style.paddingTop) };
  return { start, total: { width: start.x + pixels(style.paddingRight), height: start.y + pixels(style.paddingBottom) } };
}

/** The room the viewport gives a diagram: its width and the tallest it can get, less the margin around the diagram. */
function roomOf(viewport: HTMLElement): Size {
  const style = getComputedStyle(viewport);
  const borders = pixels(style.borderTopWidth) + pixels(style.borderBottomWidth);
  const tallest = pixels(style.maxHeight) - borders || viewport.clientHeight;
  const { total } = marginOf(viewport);
  return { width: viewport.clientWidth - total.width, height: tallest - total.height };
}

/** Where the drawing starts inside what scrolls, as it is laid out now. */
function drawingStart(viewport: HTMLElement): Point {
  const canvas = viewport.firstElementChild;
  const margin = marginOf(viewport).start;
  if (!(canvas instanceof HTMLElement)) return margin;
  return { x: canvas.offsetLeft + margin.x, y: canvas.offsetTop + margin.y };
}

function scrollToTarget(viewport: HTMLElement, target: ScrollTarget, scale: number) {
  const position = target === "center"
    ? { x: (viewport.scrollWidth - viewport.clientWidth) / 2, y: (viewport.scrollHeight - viewport.clientHeight) / 2 }
    : scrollToPoint(target.point, target.origin, drawingStart(viewport), scale);
  viewport.scrollTo?.({ left: Math.max(0, position.x), top: Math.max(0, position.y) });
}

export interface PanZoom {
  scale: number;
  viewportRef: RefObject<HTMLDivElement | null>;
  zoomIn: () => void;
  zoomOut: () => void;
  /** Zooms to `scale`, brought within the limits, around the middle of the viewport. */
  zoomTo: (scale: number) => void;
  /** Moves the view one step in `direction`. */
  pan: (direction: PanDirection) => void;
  /** Shows the diagram whole and centered, at its own size when it fits. */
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
 * mouse or use the arrow keys to move, and Ctrl/⌘ + wheel, the buttons, a typed
 * percentage or the keyboard to zoom; touch screens scroll natively. A diagram
 * of `size` opens whole and centered, and stays so, as the viewport and the
 * diagram change, until it is zoomed.
 */
export function usePanZoom(size: Size | null = null): PanZoom {
  const [scale, setScale] = useState(INITIAL_SCALE);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef(INITIAL_SCALE);
  const drag = useRef<Point | null>(null);
  /** Where to scroll once the diagram has its new size. */
  const pendingScroll = useRef<ScrollTarget | null>(null);
  /** The diagram is shown whole, as it opens: it is fitted again when its size or the viewport's changes. */
  const whole = useRef(true);
  const sizeRef = useRef(size);
  const width = size?.width;
  const height = size?.height;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const target = pendingScroll.current;
    pendingScroll.current = null;
    if (viewport && target) scrollToTarget(viewport, target, scale);
  }, [scale]);

  const applyScale = useCallback((next: number, scroll: ScrollTarget) => {
    const viewport = viewportRef.current;
    if (next === scaleRef.current) {
      // Nothing is drawn again, so the viewport is scrolled now.
      if (viewport) scrollToTarget(viewport, scroll, next);
      return;
    }
    pendingScroll.current = scroll;
    scaleRef.current = next;
    setScale(next);
  }, []);

  const scaleTo = useCallback((next: number, origin?: Point) => {
    const viewport = viewportRef.current;
    const current = scaleRef.current;
    if (next === current) return;
    whole.current = false;
    // What is under the pointer, or in the middle of the viewport, stays there once the diagram has its new size.
    const kept = origin ?? { x: (viewport?.clientWidth ?? 0) / 2, y: (viewport?.clientHeight ?? 0) / 2 };
    const scroll = { x: viewport?.scrollLeft ?? 0, y: viewport?.scrollTop ?? 0 };
    const start = viewport ? drawingStart(viewport) : ORIGIN;
    applyScale(next, { point: pointUnder(scroll, kept, start, current), origin: kept });
  }, [applyScale]);

  const zoomAt = useCallback((factor: number, origin?: Point) => scaleTo(zoomScale(scaleRef.current, factor), origin), [scaleTo]);

  const reset = useCallback(() => {
    const viewport = viewportRef.current;
    const diagram = sizeRef.current;
    whole.current = true;
    applyScale(viewport && diagram ? fitScale(diagram, roomOf(viewport)) : INITIAL_SCALE, "center");
  }, [applyScale]);

  // A diagram that is still shown whole is fitted to its new size.
  useLayoutEffect(() => {
    sizeRef.current = width && height ? { width, height } : null;
    if (sizeRef.current && whole.current) reset();
  }, [width, height, reset]);

  // And to the new width of the viewport, as when the window or the device is turned.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || typeof ResizeObserver === "undefined") return undefined;
    let seen = viewport.clientWidth;
    const observer = new ResizeObserver(() => {
      if (viewport.clientWidth === seen) return;
      seen = viewport.clientWidth;
      if (whole.current) reset();
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [reset]);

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
    zoomTo: (next) => scaleTo(clampScale(next)),
    pan: (direction) => {
      const delta = panDelta(direction);
      viewportRef.current?.scrollBy?.({ left: delta.x, top: delta.y });
    },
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
