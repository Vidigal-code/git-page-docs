import type { MermaidScenarioStep } from "@/entities/docs";

/** Attribute carrying a step's status on the diagram elements it names. */
export const STATUS_ATTRIBUTE = "data-mmd-status";
/** Attribute marking the elements of the step being shown. */
export const CURRENT_ATTRIBUTE = "data-mmd-current";

/** Attribute marking the text of a connection the scenario has walked. */
export const LABEL_ATTRIBUTE = "data-mmd-label";

/** Prefixes the renderer gives to the element ids of each diagram family. */
const NODE_ID_PREFIXES = ["flowchart", "state", "classId", "entity"];
/** Between the two ends of a connection written as `from->to`. */
export const EDGE_SEPARATOR = "->";

function escapeRegExp(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

function elementsWithId(root: Element, pattern: RegExp): Element[] {
  return Array.from(root.querySelectorAll("[id]")).filter((element) => pattern.test(element.id));
}

/** The rendered elements of a node written as `id` in the diagram source (a participant name in sequence diagrams). */
export function findNodeElements(root: Element, id: string): Element[] {
  const escaped = escapeRegExp(id);
  const byId = elementsWithId(root, new RegExp(String.raw`(?:^|-)(?:${NODE_ID_PREFIXES.join("|")})-${escaped}-\d+$`));
  if (byId.length) return byId;
  const quoted = CSS.escape(id);
  return Array.from(root.querySelectorAll(`[data-id="${quoted}"], [name="${quoted}"]`));
}

/** Matches the id the renderer gives to the connection written as `from->to`; undefined when an end is missing. */
function edgeIdPattern(edge: string): RegExp | undefined {
  const [from, to] = edge.split(EDGE_SEPARATOR).map((part) => escapeRegExp(part.trim()));
  return from && to ? new RegExp(String.raw`(?:^|-)L[_-]${from}[_-]${to}[_-]\d+$`) : undefined;
}

/** The rendered connection written as `from->to`. */
export function findEdgeElements(root: Element, edge: string): Element[] {
  const pattern = edgeIdPattern(edge);
  return pattern ? elementsWithId(root, pattern) : [];
}

/** The name the renderer writes in `data-id`, on the drawn elements that carry one. */
export function drawnDataId(element: Element): string {
  return element instanceof HTMLElement || element instanceof SVGElement ? element.dataset.id ?? "" : "";
}

/** The rendered text of the connection written as `from->to`, which names its connection in `data-id`. */
export function findEdgeLabelElements(root: Element, edge: string): Element[] {
  const pattern = edgeIdPattern(edge);
  if (!pattern) return [];
  return Array.from(root.querySelectorAll("[data-id]")).filter((element) => !element.id && pattern.test(drawnDataId(element)));
}

/** The blocks a step names: where the walk is once the step is shown. */
export function findStepNodeElements(root: Element, step: MermaidScenarioStep | undefined): Element[] {
  return step?.nodes.flatMap((node) => findNodeElements(root, node)) ?? [];
}

function findSelectorElements(root: Element, selector: string): Element[] {
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch {
    console.warn(`Diagram scenario: "${selector}" is not a valid selector.`);
    return [];
  }
}

export function findStepElements(root: Element, step: MermaidScenarioStep): Element[] {
  return [
    ...step.nodes.flatMap((node) => findNodeElements(root, node)),
    ...step.edges.flatMap((edge) => findEdgeElements(root, edge)),
    ...step.selectors.flatMap((selector) => findSelectorElements(root, selector)),
  ];
}

export function clearScenarioHighlight(root: Element): void {
  for (const element of root.querySelectorAll(`[${STATUS_ATTRIBUTE}]`)) {
    element.removeAttribute(STATUS_ATTRIBUTE);
    element.removeAttribute(CURRENT_ATTRIBUTE);
  }
  for (const element of root.querySelectorAll(`[${LABEL_ATTRIBUTE}]`)) element.removeAttribute(LABEL_ATTRIBUTE);
}

/**
 * Marks every step up to `stepIndex`: each keeps the status it ended with, so
 * the path already walked stays visible with the texts of its connections,
 * and the current step is flagged.
 * Returns the elements of the current step.
 */
export function applyScenarioHighlight(root: Element, steps: readonly MermaidScenarioStep[], stepIndex: number): Element[] {
  clearScenarioHighlight(root);
  let current: Element[] = [];
  steps.slice(0, stepIndex + 1).forEach((step, index) => {
    const elements = findStepElements(root, step);
    for (const element of elements) {
      element.setAttribute(STATUS_ATTRIBUTE, step.status);
      element.removeAttribute(CURRENT_ATTRIBUTE);
    }
    for (const label of step.edges.flatMap((edge) => findEdgeLabelElements(root, edge))) label.setAttribute(LABEL_ATTRIBUTE, "");
    if (index === stepIndex) current = elements;
  });
  for (const element of current) element.setAttribute(CURRENT_ATTRIBUTE, "");
  return current;
}
