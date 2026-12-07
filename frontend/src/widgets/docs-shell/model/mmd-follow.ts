import type { Point } from "./mmd-pan-zoom";

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Size {
  width: number;
  height: number;
}

/** The smallest box around `boxes`; undefined when there is none. */
export function unionBox(boxes: readonly Box[]): Box | undefined {
  if (boxes.length === 0) return undefined;
  const left = Math.min(...boxes.map((box) => box.left));
  const top = Math.min(...boxes.map((box) => box.top));
  const right = Math.max(...boxes.map((box) => box.left + box.width));
  const bottom = Math.max(...boxes.map((box) => box.top + box.height));
  return { left, top, width: right - left, height: bottom - top };
}

/**
 * Scroll position that puts `target` in the middle of the viewport. `target`
 * is measured from the top left corner of the viewport as it is scrolled now.
 */
export function centerScroll(scroll: Point, viewport: Size, target: Box): Point {
  return {
    x: Math.max(0, scroll.x + target.left + target.width / 2 - viewport.width / 2),
    y: Math.max(0, scroll.y + target.top + target.height / 2 - viewport.height / 2),
  };
}

function prefersReducedMotion(): boolean {
  return typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Scrolls the viewport so the given parts of the diagram are in its middle; back to the start when there are none. */
export function followElements(viewport: HTMLElement, elements: readonly Element[]): void {
  const frame = viewport.getBoundingClientRect();
  const target = unionBox(elements.map((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { left: left - frame.left, top: top - frame.top, width, height };
  }));
  const next = target
    ? centerScroll({ x: viewport.scrollLeft, y: viewport.scrollTop }, { width: viewport.clientWidth, height: viewport.clientHeight }, target)
    : { x: 0, y: 0 };
  viewport.scrollTo?.({ left: next.x, top: next.y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
