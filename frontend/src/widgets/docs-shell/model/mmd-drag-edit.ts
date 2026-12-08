import { addNode, connectNodes, removeEdge, removeGroup, removeNode, type FlowShape, type Flowchart } from "./mmd-flowchart";
import { EDGE_SEPARATOR, drawnDataId, findEdgeElements, findEdgeLabelElements, findNodeElements } from "./mmd-highlight";

/** A block or a group of the drawn flowchart: what a drag can be dropped on. */
export interface BlockTarget {
  kind: "node" | "group";
  id: string;
}

/** A connection of the drawn flowchart, by its place in the list of connections. */
export interface EdgeTarget {
  kind: "edge";
  index: number;
}

/** A part of the drawn flowchart the reader can pick. */
export type DiagramTarget = BlockTarget | EdgeTarget;

/** What is being dragged: a block of the diagram or a shape of the palette. */
export type DragOrigin = { kind: "node"; id: string } | { kind: "shape"; shape: FlowShape };

/** Attribute marking the drawn elements of what is selected. */
export const SELECTED_ATTRIBUTE = "data-mmd-selected";
/** Attribute marking the block or group a drag would be dropped on. */
export const DROP_ATTRIBUTE = "data-mmd-drop";

/** How a group is drawn: as a frame around its blocks, or as a block of its own while it has none. */
const GROUP_SELECTOR = "g.cluster, g.node";

function isGroupElement(element: Element, id: string): boolean {
  return element.id === id || element.id.endsWith(`-${id}`) || drawnDataId(element) === id;
}

/** The drawn elements of a block or of a group. */
export function findTargetElements(root: Element, target: BlockTarget): Element[] {
  if (target.kind === "node") return findNodeElements(root, target.id);
  return Array.from(root.querySelectorAll(GROUP_SELECTOR)).filter((element) => isGroupElement(element, target.id));
}

/** The number the renderer gives to a connection that comes after `earlier` others between the same two blocks: 0, then 2, 3 and so on. */
function linkNumber(earlier: number): number {
  return earlier === 0 ? 0 : earlier + 1;
}

/** The drawn line and text of the connection at `index`; the renderer numbers the connections between the same two blocks. */
function findEdgeTargetElements(root: Element, chart: Flowchart, index: number): Element[] {
  const edge = chart.edges[index];
  if (!edge) return [];
  const earlier = chart.edges.slice(0, index).filter((item) => item.from === edge.from && item.to === edge.to).length;
  const numbered = new RegExp(`[_-]${linkNumber(earlier)}$`);
  const name = `${edge.from}${EDGE_SEPARATOR}${edge.to}`;
  return [...findEdgeElements(root, name), ...findEdgeLabelElements(root, name)]
    .filter((element) => numbered.test(element.id || drawnDataId(element)));
}

/** The drawn elements of a block, of a group or of a connection. */
export function findSelectionElements(root: Element, chart: Flowchart, target: DiagramTarget): Element[] {
  return target.kind === "edge" ? findEdgeTargetElements(root, chart, target.index) : findTargetElements(root, target);
}

/** The block or group of `chart` that `element` belongs to in the drawn diagram; blocks win over the group around them. */
export function blockAt(root: Element, chart: Flowchart, element: Element | null): BlockTarget | null {
  if (!element || !root.contains(element)) return null;
  const node = chart.nodes.find((item) => findNodeElements(root, item.id).some((drawn) => drawn.contains(element)));
  if (node) return { kind: "node", id: node.id };
  const drawn = element.closest(GROUP_SELECTOR);
  const group = drawn && chart.groups.find((item) => isGroupElement(drawn, item.id));
  return group ? { kind: "group", id: group.id } : null;
}

/** What `element` belongs to in the drawn diagram: a block, a group or, outside both, a connection. */
export function targetAt(root: Element, chart: Flowchart, element: Element | null): DiagramTarget | null {
  const block = blockAt(root, chart, element);
  if (block || !element || !root.contains(element)) return block;
  const index = chart.edges.findIndex((_edge, position) => findEdgeTargetElements(root, chart, position).some((drawn) => drawn.contains(element)));
  return index < 0 ? null : { kind: "edge", index };
}

/** The flowchart without the block, the group or the connection. */
export function removeTarget(chart: Flowchart, target: DiagramTarget): Flowchart {
  if (target.kind === "edge") return removeEdge(chart, target.index);
  return target.kind === "node" ? removeNode(chart, target.id) : removeGroup(chart, target.id);
}

/** A drag that ended on the diagram. */
export interface Drop {
  origin: DragOrigin;
  /** What it was dropped on; null for the empty area. */
  target: BlockTarget | null;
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
