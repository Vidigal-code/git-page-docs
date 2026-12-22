"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { JsonContextView as JsonContextViewKind } from "@gitpagedocs/tools/json-context/viewer";
import { copyText, downloadTextFile } from "@/shared/lib/text-file-actions";
import { ActionBar, ActionButton, ActionLink } from "@/shared/ui/action-bar";
import { FiArrowLeft, FiCheck, FiCopy, FiDownload, FiExternalLink } from "@/shared/ui/fallback-icons";
import type { JsonContextLabels } from "../model/json-context-labels";
import type { JsonContextFileState, JsonContextSummary } from "../model/read-json-context-file";
import { useJsonContextFile } from "../model/use-json-context-file";
import styles from "./json-context-view.module.css";

interface JsonContextViewProps {
  /** Where the file is fetched from; nothing when the documentation has no place for it in this language. */
  address: string | undefined;
  fileName: string;
  /** The address of the documentation itself. */
  backHref: string;
  labels: JsonContextLabels;
  /** The file itself, or a page of the site around it. */
  view: JsonContextViewKind;
  /** For tests: what fetches the file. */
  fetchFile?: typeof fetch;
}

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

function summaryLine(fileName: string, { language, version, pages }: JsonContextSummary, text: string, labels: JsonContextLabels): string {
  return [fileName, language, `${labels.versionLabel} ${version}`, `${pages} ${labels.pagesLabel}`, sizeOf(text)].join(" · ");
}

/** Copies the file, saves it and opens it as it is stored. */
function FileActions({ text, address, fileName, labels }: Readonly<{ text: string; address: string; fileName: string; labels: JsonContextLabels }>) {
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

/** What stands in place of the file while it is not there to show. */
function FileNotice({ status, labels }: Readonly<{ status: JsonContextFileState["status"]; labels: JsonContextLabels }>) {
  if (status === "loading") return <output className={styles.notice}>{labels.loading}</output>;
  if (status === "failed") return <p className={styles.notice} role="alert">{labels.failed}</p>;
  if (status !== "missing") return null;
  return (
    <div className={styles.notice} role="alert">
      <p>{labels.missing}</p>
      <p>{labels.missingHint} <code>{WRITE_COMMAND}</code></p>
    </div>
  );
}

/**
 * The JSON context of a documentation, shown in place of its pages: the whole
 * file as it is stored, to be handed to a model. As a `file` it is the text and
 * nothing else, the way a browser shows a JSON file, so whoever selects the
 * page takes the file. As a `page` the same text comes under its title, with
 * what it holds and the ways to copy it, save it and go back. A documentation
 * without the file says how it is written.
 */
export function JsonContextView({ address, fileName, backHref, labels, view, fetchFile }: Readonly<JsonContextViewProps>) {
  const titleId = useId();
  const file = useJsonContextFile(address, fetchFile);
  const ready = file.status === "ready" && address ? { ...file, address } : undefined;
  const isPage = view === "page";
  // A page is named by its title; the file has no title drawn, so its name is said.
  const name = isPage ? { "aria-labelledby": titleId } : { "aria-label": `${labels.title}: ${fileName}` };

  return (
    <main className={styles.view} {...name} data-testid="json-context-view" data-view={view} data-status={file.status}>
      {isPage && (
        <header className={styles.header}>
          <div className={styles.heading}>
            <h1 id={titleId} className={styles.title}>{labels.title}</h1>
            <p className={styles.description}>{labels.description}</p>
            {ready && <p className={styles.summary} data-testid="json-context-summary">{summaryLine(fileName, ready.summary, ready.text, labels)}</p>}
          </div>
          <ActionBar>
            <ActionLink label={labels.back} href={backHref} data-testid="json-context-back">
              <FiArrowLeft aria-hidden />
            </ActionLink>
            {ready && <FileActions text={ready.text} address={ready.address} fileName={fileName} labels={labels} />}
          </ActionBar>
        </header>
      )}
      <FileNotice status={file.status} labels={labels} />
      {ready && <pre className={styles.text} data-testid="json-context-text">{ready.text}</pre>}
    </main>
  );
}
