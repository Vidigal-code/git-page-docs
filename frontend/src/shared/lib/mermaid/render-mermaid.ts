import type { MermaidConfig } from "mermaid";

export const MAX_DIAGRAM_CHARACTERS = 50_000;
const MAX_DIAGRAM_EDGES = 500;

/** Rendering limits and the settings a diagram's own directives may not override. */
const DIAGRAM_CONFIG: MermaidConfig = {
  startOnLoad: false,
  securityLevel: "strict",
  htmlLabels: false,
  suppressErrorRendering: true,
  maxTextSize: MAX_DIAGRAM_CHARACTERS,
  maxEdges: MAX_DIAGRAM_EDGES,
  secure: [
    "secure", "securityLevel", "startOnLoad", "maxTextSize", "maxEdges", "suppressErrorRendering",
    "htmlLabels", "themeCSS", "dompurifyConfig", "theme", "themeVariables", "fontFamily", "altFontFamily",
  ],
};

/** Theme of one render: a built-in theme, or `base` with the colors of the active layout. */
export type MermaidTheme = Pick<MermaidConfig, "theme" | "themeVariables">;

export interface MermaidRenderRequest {
  source: string;
  /** Resolved right before rendering, so it sees the palette of the theme being applied. */
  theme: () => MermaidTheme;
  idPrefix: string;
}

let nextDiagramId = 0;
let renderQueue: Promise<void> = Promise.resolve();

/**
 * Renders a diagram to SVG markup, or `null` when the request was aborted.
 * Renders run one at a time because the library keeps a single global configuration.
 */
export function renderMermaid(request: MermaidRenderRequest, signal: AbortSignal): Promise<string | null> {
  const rendered = renderQueue.then(async () => {
    if (signal.aborted) return null;
    const mermaid = (await import("mermaid")).default;
    if (signal.aborted) return null;
    mermaid.initialize({ ...DIAGRAM_CONFIG, ...request.theme() });
    const { svg } = await mermaid.render(`${request.idPrefix}-${++nextDiagramId}`, request.source);
    return svg;
  });
  renderQueue = rendered.then(() => undefined, () => undefined);
  return rendered;
}

/** Puts rendered SVG markup into `container`, without the links a diagram may declare. */
export function mountDiagramSvg(container: HTMLElement, svg: string): SVGSVGElement | null {
  const template = document.createElement("template");
  template.innerHTML = svg;
  for (const anchor of template.content.querySelectorAll("a")) {
    anchor.replaceWith(...anchor.childNodes);
  }
  container.replaceChildren(template.content);
  return container.querySelector("svg");
}
