"use client";

import { memo, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toTokenStyle, useProgressiveHighlight, type HighlightedCode, type HighlightThemeMode } from "@/features/source-code-highlight";
import { buildCodeRows, sliceRowTokens, type CodeRow } from "../model/code-rows";
import { useScrollWindow } from "../model/use-scroll-window";
import { visibleRows } from "../model/visible-rows";
import styles from "./repository-source-browser.module.css";

type LineTokens = HighlightedCode["lines"][number];

export interface CodeViewerProps {
  content: string;
  filePath: string;
  themeId: string | undefined;
  themeMode: HighlightThemeMode;
}

/** Height of a row until the page measures the real one: 0.86rem at a line height of 1.55. */
const ESTIMATED_ROW_HEIGHT = 21;
/** Rows kept drawn above and below the screen, so a fast scroll does not show a gap. */
const OVERSCAN_ROWS = 30;

/**
 * Repaints the editor surface (background, gutter, rules) with the resolved
 * Shiki theme's own palette, so tokens sit on the background they were
 * designed for while the rest of the browser chrome keeps the site theme.
 */
function buildEditorSurfaceStyle(highlighted: HighlightedCode | null): CSSProperties | undefined {
  if (!highlighted?.background) return undefined;
  const foreground = highlighted.foreground ?? "currentColor";
  return {
    "--source-browser-editor": highlighted.background,
    "--source-browser-editor-rail": highlighted.background,
    "--source-browser-line": `color-mix(in srgb, ${foreground} 16%, transparent)`,
    "--source-browser-muted": `color-mix(in srgb, ${foreground} 45%, transparent)`,
    color: foreground,
  } as CSSProperties;
}

/** The colored pieces of a row; each one is keyed by the column it begins at. */
function renderRowTokens(tokens: LineTokens, row: CodeRow): ReactNode {
  return sliceRowTokens(tokens, row.start, row.end).map((token) => (
    <span key={token.start} style={toTokenStyle(token)}>
      {token.content}
    </span>
  ));
}

/** The height one row takes on this screen, measured on a row that is never seen. */
function useRowHeight(): { probe: React.RefObject<HTMLDivElement | null>; rowHeight: number } {
  const probe = useRef<HTMLDivElement | null>(null);
  const [rowHeight, setRowHeight] = useState(ESTIMATED_ROW_HEIGHT);
  useLayoutEffect(() => {
    const measured = probe.current?.getBoundingClientRect().height ?? 0;
    if (measured > 0) setRowHeight(measured);
  }, []);
  return { probe, rowHeight };
}

/**
 * The text of a file. Only the rows on screen are in the page, whatever the
 * size of the file, and a line too long for one row continues on the next
 * ones, so a minified bundle scrolls like any other file.
 */
export const CodeViewer = memo(function CodeViewer({ content, filePath, themeId, themeMode }: Readonly<CodeViewerProps>) {
  const { lines, rows, columns } = useMemo(() => buildCodeRows(content), [content]);
  // Colors arrive block by block; a row not colored yet shows its plain text.
  const highlighted = useProgressiveHighlight(lines, filePath, { id: themeId, mode: themeMode });
  const scroller = useRef<HTMLDivElement | null>(null);
  const { window: scrollWindow, onScroll } = useScrollWindow(scroller, content);
  const { probe, rowHeight } = useRowHeight();
  const { first, last } = visibleRows({ scrollTop: scrollWindow.scrollTop, viewportHeight: scrollWindow.height, rowHeight, rowCount: rows.length, overscan: OVERSCAN_ROWS });
  const canvasStyle = {
    height: `${rows.length * rowHeight}px`,
    "--source-browser-code-columns": columns,
    "--source-browser-gutter-digits": String(lines.length).length,
  } as CSSProperties;

  return (
    <div ref={scroller} className={styles.codeScroll} style={buildEditorSurfaceStyle(highlighted)} onScroll={onScroll} data-testid="code-scroll">
      <div className={styles.codeCanvas} style={canvasStyle} data-testid="code-canvas">
        <div ref={probe} className={`${styles.codeRow} ${styles.codeRowProbe}`} aria-hidden>0</div>
        <div className={styles.codeRows} style={{ transform: `translateY(${first * rowHeight}px)` }}>
          {rows.slice(first, last).map((row) => {
            const tokens = highlighted?.lines[row.line];
            return (
              <div key={`${row.line}:${row.start}`} className={styles.codeRow} data-testid="code-row">
                <span className={row.number === undefined ? `${styles.lineNumber} ${styles.lineContinuation}` : styles.lineNumber} data-line-number>{row.number}</span>
                <span className={styles.lineCode} data-line-text>{tokens ? renderRowTokens(tokens, row) : lines[row.line].slice(row.start, row.end)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
