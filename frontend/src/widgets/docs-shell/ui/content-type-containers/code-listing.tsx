"use client";

import { useEffect, useRef } from "react";
import { toTokenStyle, useHighlightedLines } from "@/features/source-code-highlight";
import type { CodeLabels } from "../../model/code-labels";
import styles from "./code-container.module.css";
import shellStyles from "../../docs-shell.module.css";

interface CodeListingProps {
  source: string;
  fileName: string;
  labels: CodeLabels;
  theme: { id: string; isDark: boolean };
  /** Line the debugger is at, counted from 1; undefined while it is not running. */
  currentLine?: number;
  breakpoints: readonly number[];
  /** Absent when the program has no steps: its lines take no breakpoints. */
  onToggleBreakpoint?: (line: number) => void;
}

/** Keeps the current line inside the listing without moving the page. */
function useLineInSight(currentLine: number | undefined) {
  const listing = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const box = listing.current;
    const line = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !line) return;
    const above = line.offsetTop < box.scrollTop;
    const below = line.offsetTop + line.offsetHeight > box.scrollTop + box.clientHeight;
    if (above || below) box.scrollTop = line.offsetTop - (box.clientHeight - line.offsetHeight) / 2;
  }, [currentLine]);
  return listing;
}

/** The program line by line: number, breakpoint and colored code, with the line being run marked. */
export function CodeListing({ source, fileName, labels, theme, currentLine, breakpoints, onToggleBreakpoint }: Readonly<CodeListingProps>) {
  const highlighted = useHighlightedLines(source, fileName, { id: theme.id, mode: theme.isDark ? "dark" : "light" });
  const listing = useLineInSight(currentLine);
  const lines = source.split("\n");
  return (
    <ol ref={listing} className={styles.listing} aria-label={labels.program} data-testid="code-listing">
      {lines.map((text, index) => {
        const line = index + 1;
        const tokens = highlighted?.lines[index];
        const isCurrent = line === currentLine;
        const hasBreakpoint = breakpoints.includes(line);
        return (
          // The lines of a listing keep their place: the index is their identity.
          <li key={line} className={styles.line} aria-current={isCurrent ? "step" : undefined} data-breakpoint={hasBreakpoint ? "" : undefined}>
            {onToggleBreakpoint
              ? <button type="button" className={styles.gutter} onClick={() => onToggleBreakpoint(line)} aria-pressed={hasBreakpoint} aria-label={`${labels.breakpoint} ${line}`} title={`${labels.breakpoint} ${line}`}>{line}</button>
              : <span className={styles.gutter} aria-hidden>{line}</span>}
            <code className={styles.code}>
              {isCurrent && <span className={shellStyles.visuallyHidden}>{labels.currentLine}: </span>}
              {tokens ? tokens.map((token, position) => <span key={`${position}:${token.content}`} style={toTokenStyle(token)}>{token.content}</span>) : text}
              {text === "" && "\n"}
            </code>
          </li>
        );
      })}
    </ol>
  );
}
