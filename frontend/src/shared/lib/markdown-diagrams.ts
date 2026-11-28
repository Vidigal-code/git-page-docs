import type { MermaidConfig } from "mermaid";

type DiagramTheme = "light" | "dark";

const MAX_DIAGRAM_CHARACTERS = 50_000;
const MAX_DIAGRAM_EDGES = 500;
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

let nextDiagramId = 0;
let renderQueue: Promise<void> = Promise.resolve();
const diagrams = new WeakMap<HTMLElement, HTMLDivElement>();

function renderDiagram(source: string, theme: DiagramTheme, signal: AbortSignal): Promise<string | null> {
  const rendered = renderQueue.then(async () => {
    if (signal.aborted) return null;
    const mermaid = (await import("mermaid")).default;
    if (signal.aborted) return null;
    mermaid.initialize({ ...DIAGRAM_CONFIG, theme: theme === "dark" ? "dark" : "default" });
    const { svg } = await mermaid.render(`markdown-mermaid-${++nextDiagramId}`, source);
    return svg;
  });
  renderQueue = rendered.then(() => undefined, () => undefined);
  return rendered;
}

function displayDiagram(pre: HTMLElement, svg: string): void {
  let diagram = diagrams.get(pre);
  if (!diagram) {
    const wrapper = document.createElement("div");
    wrapper.dataset.markdownDiagram = "";
    diagram = document.createElement("div");
    diagram.dataset.markdownDiagramImage = "";
    const source = document.createElement("details");
    source.open = pre.hasAttribute("id") || pre.querySelector("[id], [data-markdown-marker]") !== null;
    const summary = document.createElement("summary");
    summary.textContent = "Mermaid";
    pre.before(wrapper);
    source.append(summary, pre);
    wrapper.append(diagram, source);
    diagrams.set(pre, diagram);
  }
  const template = document.createElement("template");
  template.innerHTML = svg;
  for (const anchor of template.content.querySelectorAll("a")) {
    anchor.replaceWith(...anchor.childNodes);
  }
  diagram.replaceChildren(template.content);
}

function restoreSource(pre: HTMLElement): void {
  const diagram = diagrams.get(pre);
  if (!diagram) return;
  diagram.replaceChildren();
  if (pre.parentElement instanceof HTMLDetailsElement) pre.parentElement.open = true;
}

/** Enhances diagram fences without replacing the document or its original source. */
export function enhanceMarkdownDiagrams(root: HTMLElement, theme: DiagramTheme): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  for (const code of root.querySelectorAll<HTMLElement>("pre > code.language-mermaid")) {
    const pre = code.parentElement;
    const source = code.textContent ?? "";
    if (!pre || !source.trim() || source.length > MAX_DIAGRAM_CHARACTERS) continue;
    void renderDiagram(source, theme, signal).then((svg) => {
      if (svg !== null && !signal.aborted && root.contains(pre)) displayDiagram(pre, svg);
    }).catch(() => {
      if (signal.aborted) return;
      restoreSource(pre);
      // Optional diagrams retain their readable source when loading or rendering fails.
      console.warn("Unable to render a Markdown Mermaid diagram; the source remains available.");
    });
  }
  return () => { controller.abort(); };
}
