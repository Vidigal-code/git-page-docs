import type { MermaidNodeDetail } from "@/entities/docs";
import { findNodeElements } from "./mmd-highlight";

/** Marks a node that has more to tell; holds the id of the node as written in the diagram source. */
export const DETAIL_ATTRIBUTE = "data-mmd-detail";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const MARK_RADIUS = 10;
/** Around the mark, unseen: the room a finger needs to hit it. */
const TOUCH_RADIUS = 18;
/** Marks the unseen circle that only takes the press. */
const DETAIL_TOUCH_ATTRIBUTE = "data-mmd-detail-touch";
const MARK_SYMBOL = "?";
const OPEN_KEYS: ReadonlySet<string> = new Set(["Enter", " "]);

/** What the panel shows for one node. */
export interface OpenNodeDetail {
  node: string;
  title: string;
  text: string;
}

interface DetailMarkOptions {
  /** Accessible name of a mark, completed with the title of its node. */
  openLabel: string;
  onOpen: (detail: OpenNodeDetail) => void;
}

interface Corner {
  x: number;
  y: number;
}

function svgElement<K extends keyof SVGElementTagNameMap>(name: K, attributes: Readonly<Record<string, string>>): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NAMESPACE, name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
  return element;
}

/** A decision and the other shapes with slanted sides are drawn as a polygon, which leaves the corners of its box empty. */
function hasSlantedSides(element: Element): boolean {
  return element.querySelector("polygon") !== null && element.querySelector("rect") === null;
}

/**
 * Where the mark sits: on the top right corner of the drawn node, or halfway
 * along the top right side of a shape with slanted sides, so it touches the
 * outline. The origin where the browser cannot measure.
 */
function markPosition(element: Element): Corner {
  if (!(element instanceof SVGGraphicsElement) || typeof element.getBBox !== "function") return { x: 0, y: 0 };
  const box = element.getBBox();
  if (hasSlantedSides(element)) return { x: box.x + box.width * 0.75, y: box.y + box.height * 0.25 };
  return { x: box.x + box.width, y: box.y };
}

/** The heading of a node: the one written for it, the text drawn in the node, or its id. */
function detailTitle(detail: MermaidNodeDetail, element: Element): string {
  return detail.title ?? (element.textContent?.trim() || detail.node);
}

function createMark(element: Element, opened: OpenNodeDetail, { openLabel, onOpen }: DetailMarkOptions): SVGGElement {
  const corner = markPosition(element);
  const name = `${openLabel}: ${opened.title}`;
  const mark = svgElement("g", {
    [DETAIL_ATTRIBUTE]: opened.node,
    role: "button",
    tabindex: "0",
    "aria-label": name,
    transform: `translate(${corner.x} ${corner.y})`,
  });
  const tooltip = svgElement("title", {});
  tooltip.textContent = name;
  const symbol = svgElement("text", { "text-anchor": "middle", "dominant-baseline": "central", "aria-hidden": "true" });
  symbol.textContent = MARK_SYMBOL;
  mark.append(tooltip, svgElement("circle", { r: String(TOUCH_RADIUS), [DETAIL_TOUCH_ATTRIBUTE]: "" }), svgElement("circle", { r: String(MARK_RADIUS) }), symbol);

  // A press on the mark is not the start of a drag of the diagram.
  mark.addEventListener("pointerdown", (event) => event.stopPropagation());
  mark.addEventListener("click", (event) => {
    event.stopPropagation();
    onOpen(opened);
  });
  mark.addEventListener("keydown", (event) => {
    if (!OPEN_KEYS.has(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    onOpen(opened);
  });
  return mark;
}

/**
 * Gives every node that has a detail a mark that opens it. A detail whose node
 * is not in the diagram gets none. Returns the function that removes the marks.
 */
export function mountNodeDetailMarks(svg: SVGSVGElement, details: readonly MermaidNodeDetail[], options: DetailMarkOptions): () => void {
  const marks = details.flatMap((detail) => {
    const element = findNodeElements(svg, detail.node)[0];
    if (!element) return [];
    const mark = createMark(element, { node: detail.node, title: detailTitle(detail, element), text: detail.text }, options);
    // Inside the group of the node the mark moves with it; a node drawn as one shape gets it beside itself.
    const host = element instanceof SVGGElement ? element : element.parentNode;
    host?.appendChild(mark);
    return [mark];
  });
  return () => marks.forEach((mark) => mark.remove());
}

/** The diagram as a file: the marks belong to the page, not to the drawing. */
export function serializeDiagram(svg: SVGSVGElement): string {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.querySelectorAll(`[${DETAIL_ATTRIBUTE}]`).forEach((mark) => mark.remove());
  return new XMLSerializer().serializeToString(copy);
}
