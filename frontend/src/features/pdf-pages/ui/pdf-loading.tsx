import styles from "./pdf-pages.module.css";

/**
 * The place a PDF takes while it loads. Nothing is written on the page: the
 * place is as tall as the reader that follows, so the page does not move when
 * the document arrives, and what is happening is said to assistive technology.
 */
export function PdfLoading({ label }: Readonly<{ label: string }>) {
  return <output className={styles.loading} aria-busy="true" aria-label={label} />;
}
