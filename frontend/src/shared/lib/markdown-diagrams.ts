import { DEFAULT_DIAGRAM_CONTROL_LABELS, mountDiagramControls, type DiagramControlLabels } from "./mermaid/diagram-controls";
import { resolveMermaidTheme } from "./mermaid/mermaid-theme";
import { MAX_DIAGRAM_CHARACTERS, mountDiagramSvg, renderMermaid } from "./mermaid/render-mermaid";

type DiagramTheme = "light" | "dark";

const diagrams = new WeakMap<HTMLElement, HTMLDivElement>();

/** Fences drawn as diagrams: `mermaid`, and `mmd` after the extension of diagram files. */
const DIAGRAM_FENCES = ["mermaid", "mmd"] as const;
const DIAGRAM_SELECTOR = DIAGRAM_FENCES.map((language) => `pre > code.language-${language}`).join(", ");

/** Drawn with the colors of the layout around `root`, like the diagram container. */
function renderDiagram(source: string, root: HTMLElement, theme: DiagramTheme, signal: AbortSignal): Promise<string | null> {
  return renderMermaid({ source, theme: () => resolveMermaidTheme(root, theme === "dark"), idPrefix: "markdown-mermaid" }, signal);
}

function displayDiagram(pre: HTMLElement, svg: string, labels: DiagramControlLabels): void {
  let diagram = diagrams.get(pre);
  if (!diagram) {
    const wrapper = document.createElement("div");
    wrapper.dataset.markdownDiagram = "";
    const frame = document.createElement("div");
    frame.dataset.markdownDiagramFrame = "";
    const viewport = document.createElement("div");
    viewport.dataset.markdownDiagramImage = "";
    diagram = document.createElement("div");
    diagram.dataset.markdownDiagramCanvas = "";
    viewport.append(diagram);
    frame.append(viewport);
    mountDiagramControls(frame, viewport, diagram, labels);
    const source = document.createElement("details");
    source.open = pre.hasAttribute("id") || pre.querySelector("[id], [data-markdown-marker]") !== null;
    const summary = document.createElement("summary");
    summary.textContent = "Mermaid";
    pre.before(wrapper);
    source.append(summary, pre);
    wrapper.append(frame, source);
    diagrams.set(pre, diagram);
  }
  diagram.closest<HTMLElement>("[data-markdown-diagram-frame]")?.removeAttribute("hidden");
  mountDiagramSvg(diagram, svg);
}

function restoreSource(pre: HTMLElement): void {
  const diagram = diagrams.get(pre);
  if (!diagram) return;
  diagram.replaceChildren();
  // Without a drawing there is nothing to move: the frame, controls included, leaves the page.
  diagram.closest<HTMLElement>("[data-markdown-diagram-frame]")?.setAttribute("hidden", "");
  if (pre.parentElement instanceof HTMLDetailsElement) pre.parentElement.open = true;
}

/** Enhances diagram fences without replacing the document or its original source. */
export function enhanceMarkdownDiagrams(root: HTMLElement, theme: DiagramTheme, labels: DiagramControlLabels = DEFAULT_DIAGRAM_CONTROL_LABELS): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  for (const code of root.querySelectorAll<HTMLElement>(DIAGRAM_SELECTOR)) {
    const pre = code.parentElement;
    const source = code.textContent ?? "";
    if (!pre || !source.trim() || source.length > MAX_DIAGRAM_CHARACTERS) continue;
    void renderDiagram(source, root, theme, signal).then((svg) => {
      if (svg !== null && !signal.aborted && root.contains(pre)) displayDiagram(pre, svg, labels);
    }).catch(() => {
      if (signal.aborted) return;
      restoreSource(pre);
      // Optional diagrams retain their readable source when loading or rendering fails.
      console.warn("Unable to render a Markdown Mermaid diagram; the source remains available.");
    });
  }
  return () => { controller.abort(); };
}
