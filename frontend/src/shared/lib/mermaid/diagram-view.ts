/** Where a diagram drawn inside a document is looked at from: its zoom and how far it was moved. */
export interface DiagramView {
  scale: number;
  x: number;
  y: number;
}

export const DIAGRAM_VIEW_ACTIONS = ["zoomIn", "zoomOut", "reset", "up", "down", "left", "right"] as const;

export type DiagramViewAction = (typeof DIAGRAM_VIEW_ACTIONS)[number];

export const INITIAL_DIAGRAM_VIEW: DiagramView = { scale: 1, x: 0, y: 0 };
export const MIN_DIAGRAM_SCALE = 0.25;
export const MAX_DIAGRAM_SCALE = 8;
const ZOOM_FACTOR = 1.25;
const PAN_STEP = 48;

function clampScale(scale: number): number {
  return Math.min(MAX_DIAGRAM_SCALE, Math.max(MIN_DIAGRAM_SCALE, scale));
}

/** The view after one control is used. An arrow shows what lies in its direction. */
export function moveDiagramView(view: DiagramView, action: DiagramViewAction): DiagramView {
  switch (action) {
    case "zoomIn": return { ...view, scale: clampScale(view.scale * ZOOM_FACTOR) };
    case "zoomOut": return { ...view, scale: clampScale(view.scale / ZOOM_FACTOR) };
    case "up": return { ...view, y: view.y + PAN_STEP };
    case "down": return { ...view, y: view.y - PAN_STEP };
    case "left": return { ...view, x: view.x + PAN_STEP };
    case "right": return { ...view, x: view.x - PAN_STEP };
    default: return INITIAL_DIAGRAM_VIEW;
  }
}

/** The view after the diagram is dragged by a distance in pixels. */
export function dragDiagramView(view: DiagramView, deltaX: number, deltaY: number): DiagramView {
  return { ...view, x: view.x + deltaX, y: view.y + deltaY };
}

export function diagramViewTransform(view: DiagramView): string {
  return `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
}
