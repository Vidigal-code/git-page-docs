"use client";

import { useId, useState } from "react";
import type { StudioTexts } from "../content";
import { SmallDialog } from "./small-dialog";
import styles from "./studio.module.css";

interface PathDialogProps {
  texts: StudioTexts;
  /** The path the file has now. */
  path: string;
  /** Gives the file another path. What it throws is why it could not, and is said in the dialog. */
  onRename: (to: string) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/** Asks for the path a file is given: another name, another folder, or both. */
export function PathDialog({ texts, path, onRename, onCancel }: Readonly<PathDialogProps>) {
  const [to, setTo] = useState(path);
  const pathId = useId();

  return (
    <SmallDialog title={texts.rename} submitLabel={texts.rename} texts={texts} onSubmit={() => onRename(to.trim())} onCancel={onCancel}>
      <div className={styles.field}>
        <label htmlFor={pathId} className={styles.fieldName}>{texts.path}</label>
        <div className={styles.fieldControl}>
          <input id={pathId} type="text" className={styles.input} value={to} required autoFocus spellCheck={false} onChange={event => setTo(event.target.value)} />
        </div>
      </div>
    </SmallDialog>
  );
}
