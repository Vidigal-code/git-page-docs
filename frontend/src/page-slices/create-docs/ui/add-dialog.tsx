"use client";

import { useId, useMemo, useState } from "react";
import { ModalSelect } from "@/shared/ui/modal-select";
import type { StudioTexts } from "../content";
import { ADDABLE_TYPES, LANGUAGE, VERSION, type AddableType } from "../model/containers";
import { languageName, USUAL_LANGUAGES } from "../model/languages";
import { isOneOf } from "../model/project";
import { SmallDialog } from "./small-dialog";
import styles from "./studio.module.css";

interface AddDialogProps {
  texts: StudioTexts;
  /** The language the names of the others are written in. */
  language: string;
  /** Adds what was asked for. What it throws is why it could not be added, and is said in the dialog. */
  onCreate: (type: AddableType, title: string) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

const isAddable = (value: string): value is AddableType => isOneOf(ADDABLE_TYPES, value);

/** What the name of each thing is called; a container and a page have a title. */
function nameLabel(type: AddableType, texts: StudioTexts): string {
  if (type === VERSION) return texts.versionName;
  return type === LANGUAGE ? texts.languageCode : texts.name;
}

/** Asks what to add to the documentation: the type of a container, a page made of several, a version or a language, and what it is called. */
export function AddDialog({ texts, language, onCreate, onCancel }: Readonly<AddDialogProps>) {
  const [type, setType] = useState<AddableType>("md");
  const [title, setTitle] = useState("");
  const titleId = useId();
  const languagesId = useId();
  const languages = useMemo(() => USUAL_LANGUAGES.map(code => ({ code, name: languageName(code, language) })), [language]);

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
        <label htmlFor={titleId} className={styles.fieldName}>{nameLabel(type, texts)}</label>
        <div className={styles.fieldControl}>
          <input id={titleId} type="text" className={styles.input} value={title} list={type === LANGUAGE ? languagesId : undefined} required autoFocus onChange={event => setTitle(event.target.value)} />
        </div>
      </div>
      {type === LANGUAGE && <>
        <datalist id={languagesId}>{languages.map(({ code, name }) => <option key={code} value={code} label={name} />)}</datalist>
        <p className={styles.hint}>{texts.languageHint}</p>
      </>}
    </SmallDialog>
  );
}
