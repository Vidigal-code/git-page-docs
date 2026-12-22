"use client";

import { useId, useState } from "react";
import type { StudioTexts } from "../content";
import type { FolderNames } from "../model/folders";
import { SmallDialog } from "./small-dialog";
import styles from "./studio.module.css";

interface FoldersDialogProps {
  texts: StudioTexts;
  /** The names the project gives its folders now. */
  names: FolderNames;
  /** Gives the folders their names. What it throws is why a name cannot be used, and is said in the dialog. */
  onSave: (names: FolderNames) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/** Asks what the project calls the folder of its documentation and the folder of its layouts. */
export function FoldersDialog({ texts, names, onSave, onCancel }: Readonly<FoldersDialogProps>) {
  const [docs, setDocs] = useState(names.docs);
  const [layouts, setLayouts] = useState(names.layouts);
  const docsId = useId();
  const layoutsId = useId();
  return (
    <SmallDialog title={texts.foldersTitle} submitLabel={texts.save} texts={texts} onSubmit={() => onSave({ docs, layouts })} onCancel={onCancel}>
      <div className={styles.field}>
        <label htmlFor={docsId} className={styles.fieldName}>{texts.docsFolder}</label>
        <div className={styles.fieldControl}>
          <input id={docsId} type="text" className={styles.input} value={docs} required spellCheck={false} autoFocus onChange={event => setDocs(event.target.value)} />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={layoutsId} className={styles.fieldName}>{texts.layoutsFolder}</label>
        <div className={styles.fieldControl}>
          <input id={layoutsId} type="text" className={styles.input} value={layouts} required spellCheck={false} onChange={event => setLayouts(event.target.value)} />
        </div>
      </div>
      <p className={styles.hint}>{texts.foldersHint}</p>
    </SmallDialog>
  );
}
