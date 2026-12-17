import { useEffect, useState } from "react";
import type { PDFDocumentLoadingTask, PDFPageProxy } from "pdfjs-dist";
import { openPdf } from "../lib/open-pdf";

export type PdfPagesState =
  | { readonly kind: "loading" }
  | { readonly kind: "error" }
  | { readonly kind: "ready"; readonly pages: readonly PDFPageProxy[] };

const LOADING: PdfPagesState = { kind: "loading" };

/** Stops a file that may still be opening; what it had pending fails then, and nobody waits for it. */
function releasePdf(task: PDFDocumentLoadingTask): void {
  task.promise.catch(() => {});
  task.destroy().catch(() => {});
}

async function readPages(task: PDFDocumentLoadingTask): Promise<PDFPageProxy[]> {
  const document = await task.promise;
  return Promise.all(Array.from({ length: document.numPages }, (_, index) => document.getPage(index + 1)));
}

/** The pages of a PDF, released when the component leaves or the file changes. */
export function usePdfPages(blob: Blob): PdfPagesState {
  const [state, setState] = useState<PdfPagesState>(LOADING);

  useEffect(() => {
    let ignore = false;
    let task: PDFDocumentLoadingTask | undefined;
    const settle = (next: PdfPagesState) => {
      if (!ignore) setState(next);
    };
    setState(LOADING);
    const open = async () => {
      task = await openPdf(blob);
      if (ignore) {
        releasePdf(task);
        return;
      }
      settle({ kind: "ready", pages: await readPages(task) });
    };
    open().catch(() => settle({ kind: "error" }));
    return () => {
      ignore = true;
      if (task) releasePdf(task);
    };
  }, [blob]);

  return state;
}
