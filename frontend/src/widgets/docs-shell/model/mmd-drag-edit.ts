import { addNode, connectNodes, type FlowShape, type Flowchart } from "./mmd-flowchart";
import { findNodeElements } from "./mmd-highlight";

/** A part of the drawn flowchart the reader can pick: a block or a group. */
export interface DiagramTarget {
  kind: "node" | "group";
  id: string;
}

/** What is being dragged: a block of the diagram or a shape of the palette. */
export type DragOrigin = { kind: "node"; id: string } | { kind: "shape"; shape: FlowShape };

/** Attribute marking the drawn elements of the selected block or group. */
export const SELECTED_ATTRIBUTE = "data-mmd-selected";
/** Attribute marking the block or group a drag would be dropped on. */
export const DROP_ATTRIBUTE = "data-mmd-drop";

/** How a group is drawn: as a frame around its blocks, or as a block of its own while it has none. */
const GROUP_SELECTOR = "g.cluster, g.node";

function isGroupElement(element: Element, id: string): boolean {
  return element.id === id || element.id.endsWith(`-${id}`) || element.getAttribute("data-id") === id;
}

/** The drawn elements of a block or of a group. */
export function findTargetElements(root: Element, target: DiagramTarget): Element[] {
  if (target.kind === "node") return findNodeElements(root, target.id);
  return Array.from(root.querySelectorAll(GROUP_SELECTOR)).filter((element) => isGroupElement(element, target.id));
}

/** The block or group of `chart` that `element` belongs to in the drawn diagram; blocks win over the group around them. */
export function targetAt(root: Element, chart: Flowchart, element: Element | null): DiagramTarget | null {
  if (!element || !root.contains(element)) return null;
  const node = chart.nodes.find((item) => findNodeElements(root, item.id).some((drawn) => drawn.contains(element)));
  if (node) return { kind: "node", id: node.id };
  const drawn = element.closest(GROUP_SELECTOR);
  const group = drawn && chart.groups.find((item) => isGroupElement(drawn, item.id));
  return group ? { kind: "group", id: group.id } : null;
}

/** A drag that ended on the diagram. */
export interface Drop {
  origin: DragOrigin;
  /** What it was dropped on; null for the empty area. */
  target: DiagramTarget | null;
  /** Text of the block the drop may create. */
  label: string;
}

export interface DropResult {
  chart: Flowchart;
  /** Id of the block the drop created. */
  created?: string;
}

/**
 * The flowchart after the drop. A block dropped on another is connected to
 * it, and anywhere else it gets a new connected block; a shape becomes a new
 * block, connected to the block it is dropped on. Null when the drop changes
 * nothing.
 */
export function applyDrop(chart: Flowchart, { origin, target, label }: Drop): DropResult | null {
  if (origin.kind === "node" && target?.kind === "node") {
    const connected = origin.id === target.id ? chart : connectNodes(chart, origin.id, target.id);
    return connected === chart ? null : { chart: connected };
  }
  const anchor = origin.kind === "node" ? origin.id : undefined;
  const from = anchor ?? (target?.kind === "node" ? target.id : undefined);
  const group = target?.kind === "group" ? target.id : chart.nodes.find((node) => node.id === target?.id)?.group;
  const withNode = addNode(chart, label, { shape: origin.kind === "shape" ? origin.shape : undefined, group });
  const created = withNode.nodes.at(-1)?.id;
  if (!created) return null;
  return { chart: from ? connectNodes(withNode, from, created) : withNode, created };
}
