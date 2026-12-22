import type { ReactElement } from "react";
import styles from "./repository-source-browser.module.css";

/** Placeholder rows per pane, sized to read as a file tree and a file listing. */
export const SIDEBAR_ROW_WIDTHS = ["72%", "58%", "84%", "64%", "48%", "76%"] as const;
export const PANEL_ROW_WIDTHS = ["46%", "62%", "38%"] as const;
export const VIEWER_ROW_WIDTHS = ["88%", "74%", "92%", "60%", "80%", "68%", "84%"] as const;
/** Fields of the browser's owner/repo/branch/submit toolbar form. */
const FORM_FIELDS = ["owner", "repo", "branch"] as const;

interface SourceBrowserSkeletonProps {
  /**
   * Accessible status text. When omitted the skeleton is purely decorative —
   * use that form when a labelled loading state is already announced nearby.
   */
  label?: string;
  /** Must mirror the browser's own flag so the reserved toolbar matches. */
  showSearchForm?: boolean;
}

interface SkeletonRowsProps {
  widths: ReadonlyArray<string>;
  /** What is loading, said only to a screen reader: the rows show no text. Left out, the rows are decoration. */
  label?: string;
}

/** Rows that pulse where something is still to come. Widths are distinct per pane, so each one doubles as its row's key. */
export function SkeletonRows({ widths, label }: Readonly<SkeletonRowsProps>) {
  return (
    <div className={`${styles.skeletonTree} ${styles.skeletonPane}`} {...(label ? { role: "status", "aria-label": label } : { "aria-hidden": true })}>
      {widths.map((width) => (
        <span key={width} className={styles.skeletonRow} style={{ width }} />
      ))}
    </div>
  );
}

/**
 * Loading stand-in for {@link RepositorySourceBrowser}.
 *
 * Shares the responsive directory and file panels while the initial route loads.
 */
export function SourceBrowserSkeleton({ label, showSearchForm = true }: Readonly<SourceBrowserSkeletonProps>): ReactElement {
  return (
    <div
      className={styles.browser}
      {...(label ? { role: "status", "aria-label": label } : { "aria-hidden": true })}
    >
      <section className={styles.toolbar}>
        <div className={styles.titleRow}>
          <div className={styles.title}>
            <span className={styles.skeletonInline} />
          </div>
          <span className={styles.externalLink} />
        </div>
        {showSearchForm ? (
          <div className={styles.form}>
            {FORM_FIELDS.map((field) => (
              <span key={field} className={styles.input} />
            ))}
            <span className={styles.button} />
          </div>
        ) : null}
      </section>

      <div className={styles.repositoryBar}><span className={styles.branchBadge}><span className={styles.skeletonInline} /></span><span className={styles.skeletonInline} /></div>
      <section className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader} />
          <div className={styles.tree}>
            <SkeletonRows widths={SIDEBAR_ROW_WIDTHS} />
          </div>
        </aside>
        <div className={styles.main}>
          <section className={styles.panel}>
            <div className={styles.fileList}>
              <SkeletonRows widths={PANEL_ROW_WIDTHS} />
            </div>
          </section>
          <section className={styles.viewer}>
            <div className={styles.viewerHeader} />
            <div className={styles.codeScroll}>
              <SkeletonRows widths={VIEWER_ROW_WIDTHS} />
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
