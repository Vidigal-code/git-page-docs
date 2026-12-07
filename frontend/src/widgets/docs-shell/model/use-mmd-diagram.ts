"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { mountDiagramSvg, renderMermaid } from "@/shared/lib/mermaid/render-mermaid";
import { resolveMermaidTheme } from "@/shared/lib/mermaid/mermaid-theme";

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
  /** Size of the diagram at 100%, in CSS pixels; null until it is drawn. */
  size: DiagramSize | null;
}

export interface DiagramSize {
  width: number;
  height: number;
}

const LOADING = { status: "loading", svg: null, size: null } as const;

/** Makes the diagram fill its canvas, which the container sizes, and returns its size at 100%. */
function fillCanvas(svg: SVGSVGElement): DiagramSize | null {
  const { width, height } = svg.viewBox.baseVal;
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", "100%");
  svg.style.maxWidth = "none";
  return width > 0 && height > 0 ? { width, height } : null;
}

/** Renders `source` into the canvas with the colors of the active layout. */
export function useMmdDiagram(source: string, theme: MmdDiagramTheme): MmdDiagram {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [rendered, setRendered] = useState<Pick<MmdDiagram, "status" | "svg" | "size">>(LOADING);
  const { isDarkMode, themeKey } = theme;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setRendered(LOADING);
    renderMermaid({ source, theme: () => resolveMermaidTheme(canvasRef.current, isDarkMode), idPrefix: "mmd-diagram" }, signal)
      .then((markup) => {
        const canvas = canvasRef.current;
        if (markup === null || signal.aborted || !canvas) return;
        const svg = mountDiagramSvg(canvas, markup);
        setRendered({ status: svg ? "ready" : "error", svg, size: svg ? fillCanvas(svg) : null });
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        canvasRef.current?.replaceChildren();
        console.warn("Unable to render the Mermaid diagram.", error);
        setRendered({ status: "error", svg: null, size: null });
      });
    return () => { controller.abort(); };
  }, [source, isDarkMode, themeKey]);

  return { canvasRef, ...rendered };
}
