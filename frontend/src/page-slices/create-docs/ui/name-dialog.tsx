"use client";

import { useId, useState } from "react";
import type { StudioTexts } from "../content";
import { SmallDialog } from "./small-dialog";
import styles from "./studio.module.css";

interface NameDialogProps {
  title: string;
  /** What the name is of, above its field. */
  label: string;
  /** What is said under the field about what the name is given to. */
  hint?: string;
  texts: StudioTexts;
  /** Does what the dialog asks for with the name. What it throws is why it could not be done, and is said in the dialog. */
  onCreate: (name: string) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/** Asks the name of something that is added to the documentation. */
export function NameDialog({ title, label, hint, texts, onCreate, onCancel }: Readonly<NameDialogProps>) {
  const [name, setName] = useState("");
  const nameId = useId();
  return (
    <SmallDialog title={title} submitLabel={texts.create} texts={texts} onSubmit={() => onCreate(name.trim())} onCancel={onCancel}>
      <div className={styles.field}>
        <label htmlFor={nameId} className={styles.fieldName}>{label}</label>
        <div className={styles.fieldControl}>
          <input id={nameId} type="text" className={styles.input} value={name} required autoFocus onChange={event => setName(event.target.value)} />
        </div>
      </div>
      {hint && <p className={styles.hint}>{hint}</p>}
    </SmallDialog>
  );
}
