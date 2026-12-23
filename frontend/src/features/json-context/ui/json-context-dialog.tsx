"use client";

import { useId, useState } from "react";
import { useModalDialog } from "@/shared/lib/use-modal-dialog";
import { ActionBar, ActionButton } from "@/shared/ui/action-bar";
import { FiX } from "@/shared/ui/fallback-icons";
import { TabList } from "@/shared/ui/tab-list";
import type { JsonContextLabels } from "../model/json-context-labels";
import type { JsonContextLanguageFile, JsonContextLanguageFiles } from "../model/json-context-language-file";
import { useJsonContextFile } from "../model/use-json-context-file";
import { FileActions, FileNotice, summaryLine } from "./json-context-file";
import styles from "./json-context-dialog.module.css";

export interface JsonContextDialogProps {
  /** The file of each language the documentation is written in, in the order they are offered. */
  files: JsonContextLanguageFiles;
  /** The language being read: its file is the one shown first. */
  language: string;
  fileName: string;
  labels: JsonContextLabels;
  closeLabel?: string;
  /** Kept between renders by the owner: the dialog listens with it while it is open. */
  onClose: () => void;
  /** For tests: what fetches a file. */
  fetchFile?: typeof fetch;
}

type LanguageFileProps = Pick<JsonContextDialogProps, "fileName" | "labels" | "fetchFile"> & { file: JsonContextLanguageFile };

/**
 * The file of one language: what it holds, what is done with it and its text
 * as it is stored. The whole of it scrolls under the line that says what it
 * holds, by keyboard too.
 */
function LanguageFile({ file, fileName, labels, fetchFile }: Readonly<LanguageFileProps>) {
  const state = useJsonContextFile(file.address, fetchFile);
  const ready = state.status === "ready" ? state : undefined;

  return (
    <div className={styles.file} role="tabpanel" tabIndex={0} aria-label={file.label} data-status={state.status} data-testid="json-context-dialog-file">
      <div className={styles.fileBar}>
        <p className={styles.summary} data-testid="json-context-dialog-summary">{ready ? summaryLine(fileName, ready.summary, ready.text, labels) : fileName}</p>
        {ready && (
          <ActionBar>
            <FileActions text={ready.text} address={file.address} fileName={fileName} labels={labels} />
          </ActionBar>
        )}
      </div>
      <FileNotice status={state.status} labels={labels} className={styles.notice} />
      {ready && <pre className={styles.text} data-testid="json-context-dialog-text">{ready.text}</pre>}
    </div>
  );
}

/**
 * The JSON context of a documentation in a dialog over its pages: the file of
 * each language it is written in, one at a time, starting with the language
 * being read. A file is fetched when its language is chosen and shown whole,
 * as it is stored, with the ways to copy it, to save it and to open it in the
 * browser as the file itself. A language without the file says how it is
 * written. A native modal dialog: it keeps the keyboard inside, closes with
 * Escape or a press outside and returns the focus to what opened it.
 */
export function JsonContextDialog({ files, language, fileName, labels, closeLabel = "Close", onClose, fetchFile }: Readonly<JsonContextDialogProps>) {
  const { dialogRef, closeOnCancel } = useModalDialog(onClose);
  const titleId = useId();
  const [chosen, setChosen] = useState(language);
  // The language being read may have no file to offer: the first one that has is shown.
  const file = files.find(candidate => candidate.language === chosen) ?? files[0];

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onCancel={closeOnCancel} data-testid="json-context-dialog">
      <div className={styles.surface}>
        <header className={styles.header}>
          <div className={styles.heading}>
            <h2 id={titleId} className={styles.title}>{labels.title}</h2>
            <p className={styles.description}>{labels.description}</p>
          </div>
          <ActionButton label={closeLabel} onClick={onClose} data-testid="json-context-dialog-close">
            <FiX aria-hidden />
          </ActionButton>
        </header>
        <TabList label={labels.languages} tabs={files.map(({ language: id, label }) => ({ id, label }))} selected={file.language} onSelect={setChosen}
          className={styles.languages} tabClassName={styles.language} />
        <LanguageFile file={file} fileName={fileName} labels={labels} fetchFile={fetchFile} />
      </div>
    </dialog>
  );
}
