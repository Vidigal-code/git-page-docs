"use client";

import type { PDFPageProxy } from "pdfjs-dist";
import { usePdfPageCanvas } from "../model/use-pdf-page-canvas";
import { usePdfPages } from "../model/use-pdf-pages";
import { PdfLoading } from "./pdf-loading";
import styles from "./pdf-pages.module.css";

interface PdfPagesProps {
  blob: Blob;
  title: string;
  labels: { pages: string; loading: string; unavailable: string };
}

interface PdfPageProps {
  page: PDFPageProxy;
  label: string;
}

function PdfPage({ page, label }: Readonly<PdfPageProps>) {
  const { frameRef, canvasRef, isNearby, text } = usePdfPageCanvas(page);
  const { width, height } = page.getViewport({ scale: 1 });
  return (
    <li ref={frameRef} className={styles.page} aria-label={label} style={{ aspectRatio: `${width} / ${height}` }}>
      {isNearby && <canvas ref={canvasRef} className={styles.canvas} />}
      <p className={styles.text}>{text}</p>
    </li>
  );
}

/** The pages of a PDF at the width of the container, for screens where the reader of the browser does not fit or does not exist. */
export function PdfPages({ blob, title, labels }: Readonly<PdfPagesProps>) {
  const state = usePdfPages(blob);
  if (state.kind === "loading") return <PdfLoading label={labels.loading} />;
  if (state.kind === "error") return <output>{labels.unavailable}</output>;
  const { pages } = state;
  return (
    <section className={styles.scroller} aria-label={title} data-testid="pdf-pages">
      <ol className={styles.pages}>
        {pages.map((page) => (
          <PdfPage key={page.pageNumber} page={page} label={`${labels.pages} ${page.pageNumber} / ${pages.length}`} />
        ))}
      </ol>
    </section>
  );
}
