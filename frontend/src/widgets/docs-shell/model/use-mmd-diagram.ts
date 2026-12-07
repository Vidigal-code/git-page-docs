"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { mountDiagramSvg, renderMermaid } from "@/shared/lib/mermaid/render-mermaid";
import { resolveMermaidTheme } from "./mmd-theme";

export type MmdDiagramStatus = "loading" | "ready" | "error";

interface MmdDiagramTheme {
  isDarkMode: boolean;
  /** Changes whenever the layout or its mode changes, so the diagram is drawn again with the new colors. */
  themeKey: string;
}

export interface MmdDiagram {
  canvasRef: RefObject<HTMLDivElement | null>;
  status: MmdDiagramStatus;
  /** The rendered diagram; a new element after every render. */
  svg: SVGSVGElement | null;
}

/** Custom property that gives the viewport the proportions of the diagram. */
const ASPECT_PROPERTY = "--mmd-aspect";

/** The diagram fills its viewport, which takes its proportions; zoom and pan are applied by the container around it. */
function fitToViewport(svg: SVGSVGElement, viewport: HTMLElement | null): void {
  const { width, height } = svg.viewBox.baseVal;
  if (width > 0 && height > 0) viewport?.style.setProperty(ASPECT_PROPERTY, `${width} / ${height}`);
  svg.removeAttribute("height");
  svg.setAttribute("width", "100%");
  svg.style.maxWidth = "100%";
  svg.style.height = "100%";
}

/** Renders `source` into the canvas with the colors of the active layout. */
export function useMmdDiagram(source: string, theme: MmdDiagramTheme): MmdDiagram {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [rendered, setRendered] = useState<{ status: MmdDiagramStatus; svg: SVGSVGElement | null }>({ status: "loading", svg: null });
  const { isDarkMode, themeKey } = theme;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setRendered({ status: "loading", svg: null });
    renderMermaid({ source, theme: () => resolveMermaidTheme(canvasRef.current, isDarkMode), idPrefix: "mmd-diagram" }, signal)
      .then((markup) => {
        const canvas = canvasRef.current;
        if (markup === null || signal.aborted || !canvas) return;
        const svg = mountDiagramSvg(canvas, markup);
        if (svg) fitToViewport(svg, canvas.parentElement);
        setRendered({ status: svg ? "ready" : "error", svg });
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        canvasRef.current?.replaceChildren();
        console.warn("Unable to render the Mermaid diagram.", error);
        setRendered({ status: "error", svg: null });
      });
    return () => { controller.abort(); };
  }, [source, isDarkMode, themeKey]);

  return { canvasRef, ...rendered };
}
