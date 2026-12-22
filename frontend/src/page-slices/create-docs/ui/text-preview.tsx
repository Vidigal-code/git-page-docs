"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { renderMarkdownBody } from "@/entities/docs/markdown";
import { HighlightedMarkdown } from "@/features/source-code-highlight";
import markdown from "@/shared/ui/markdown/markdown.module.css";
import styles from "./studio.module.css";

const FRONT_MATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;

export const isMarkdownFile = (path: string): boolean => /\.md$/i.test(path);
export const isHtmlFile = (path: string): boolean => /\.html?$/i.test(path);

/** Whether a file is shown as it will be read while it is written. */
export const hasPreview = (path: string): boolean => isMarkdownFile(path) || isHtmlFile(path);

/** The page a Markdown text draws; a text that cannot be drawn says why in its place. */
function renderMarkdown(text: string): string {
  try {
    return renderMarkdownBody(text.replace(FRONT_MATTER, ""));
  } catch (reason) {
    return renderMarkdownBody(String(reason));
  }
}

/** Whether the page is drawn in its dark colors now. */
function readsDark(): boolean {
  return typeof document === "undefined" || getComputedStyle(document.documentElement).getPropertyValue("--color-scheme").trim() !== "light";
}

/** A Markdown or an HTML text as it will be read, drawn again while it is written. */
export function TextPreview({ path, text, label }: Readonly<{ path: string; text: string; label: string }>) {
  const shown = useDeferredValue(text);
  const [mode] = useState<"dark" | "light">(() => (readsDark() ? "dark" : "light"));
  const html = useMemo(() => (isMarkdownFile(path) ? renderMarkdown(shown) : ""), [path, shown]);
  // The page is drawn apart from the studio and runs nothing.
  if (isHtmlFile(path)) return <iframe title={label} sandbox="" srcDoc={shown} className={styles.previewFrame} />;
  return <HighlightedMarkdown html={html} className={`${markdown.content} ${styles.previewPaper}`} theme={{ mode }} />;
}
