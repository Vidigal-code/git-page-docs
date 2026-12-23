"use client";

import { useEffect, useRef, useState } from "react";
import { copyText, downloadTextFile } from "@/shared/lib/text-file-actions";
import { ActionButton, ActionLink } from "@/shared/ui/action-bar";
import { FiCheck, FiCopy, FiDownload, FiExternalLink } from "@/shared/ui/fallback-icons";
import type { JsonContextLabels } from "../model/json-context-labels";
import type { JsonContextFileState, JsonContextSummary } from "../model/read-json-context-file";

const COPY_FEEDBACK_MS = 2000;
const JSON_MIME_TYPE = "application/json;charset=utf-8";
/** The command that writes the file, as a person types it. */
const WRITE_COMMAND = "gitpagedocs context";
const BYTES_PER_KILOBYTE = 1024;

type CopyState = "idle" | "copied" | "error";

/** The size of a text as a person reads it: "581 KB". */
function sizeOf(text: string): string {
  return `${Math.max(1, Math.round(new Blob([text]).size / BYTES_PER_KILOBYTE))} KB`;
}

/** What a file holds, in one line: its name, its language, its version, its pages and its size. */
export function summaryLine(fileName: string, { language, version, pages }: JsonContextSummary, text: string, labels: JsonContextLabels): string {
  return [fileName, language, `${labels.versionLabel} ${version}`, `${pages} ${labels.pagesLabel}`, sizeOf(text)].join(" · ");
}

interface FileActionsProps {
  text: string;
  /** Where the file is: what a browser opens as the file itself. */
  address: string;
  fileName: string;
  labels: JsonContextLabels;
}

/** Copies the file, saves it and opens it as it is stored. */
export function FileActions({ text, address, fileName, labels }: Readonly<FileActionsProps>) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const copy = async (): Promise<void> => {
    const copied = await copyText(text);
    setCopyState(copied ? "copied" : "error");
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopyState("idle"), COPY_FEEDBACK_MS);
  };
  const copyLabel = { idle: labels.copy, copied: labels.copied, error: labels.copyError }[copyState];

  return (
    <>
      <ActionButton label={copyLabel} data-testid="json-context-copy" data-done={copyState === "copied" ? "" : undefined} onClick={() => void copy()}>
        {copyState === "copied" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
      </ActionButton>
      <ActionButton label={labels.download} data-testid="json-context-download" onClick={() => downloadTextFile(text, { name: fileName, mimeType: JSON_MIME_TYPE })}>
        <FiDownload aria-hidden />
      </ActionButton>
      <ActionLink label={labels.openFile} href={address} target="_blank" rel="noopener noreferrer" data-testid="json-context-open">
        <FiExternalLink aria-hidden />
      </ActionLink>
    </>
  );
}

interface FileNoticeProps {
  status: JsonContextFileState["status"];
  labels: JsonContextLabels;
  /** The look its owner gives it. */
  className: string;
}

/** What stands in place of the file while it is not there to show. */
export function FileNotice({ status, labels, className }: Readonly<FileNoticeProps>) {
  if (status === "loading") return <output className={className}>{labels.loading}</output>;
  if (status === "failed") return <p className={className} role="alert">{labels.failed}</p>;
  if (status !== "missing") return null;
  return (
    <div className={className} role="alert">
      <p>{labels.missing}</p>
      <p>{labels.missingHint} <code>{WRITE_COMMAND}</code></p>
    </div>
  );
}
