"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { DROP_ATTRIBUTE, SELECTED_ATTRIBUTE, applyDrop, findTargetElements, targetAt, type DiagramTarget, type DragOrigin } from "./mmd-drag-edit";
import { parseFlowchart, removeGroup, removeNode, serializeFlowchart, type FlowShape, type Flowchart } from "./mmd-flowchart";
import type { Point } from "./mmd-pan-zoom";

/** How far the pointer travels before a press becomes a drag. */
const DRAG_THRESHOLD_PX = 5;

export interface DiagramSelection extends DiagramTarget {
  /** The text of the selection takes the focus: it was just created or double-clicked. */
  rename?: boolean;
}

interface DragEditOptions {
  /** The diagram takes presses and drags to be edited. */
  active: boolean;
  source: string;
  /** The drawn diagram. */
  svg: SVGSVGElement | null;
  viewportRef: RefObject<HTMLDivElement | null>;
  /** Text of a block created by a drop. */
  newBlockLabel: string;
  onChange: (source: string) => void;
}

export interface MmdDragEdit {
  /** The flowchart being edited; null when the source is not one the editor covers. */
  chart: Flowchart | null;
  selection: DiagramSelection | null;
  select: (selection: DiagramSelection | null) => void;
  /** Line drawn from a block to the pointer while it is dragged. */
  connectorRef: RefObject<SVGLineElement | null>;
  /** Label that follows the pointer while a shape is dragged. */
  ghostRef: RefObject<HTMLDivElement | null>;
  /** Starts dragging a shape of the palette towards the diagram. */
  startShapeDrag: (shape: FlowShape, name: string, start: Point) => void;
  /** Adds a block of the shape outside any group; a click of the pointer that ends a drag adds nothing. */
  addShape: (shape: FlowShape, byPointer: boolean) => void;
  /** Removes the selected block or group; false when nothing is selected. */
  removeSelection: () => boolean;
}

function distance(from: Point, to: Point): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

function pointOf(event: MouseEvent): Point {
  return { x: event.clientX, y: event.clientY };
}

/** The element under the pointer; where the page has no layout, the one the event was sent to. */
function elementUnder(event: MouseEvent): Element | null {
  const found = typeof document.elementFromPoint === "function" ? document.elementFromPoint(event.clientX, event.clientY) : null;
  return found ?? (event.target instanceof Element ? event.target : null);
}

function clearMarks(root: Element | null, attribute: string): void {
  for (const element of root?.querySelectorAll(`[${attribute}]`) ?? []) element.removeAttribute(attribute);
}

function mark(root: Element | null, target: DiagramTarget | null, attribute: string): void {
  clearMarks(root, attribute);
  if (!root || !target) return;
  for (const element of findTargetElements(root, target)) element.setAttribute(attribute, "");
}

function selectionExists(chart: Flowchart | null, selection: DiagramSelection | null): boolean {
  if (!chart || !selection) return false;
  const items = selection.kind === "node" ? chart.nodes : chart.groups;
  return items.some((item) => item.id === selection.id);
}

/**
 * Editing of a flowchart on its own drawing. A block dragged onto another is
 * connected to it, and dragged anywhere else it gets a new connected block; a
 * shape dragged from the palette becomes a block where it is dropped. A press
 * selects the block or the group under it.
 */
export function useMmdDragEdit(options: DragEditOptions): MmdDragEdit {
  const { active, source, svg, viewportRef } = options;
  const chart = useMemo(() => parseFlowchart(source), [source]);
  const [picked, setPicked] = useState<DiagramSelection | null>(null);
  const selection = selectionExists(chart, picked) ? picked : null;
  const connectorRef = useRef<SVGLineElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  /** Ends the drag in progress without dropping. */
  const cancelDrag = useRef<(() => void) | null>(null);
  /** The last press became a drag: the click that follows it selects and adds nothing. */
  const dragged = useRef(false);
  /** What the handlers read: always the values of the last render. */
  const latest = useRef({ ...options, chart });
  useEffect(() => {
    latest.current = { ...options, chart };
  });

  const publish = useCallback((next: Flowchart, created?: string) => {
    latest.current.onChange(serializeFlowchart(next));
    if (created) setPicked({ kind: "node", id: created, rename: true });
  }, []);

  const beginDrag = useCallback((origin: DragOrigin, start: Point, ghostText?: string) => {
    cancelDrag.current?.();
    dragged.current = false;
    let moved = false;

    const targetUnder = (event: PointerEvent): { inside: boolean; target: DiagramTarget | null } => {
      const current = latest.current;
      const element = elementUnder(event);
      const inside = Boolean(element && current.viewportRef.current?.contains(element));
      return { inside, target: inside && current.svg && current.chart ? targetAt(current.svg, current.chart, element) : null };
    };

    const drawConnector = (event: PointerEvent) => {
      const line = connectorRef.current;
      const frame = line?.ownerSVGElement?.getBoundingClientRect();
      const drawn = origin.kind === "node" && latest.current.svg ? findTargetElements(latest.current.svg, origin)[0] : undefined;
      if (!line || !frame || !drawn) return;
      const box = drawn.getBoundingClientRect();
      line.setAttribute("x1", String(box.left + box.width / 2 - frame.left));
      line.setAttribute("y1", String(box.top + box.height / 2 - frame.top));
      line.setAttribute("x2", String(event.clientX - frame.left));
      line.setAttribute("y2", String(event.clientY - frame.top));
      line.setAttribute("data-active", "");
    };

    const drawGhost = (event: PointerEvent) => {
      const ghost = ghostRef.current;
      // Placed from the corner of the box that positions it.
      const frame = ghost?.offsetParent?.getBoundingClientRect();
      if (!ghost || !frame || ghostText === undefined) return;
      ghost.textContent = ghostText;
      ghost.style.transform = `translate(${event.clientX - frame.left}px, ${event.clientY - frame.top}px)`;
      ghost.dataset.active = "";
    };

    const stop = () => {
      globalThis.removeEventListener("pointermove", onMove);
      globalThis.removeEventListener("pointerup", onUp);
      globalThis.removeEventListener("pointercancel", stop);
      globalThis.removeEventListener("keydown", onKey);
      cancelDrag.current = null;
      connectorRef.current?.removeAttribute("data-active");
      if (ghostRef.current) delete ghostRef.current.dataset.active;
      clearMarks(latest.current.svg, DROP_ATTRIBUTE);
    };

    const onMove = (event: PointerEvent) => {
      // Not "below the threshold": a pointer without coordinates never starts a drag.
      if (!moved && !(distance(start, pointOf(event)) >= DRAG_THRESHOLD_PX)) return;
      moved = true;
      dragged.current = true;
      mark(latest.current.svg, targetUnder(event).target, DROP_ATTRIBUTE);
      drawConnector(event);
      drawGhost(event);
    };

    const onUp = (event: PointerEvent) => {
      stop();
      if (!moved) {
        if (origin.kind === "node") setPicked({ kind: "node", id: origin.id });
        return;
      }
      const { inside, target } = targetUnder(event);
      const current = latest.current;
      const drop = inside && current.chart ? applyDrop(current.chart, { origin, target, label: current.newBlockLabel }) : null;
      if (drop) publish(drop.chart, drop.created);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") stop();
    };

    globalThis.addEventListener("pointermove", onMove);
    globalThis.addEventListener("pointerup", onUp);
    globalThis.addEventListener("pointercancel", stop);
    globalThis.addEventListener("keydown", onKey);
    cancelDrag.current = stop;
  }, [publish]);

  // Presses on the drawing: a block starts a drag before the viewport would pan; anything else is left to the viewport.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!active || !viewport) return undefined;
    let press: Point | null = null;
    /** The press began on a block: its drag selects or drops, and the click that follows adds nothing. */
    let pressedBlock = false;

    const targetOf = (event: MouseEvent): DiagramTarget | null => {
      const current = latest.current;
      return current.svg && current.chart ? targetAt(current.svg, current.chart, elementUnder(event)) : null;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragged.current = false;
      press = pointOf(event);
      const target = targetOf(event);
      pressedBlock = target?.kind === "node";
      if (target?.kind !== "node") return;
      event.stopPropagation();
      event.preventDefault();
      viewport.focus({ preventScroll: true });
      beginDrag({ kind: "node", id: target.id }, press);
    };

    const onClick = (event: MouseEvent) => {
      const panned = press !== null && distance(press, pointOf(event)) >= DRAG_THRESHOLD_PX;
      if (pressedBlock || dragged.current || panned) return;
      setPicked(targetOf(event));
    };

    const onDoubleClick = (event: MouseEvent) => {
      const target = targetOf(event);
      if (target) setPicked({ ...target, rename: true });
    };

    // The viewport captures the pointer to pan, so the clicks that follow are sent to it, not to the drawing.
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("click", onClick);
    viewport.addEventListener("dblclick", onDoubleClick);
    return () => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("click", onClick);
      viewport.removeEventListener("dblclick", onDoubleClick);
      cancelDrag.current?.();
    };
  }, [active, viewportRef, beginDrag]);

  // The selection is marked on every new drawing, and only while the diagram is being edited.
  useEffect(() => {
    mark(svg, active ? selection : null, SELECTED_ATTRIBUTE);
  }, [svg, active, selection]);

  return {
    chart,
    selection,
    select: setPicked,
    connectorRef,
    ghostRef,
    startShapeDrag: (shape, name, start) => beginDrag({ kind: "shape", shape }, start, name),
    addShape: (shape, byPointer) => {
      if (byPointer && dragged.current) return;
      const drop = chart && applyDrop(chart, { origin: { kind: "shape", shape }, target: null, label: options.newBlockLabel });
      if (drop) publish(drop.chart, drop.created);
    },
    removeSelection: () => {
      if (!chart || !selection) return false;
      publish(selection.kind === "node" ? removeNode(chart, selection.id) : removeGroup(chart, selection.id));
      return true;
    },
  };
}
