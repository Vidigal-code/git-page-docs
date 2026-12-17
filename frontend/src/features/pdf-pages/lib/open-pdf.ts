import type { PDFDocumentLoadingTask } from "pdfjs-dist";

/** Starts to read a PDF; the reader is downloaded only by who opens a page that needs it. */
export async function openPdf(blob: Blob): Promise<PDFDocumentLoadingTask> {
  // The legacy build also runs in the browsers of older phones. Only the minified file can be
  // bundled again: the other declares names that webpack uses for itself.
  const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist/legacy/build/pdf.min.mjs");
  GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  return getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false });
}
