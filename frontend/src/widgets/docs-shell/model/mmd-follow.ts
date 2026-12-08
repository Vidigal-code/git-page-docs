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

/**
 * What the viewport centers on so a step is seen whole: everything the step
 * marks when that fits in the viewport, otherwise the blocks it arrives at,
 * and when not even those fit together, the last of them.
 */
export function followTarget(viewport: Size, parts: readonly Box[], arrival: readonly Box[]): Box | undefined {
  const fits = (box: Box | undefined): box is Box => box !== undefined && box.width <= viewport.width && box.height <= viewport.height;
  const whole = unionBox(parts);
  if (fits(whole)) return whole;
  const blocks = unionBox(arrival);
  return fits(blocks) ? blocks : arrival.at(-1) ?? whole;
}

function prefersReducedMotion(): boolean {
  return typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Scrolls the viewport so the given parts of the diagram are in its middle;
 * back to the start when there are none. `arrival` names the blocks among
 * them that must stay in sight when the parts do not all fit.
 */
export function followElements(viewport: HTMLElement, elements: readonly Element[], arrival: readonly Element[] = []): void {
  const frame = viewport.getBoundingClientRect();
  const boxOf = (element: Element): Box => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { left: left - frame.left, top: top - frame.top, width, height };
  };
  const size = { width: viewport.clientWidth, height: viewport.clientHeight };
  const target = followTarget(size, elements.map(boxOf), arrival.map(boxOf));
  const next = target ? centerScroll({ x: viewport.scrollLeft, y: viewport.scrollTop }, size, target) : { x: 0, y: 0 };
  viewport.scrollTo?.({ left: next.x, top: next.y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
