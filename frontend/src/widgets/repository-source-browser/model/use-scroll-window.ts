"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

export interface ScrollWindow {
  scrollTop: number;
  /** Height of the part of the scroller that is on screen; 0 until it is measured. */
  height: number;
}

const AT_TOP: ScrollWindow = { scrollTop: 0, height: 0 };

/**
 * Where a scroller is and how tall it is, read at most once a frame: a scroll
 * fires many events between two paints, and only the last position matters.
 * The scroller goes back to the top whenever `resetKey` changes.
 */
export function useScrollWindow(scroller: RefObject<HTMLElement | null>, resetKey: unknown): { window: ScrollWindow; onScroll: () => void } {
  const [window, setWindow] = useState<ScrollWindow>(AT_TOP);
  const frame = useRef<number | undefined>(undefined);

  const read = useCallback(() => {
    frame.current = undefined;
    const element = scroller.current;
    if (!element) return;
    const next = { scrollTop: element.scrollTop, height: element.clientHeight };
    setWindow((current) => (current.scrollTop === next.scrollTop && current.height === next.height ? current : next));
  }, [scroller]);

  const onScroll = useCallback(() => {
    frame.current ??= requestAnimationFrame(read);
  }, [read]);

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return;
    element.scrollTop = 0;
    setWindow({ scrollTop: 0, height: element.clientHeight });
  }, [scroller, resetKey]);

  useEffect(() => {
    const element = scroller.current;
    if (!element || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(onScroll);
    observer.observe(element);
    return () => observer.disconnect();
  }, [scroller, onScroll]);

  useEffect(() => () => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
  }, []);

  return { window, onScroll };
}
