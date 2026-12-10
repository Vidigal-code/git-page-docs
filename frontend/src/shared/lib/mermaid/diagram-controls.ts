import {
  DIAGRAM_VIEW_ACTIONS, INITIAL_DIAGRAM_VIEW, diagramViewTransform, dragDiagramView, moveDiagramView, type DiagramView, type DiagramViewAction,
} from "./diagram-view";

/** Names of the controls of a diagram drawn inside a document, in the language of the reader. */
export interface DiagramControlLabels {
  controls: string;
  zoomIn: string;
  zoomOut: string;
  reset: string;
  up: string;
  down: string;
  left: string;
  right: string;
  fullscreen: string;
}

export const DEFAULT_DIAGRAM_CONTROL_LABELS: DiagramControlLabels = {
  controls: "Diagram view",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Reset view",
  up: "Pan up",
  down: "Pan down",
  left: "Pan left",
  right: "Pan right",
  fullscreen: "Full screen",
};

const GLYPHS: Readonly<Record<DiagramViewAction | "fullscreen", string>> = {
  zoomIn: "+", zoomOut: "−", reset: "⟲", up: "↑", down: "↓", left: "←", right: "→", fullscreen: "⛶",
};

function createButton(name: DiagramViewAction | "fullscreen", label: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.markdownDiagramControl = name;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.textContent = GLYPHS[name];
  button.addEventListener("click", onClick);
  return button;
}

/** A mouse or pen drags the diagram; a finger scrolls the page and uses the buttons. */
function followDrag(viewport: HTMLElement, drag: (deltaX: number, deltaY: number) => void): void {
  let last: { x: number; y: number } | undefined;
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    last = { x: event.clientX, y: event.clientY };
    viewport.setPointerCapture?.(event.pointerId);
    viewport.dataset.dragging = "";
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!last) return;
    drag(event.clientX - last.x, event.clientY - last.y);
    last = { x: event.clientX, y: event.clientY };
  });
  const stop = () => {
    last = undefined;
    delete viewport.dataset.dragging;
  };
  viewport.addEventListener("pointerup", stop);
  viewport.addEventListener("pointercancel", stop);
}

async function toggleFullscreen(frame: HTMLElement): Promise<void> {
  if (document.fullscreenElement === frame) await document.exitFullscreen();
  else await frame.requestFullscreen();
}

/**
 * Adds the zoom, pan, reset and full screen controls to a drawn diagram:
 * `viewport` shows the part of `canvas` the reader is looking at.
 */
export function mountDiagramControls(frame: HTMLElement, viewport: HTMLElement, canvas: HTMLElement, labels: DiagramControlLabels): void {
  let view: DiagramView = INITIAL_DIAGRAM_VIEW;
  const show = (next: DiagramView) => {
    view = next;
    canvas.style.transform = diagramViewTransform(view);
  };
  const controls = document.createElement("div");
  controls.dataset.markdownDiagramControls = "";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", labels.controls);
  for (const action of DIAGRAM_VIEW_ACTIONS) controls.append(createButton(action, labels[action], () => show(moveDiagramView(view, action))));
  if (typeof frame.requestFullscreen === "function") {
    controls.append(createButton("fullscreen", labels.fullscreen, () => {
      // Leaving or entering full screen can be refused by the browser; the diagram stays usable as it is.
      toggleFullscreen(frame).catch(() => undefined);
    }));
  }
  followDrag(viewport, (deltaX, deltaY) => show(dragDiagramView(view, deltaX, deltaY)));
  frame.append(controls);
}
