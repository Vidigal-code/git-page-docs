"use client";

import { useId, type Dispatch } from "react";
import { CODE_LANGUAGES, type CodeLanguage } from "@/entities/docs";
import { ModalSelect } from "@/shared/ui/modal-select";
import { CODE_LANGUAGE_NAMES } from "@/widgets/docs-shell";
import type { StudioTexts } from "../content";
import type { CodeDraft, DraftAction, DraftField, StepDraft, StepField } from "../model/code-draft";
import styles from "./code-studio.module.css";

const LANGUAGE_OPTIONS = CODE_LANGUAGES.map((language) => ({ id: language, label: CODE_LANGUAGE_NAMES[language] }));

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  testId: string;
  /** Rows of a field that takes several lines; one line when absent. */
  rows?: number;
  /** Program text: fixed-width, without the help a keyboard gives to prose. */
  code?: boolean;
}

/** One named field: a line of text, or several when `rows` is given. */
function Field({ label, value, onChange, placeholder, testId, rows, code = false }: Readonly<FieldProps>) {
  const id = useId();
  const className = code ? `${styles.control} ${styles.code}` : styles.control;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}</label>
      {rows
        ? <textarea id={id} className={className} value={value} rows={rows} placeholder={placeholder} spellCheck={!code} autoCapitalize={code ? "off" : undefined} autoCorrect={code ? "off" : undefined} onChange={(event) => onChange(event.target.value)} data-testid={testId} />
        : <input id={id} className={className} type="text" value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} data-testid={testId} />}
    </div>
  );
}

interface StepEditorProps {
  step: StepDraft;
  position: number;
  texts: StudioTexts;
  dispatch: Dispatch<DraftAction>;
}

/** The fields of one step of the debugger. */
function StepEditor({ step, position, texts, dispatch }: Readonly<StepEditorProps>) {
  const name = `${texts.step} ${position}`;
  const set = (field: StepField) => (value: string) => dispatch({ type: "step", id: step.id, field, value });
  const testId = (field: string) => `studio-step-${position}-${field}`;
  return (
    <li className={styles.step} data-testid={`studio-step-${position}`}>
      <div className={styles.stepHeader}>
        <h4 className={styles.stepTitle}>{name}</h4>
        <button type="button" className={styles.button} onClick={() => dispatch({ type: "removeStep", id: step.id })} aria-label={`${texts.removeStep}: ${name}`} data-testid={testId("remove")}>{texts.removeStep}</button>
      </div>
      <div className={styles.stepFields}>
        <Field label={texts.line} value={step.line} onChange={set("line")} placeholder="1" testId={testId("line")} />
        <Field label={texts.stack} value={step.stack} onChange={set("stack")} placeholder={texts.stackPlaceholder} testId={testId("stack")} />
        <Field label={texts.variables} value={step.variables} onChange={set("variables")} placeholder={texts.variablesPlaceholder} rows={3} code testId={testId("variables")} />
        <Field label={texts.output} value={step.output} onChange={set("output")} rows={3} code testId={testId("output")} />
        <Field label={texts.note} value={step.note} onChange={set("note")} testId={testId("note")} />
      </div>
    </li>
  );
}

interface CodeStudioFormProps {
  draft: CodeDraft;
  texts: StudioTexts;
  dispatch: Dispatch<DraftAction>;
}

/** Everything the user writes: the language, the program, what it reads and prints, and its steps. */
export function CodeStudioForm({ draft, texts, dispatch }: Readonly<CodeStudioFormProps>) {
  const set = (field: DraftField) => (value: string) => dispatch({ type: "field", field, value });
  return (
    <form className={styles.form} onSubmit={(event) => event.preventDefault()} data-testid="studio-form">
      <div className={styles.row}>
        <div className={styles.field}>
          <span className={styles.label}>{texts.language}</span>
          <ModalSelect label={texts.language} closeLabel={texts.close} value={draft.language} options={LANGUAGE_OPTIONS} onValueChange={(language) => dispatch({ type: "language", language: language as CodeLanguage })} />
        </div>
        <Field label={texts.programTitle} value={draft.title} onChange={set("title")} placeholder={texts.programTitlePlaceholder} testId="studio-title" />
      </div>
      <Field label={texts.program} value={draft.source} onChange={set("source")} rows={12} code testId="studio-source" />
      <div className={styles.row}>
        <Field label={texts.input} value={draft.input} onChange={set("input")} rows={3} code testId="studio-input" />
        <Field label={texts.expectedOutput} value={draft.output} onChange={set("output")} rows={3} code testId="studio-output" />
      </div>

      <section className={styles.steps} aria-label={texts.steps}>
        <h3 className={styles.sectionTitle}>{texts.steps}</h3>
        <p className={styles.hint}>{texts.stepsHint}</p>
        {draft.steps.length === 0
          ? <p className={styles.hint} data-testid="studio-no-steps">{texts.noSteps}</p>
          : <ol className={styles.stepList}>
            {draft.steps.map((step, index) => <StepEditor key={step.id} step={step} position={index + 1} texts={texts} dispatch={dispatch} />)}
          </ol>}
        <div className={styles.actions}>
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => dispatch({ type: "addStep" })} data-testid="studio-add-step">{texts.addStep}</button>
          <button type="button" className={styles.button} onClick={() => dispatch({ type: "language", language: draft.language })} data-testid="studio-start-over">{texts.startOver}</button>
          <button type="button" className={styles.button} onClick={() => dispatch({ type: "clear" })} data-testid="studio-clear">{texts.startEmpty}</button>
        </div>
      </section>
    </form>
  );
}
