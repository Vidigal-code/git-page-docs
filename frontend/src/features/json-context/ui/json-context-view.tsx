"use client";

import { useId } from "react";
import type { JsonContextView as JsonContextViewKind } from "@gitpagedocs/tools/json-context/viewer";
import { ActionBar, ActionLink } from "@/shared/ui/action-bar";
import { FiArrowLeft } from "@/shared/ui/fallback-icons";
import type { JsonContextLabels } from "../model/json-context-labels";
import { useJsonContextFile } from "../model/use-json-context-file";
import { FileActions, FileNotice, summaryLine } from "./json-context-file";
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
      <FileNotice status={file.status} labels={labels} className={styles.notice} />
      {ready && <pre className={styles.text} data-testid="json-context-text">{ready.text}</pre>}
    </main>
  );
}
