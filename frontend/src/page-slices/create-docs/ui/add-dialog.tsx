"use client";

import { useId, useState } from "react";
import { ModalSelect } from "@/shared/ui/modal-select";
import type { StudioTexts } from "../content";
import { ADDABLE_TYPES, VERSION, type AddableType } from "../model/containers";
import { isOneOf } from "../model/project";
import { SmallDialog } from "./small-dialog";
import styles from "./studio.module.css";

interface AddDialogProps {
  texts: StudioTexts;
  /** Adds what was asked for. What it throws is why it could not be added, and is said in the dialog. */
  onCreate: (type: AddableType, title: string) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

const isAddable = (value: string): value is AddableType => isOneOf(ADDABLE_TYPES, value);

/** Asks what to add to the documentation: the type of a container, a page made of several or a version, and its title. */
export function AddDialog({ texts, onCreate, onCancel }: Readonly<AddDialogProps>) {
  const [type, setType] = useState<AddableType>("md");
  const [title, setTitle] = useState("");
  const titleId = useId();

  return (
    <SmallDialog title={texts.addTitle} submitLabel={texts.create} texts={texts} onSubmit={() => onCreate(type, title.trim())} onCancel={onCancel}>
      <div className={styles.field}>
        <span className={styles.fieldName}>{texts.type}</span>
        <div className={styles.fieldControl}>
          <ModalSelect label={texts.type} closeLabel={texts.close} value={type} options={ADDABLE_TYPES.map(id => ({ id, label: texts.types[id] }))}
            onValueChange={(chosen) => {
              if (isAddable(chosen)) setType(chosen);
            }} />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={titleId} className={styles.fieldName}>{type === VERSION ? texts.versionName : texts.name}</label>
        <div className={styles.fieldControl}>
          <input id={titleId} type="text" className={styles.input} value={title} required autoFocus onChange={event => setTitle(event.target.value)} />
        </div>
      </div>
    </SmallDialog>
  );
}
