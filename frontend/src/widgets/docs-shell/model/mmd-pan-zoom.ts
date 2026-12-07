"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

export interface DiagramView {
  scale: number;
  x: number;
  y: number;
}

export interface Point {
  x: number;
  y: number;
}

export const INITIAL_VIEW: DiagramView = { scale: 1, x: 0, y: 0 };
export const MIN_SCALE = 0.25;
export const MAX_SCALE = 8;
export const ZOOM_STEP = 1.25;
const KEYBOARD_PAN_PX = 48;
const WHEEL_ZOOM_SENSITIVITY = 0.0015;

function clampScale(scale: number): number {
  return Math.min(Math.max(scale, MIN_SCALE), MAX_SCALE);
}

/** Zooms by `factor` keeping the point under `origin` (viewport coordinates) in place. */
export function zoomView(view: DiagramView, factor: number, origin: Point): DiagramView {
  const scale = clampScale(view.scale * factor);
  const ratio = scale / view.scale;
  return { scale, x: origin.x - (origin.x - view.x) * ratio, y: origin.y - (origin.y - view.y) * ratio };
}

export function panView(view: DiagramView, delta: Point): DiagramView {
  return { ...view, x: view.x + delta.x, y: view.y + delta.y };
}

const KEY_ACTIONS: Readonly<Record<string, (view: DiagramView, center: Point) => DiagramView>> = {
  "+": (view, center) => zoomView(view, ZOOM_STEP, center),
  "=": (view, center) => zoomView(view, ZOOM_STEP, center),
  "-": (view, center) => zoomView(view, 1 / ZOOM_STEP, center),
  "0": () => INITIAL_VIEW,
  ArrowLeft: (view) => panView(view, { x: KEYBOARD_PAN_PX, y: 0 }),
  ArrowRight: (view) => panView(view, { x: -KEYBOARD_PAN_PX, y: 0 }),
  ArrowUp: (view) => panView(view, { x: 0, y: KEYBOARD_PAN_PX }),
  ArrowDown: (view) => panView(view, { x: 0, y: -KEYBOARD_PAN_PX }),
};

/** The view a key press leads to, or `undefined` when the key does nothing here. */
export function viewForKey(view: DiagramView, key: string, center: Point): DiagramView | undefined {
  return KEY_ACTIONS[key]?.(view, center);
}

export interface PanZoom {
  view: DiagramView;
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

/** Drag to move, Ctrl/⌘ + wheel or the buttons to zoom, and the keyboard for both. */
export function usePanZoom(): PanZoom {
  const [view, setView] = useState<DiagramView>(INITIAL_VIEW);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<Point | null>(null);

  const center = useCallback((): Point => {
    const bounds = viewportRef.current?.getBoundingClientRect();
    return { x: (bounds?.width ?? 0) / 2, y: (bounds?.height ?? 0) / 2 };
  }, []);

  // The wheel listener must be able to cancel the page zoom, which React's passive listener cannot.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const bounds = viewport.getBoundingClientRect();
      const origin = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      setView((current) => zoomView(current, Math.exp(-event.deltaY * WHEEL_ZOOM_SENSITIVITY), origin));
    };
    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, []);

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return {
    view,
    viewportRef,
    zoomIn: () => setView((current) => zoomView(current, ZOOM_STEP, center())),
    zoomOut: () => setView((current) => zoomView(current, 1 / ZOOM_STEP, center())),
    reset: () => setView(INITIAL_VIEW),
    handlers: {
      onPointerDown: (event) => {
        if (event.button !== 0) return;
        drag.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      },
      onPointerMove: (event) => {
        const last = drag.current;
        if (!last) return;
        drag.current = { x: event.clientX, y: event.clientY };
        setView((current) => panView(current, { x: event.clientX - last.x, y: event.clientY - last.y }));
      },
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onKeyDown: (event) => {
        const next = viewForKey(view, event.key, center());
        if (!next) return;
        event.preventDefault();
        setView(next);
      },
    },
  };
}
