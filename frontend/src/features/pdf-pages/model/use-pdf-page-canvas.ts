import { useEffect, useRef, useState, type RefObject } from "react";
import type { PDFPageProxy } from "pdfjs-dist";

/** Pages are drawn one screen before they are reached. */
const NEARBY_MARGIN = "100% 0px";
/** Above this the drawing takes memory a phone does not have to spare, with no visible gain. */
const MAX_PIXEL_RATIO = 2;

interface PdfPageCanvas {
  frameRef: RefObject<HTMLLIElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  /** Pages far from the screen keep their place but not their drawing. */
  isNearby: boolean;
  text: string;
}

/** Draws a page at the width of its frame, again when the width changes. */
export function usePdfPageCanvas(page: PDFPageProxy): PdfPageCanvas {
  const frameRef = useRef<HTMLLIElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const [isNearby, setIsNearby] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const resize = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    const approach = new IntersectionObserver(([entry]) => setIsNearby(entry.isIntersecting), { rootMargin: NEARBY_MARGIN });
    resize.observe(frame);
    approach.observe(frame);
    return () => {
      resize.disconnect();
      approach.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isNearby || width === 0) return undefined;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const viewport = page.getViewport({ scale: (width * pixelRatio) / page.getViewport({ scale: 1 }).width });
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const drawing = page.render({ canvas, viewport });
    // A drawing is cancelled when the reader leaves the page or turns the phone.
    drawing.promise.catch(() => {});
    return () => drawing.cancel();
  }, [page, width, isNearby]);

  useEffect(() => {
    if (!isNearby) return undefined;
    let ignore = false;
    page.getTextContent().then(({ items }) => {
      if (!ignore) setText(items.map((item) => ("str" in item ? item.str : "")).join(" "));
    }).catch(() => {});
    return () => {
      ignore = true;
    };
  }, [page, isNearby]);

  return { frameRef, canvasRef, isNearby, text };
}
