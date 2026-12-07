"use client";

/**
 * @file md-source-actions.tsx
 * @description "Copy markdown" and "Download .md" buttons shown next to the
 * fullscreen button of markdown pages. Both work on the page's original file
 * text (not the rendered HTML), in the language being read.
 */
import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy, FiDownload } from "@/shared/ui/fallback-icons";
import { copyText, downloadTextFile } from "@/shared/lib/text-file-actions";
import styles from "../../docs-shell.module.css";

export interface MdSourceActionLabels {
  copy: string;
  copied: string;
  copyError: string;
  download: string;
}

const COPY_FEEDBACK_MS = 2000;
const DEFAULT_FILE_BASENAME = "document";
const MARKDOWN_MIME_TYPE = "text/markdown;charset=utf-8";

/** `…/pt/getting-started.md` -> `getting-started.md`; without a path, a slug of the title. */
export function markdownFileName(path: string | undefined, title?: string): string {
  const base = path?.split(/[\\/]/).pop()?.trim();
  if (base) return /\.md$/i.test(base) ? base : `${base}.md`;
  const slug = (title ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .split("-")
    .filter(Boolean)
    .join("-");
  return `${slug || DEFAULT_FILE_BASENAME}.md`;
}


interface MdSourceActionsProps {
  source: string;
  fileName: string;
  labels: MdSourceActionLabels;
  /** True when the fullscreen button sits at the right edge, so these shift left of it. */
  besideFullscreen?: boolean;
  placement?: "floating" | "inline";
  copyEnabled?: boolean;
  downloadEnabled?: boolean;
}

export function MdSourceActions({
  source,
  fileName,
  labels,
  besideFullscreen = false,
  placement = "floating",
  copyEnabled = true,
  downloadEnabled = true,
}: Readonly<MdSourceActionsProps>) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const handleCopy = async () => {
    const ok = await copyText(source);
    setCopyState(ok ? "copied" : "error");
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopyState("idle"), COPY_FEEDBACK_MS);
  };

  const copyLabel = { idle: labels.copy, copied: labels.copied, error: labels.copyError }[copyState];

  return (
    <div className={`${styles.mdSourceActions} ${placement === "inline" ? styles.mdSourceActionsInline : ""} ${besideFullscreen ? styles.mdSourceActionsBesideFullscreen : ""}`}>
      {copyEnabled && <button
        type="button"
        data-testid="md-copy"
        className={`${styles.fullscreenButton} ${copyState === "copied" ? styles.mdSourceActionDone : ""}`}
        onClick={() => void handleCopy()}
        aria-label={copyLabel}
        title={copyLabel}
      >
        {copyState === "copied" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      </button>}
      {downloadEnabled && <button
        type="button"
        data-testid="md-download"
        className={styles.fullscreenButton}
        onClick={() => downloadTextFile(source, { name: fileName, mimeType: MARKDOWN_MIME_TYPE })}
        aria-label={labels.download}
        title={labels.download}
      >
        <FiDownload aria-hidden />
      </button>}
      <output className={styles.visuallyHidden} aria-live="polite">
        {copyState === "idle" ? "" : copyLabel}
      </output>
    </div>
  );
}
