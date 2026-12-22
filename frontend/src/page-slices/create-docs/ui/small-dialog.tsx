"use client";

import { useState, type ReactNode, type SubmitEvent } from "react";
import { useModalDialog } from "@/shared/lib/use-modal-dialog";
import { problemText, type StudioTexts } from "../content";
import styles from "./studio.module.css";

interface SmallDialogProps {
  title: string;
  /** What the button that does what was asked says. */
  submitLabel: string;
  texts: StudioTexts;
  /** Does what the dialog asks for. What it throws is why it could not be done, and is said in the dialog. */
  onSubmit: () => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
  /** The fields of the dialog. */
  children: ReactNode;
}

/** A small dialog at the center of the page that asks for a few values and does one thing with them. */
export function SmallDialog({ title, submitLabel, texts, onSubmit, onCancel, children }: Readonly<SmallDialogProps>) {
  const { dialogRef, closeOnCancel } = useModalDialog(onCancel);
  const [problem, setProblem] = useState("");

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    try {
      onSubmit();
    } catch (reason) {
      setProblem(problemText(texts, reason));
    }
  };

  return (
    <dialog ref={dialogRef} className={styles.smallDialog} aria-label={title} onCancel={closeOnCancel}>
      {/* What was wrong is said until something is written again. */}
      <form className={styles.smallDialogBody} onSubmit={submit} onChange={() => setProblem("")}>
        <h2 className={styles.dialogTitle}>{title}</h2>
        {children}
        {problem && <p className={styles.problem} role="alert">{problem}</p>}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.button} onClick={onCancel}>{texts.cancel}</button>
          <button type="submit" className={styles.primaryButton}>{submitLabel}</button>
        </div>
      </form>
    </dialog>
  );
}
