"use client";

/**
 * @file md-source-actions.tsx
 * @description "Copy markdown" and "Download .md" buttons, for the action bar
 * of markdown pages. Both work on the page's original file
 * text (not the rendered HTML), in the language being read.
 */
import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy, FiDownload } from "@/shared/ui/fallback-icons";
import { copyText, downloadTextFile } from "@/shared/lib/text-file-actions";
import { ActionButton } from "@/shared/ui/action-bar";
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
  copyEnabled?: boolean;
  downloadEnabled?: boolean;
}

export function MdSourceActions({
  source,
  fileName,
  labels,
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
    <>
      {copyEnabled && <ActionButton label={copyLabel} data-testid="md-copy" data-done={copyState === "copied" ? "" : undefined} onClick={() => void handleCopy()}>
        {copyState === "copied" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      </ActionButton>}
      {downloadEnabled && <ActionButton label={labels.download} data-testid="md-download"
        onClick={() => downloadTextFile(source, { name: fileName, mimeType: MARKDOWN_MIME_TYPE })}>
        <FiDownload aria-hidden />
      </ActionButton>}
      <output className={styles.visuallyHidden} aria-live="polite">
        {copyState === "idle" ? "" : copyLabel}
      </output>
    </>
  );
}
