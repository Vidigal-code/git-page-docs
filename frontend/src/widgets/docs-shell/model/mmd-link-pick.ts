import type { Point } from "./mmd-pan-zoom";

const LINK_SELECTOR = "path.flowchart-link";
/** How far apart, along a connection, its distance to the pointer is measured. */
const SAMPLE_STEP = 4;

/** A drawn line that can be measured; the page has no layout where it cannot. */
function isMeasurable(element: Element): element is SVGPathElement {
  return "getTotalLength" in element && "getScreenCTM" in element;
}

/** Distance, in screen pixels, from `point` to the nearest measured point of the line. */
function distanceTo(link: SVGPathElement, point: Point): number {
  const matrix = link.getScreenCTM();
  if (!matrix) return Number.POSITIVE_INFINITY;
  const local = new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse());
  const length = link.getTotalLength();
  let nearest = Number.POSITIVE_INFINITY;
  for (let at = 0; at <= length; at += SAMPLE_STEP) {
    const sample = link.getPointAtLength(at);
    nearest = Math.min(nearest, Math.hypot(sample.x - local.x, sample.y - local.y));
  }
  return nearest * Math.hypot(matrix.a, matrix.b);
}

/**
 * The connection line drawn nearest to `point` (screen coordinates), no
 * farther than `reach` pixels: connections are thin, so a press beside one
 * still picks it. Null when none is that close.
 */
export function linkNear(root: Element, point: Point, reach: number): Element | null {
  let found: Element | null = null;
  let nearest = reach;
  for (const link of root.querySelectorAll(LINK_SELECTOR)) {
    const distance = isMeasurable(link) ? distanceTo(link, point) : Number.POSITIVE_INFINITY;
    if (distance <= nearest) {
      found = link;
      nearest = distance;
    }
  }
  return found;
}
