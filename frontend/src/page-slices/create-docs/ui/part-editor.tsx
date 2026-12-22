"use client";

import { useState, type KeyboardEvent } from "react";
import { FiX } from "@react-icons/all-files/fi/FiX";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { useModalDialog } from "@/shared/lib/use-modal-dialog";
import { ModalSelect } from "@/shared/ui/modal-select";
import { fill, problemText, type StudioTexts } from "../content";
import { VALUE_SHEET, canSave, closeSheets, openSheets, openingSheet, withSheetText, withSheetValue, type Sheet, type SheetKind } from "../model/editor";
import type { FormHints } from "../model/form";
import type { Part } from "../model/parts";
import { SHORTCUTS, commandOf } from "../model/shortcuts";
import { isTypingIn } from "./browser";
import { JsonForm } from "./json-form";
import { TabList } from "./tab-list";
import { TextPreview, hasPreview } from "./text-preview";
import styles from "./studio.module.css";

export interface PartEditorProps {
  /** What is edited, as its heading says it. */
  title: string;
  part: Part;
  /** What the form of the value of the part is helped with. */
  hints: FormHints;
  /** What the forms of its files are helped with. */
  documentHints: FormHints;
  /** The language of the user, for the names the form gives the items of a list. */
  language: string;
  texts: StudioTexts;
  /** The field the form shows alone when it opens. */
  field?: string;
  /** What the editor opens on: the options of the part, unless what it shows is asked for. */
  opensOn?: SheetKind;
  /** Saves the part. What it throws is why the part could not be saved, and is said in the editor. */
  onSave: (part: Part) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/**
 * The editor of one part of a documentation, over the whole page: its form
 * above, the JSON of that part alone below, each writing the other, and the
 * buttons that save or cancel. A part with files has a sheet for each of them
 * besides its options: a tab for each where there is room, and a list at the
 * center of a small screen.
 */
export function PartEditor({ title, part, hints, documentHints, language, texts, field = "", opensOn = "options", onSave, onCancel }: Readonly<PartEditorProps>) {
  const { dialogRef, closeOnCancel } = useModalDialog(onCancel);
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY);
  const [sheets, setSheets] = useState(() => openSheets(part));
  const [sheetId, setSheetId] = useState(() => openingSheet(sheets, opensOn, language));
  const [filter, setFilter] = useState(field);
  const [problem, setProblem] = useState("");
  const sheet = sheets.find(candidate => candidate.id === sheetId) ?? sheets[0];
  const isSavable = canSave(sheets);

  const update = (next: Sheet): void => {
    setProblem("");
    setSheets(current => current.map(candidate => (candidate.id === next.id ? next : candidate)));
  };
  const save = (): void => {
    if (!isSavable) return;
    try {
      onSave(closeSheets(part, sheets));
    } catch (reason) {
      setProblem(problemText(texts, reason));
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>): void => {
    if (commandOf(event, isTypingIn(event.target)) !== "save") return;
    event.preventDefault();
    save();
  };
  const sheetName = (candidate: Sheet): string =>
    (candidate.id === VALUE_SHEET ? texts.options : fill(texts.contentIn, { language: candidate.language || candidate.id }));

  return (
    <dialog ref={dialogRef} className={styles.editor} aria-label={title} onCancel={closeOnCancel} onKeyDown={onKeyDown}>
      <div className={styles.editorFrame}>
        <header className={styles.editorHeader}>
          <h2 className={styles.editorTitle}>{title}</h2>
          {sheets.length > 1 && (
            <div className={styles.sheetSelect}>
              {isSmallScreen ? (
                <ModalSelect label={texts.editing} closeLabel={texts.close} value={sheet.id} onValueChange={setSheetId}
                  options={sheets.map(candidate => ({ id: candidate.id, label: sheetName(candidate) }))} />
              ) : (
                <TabList label={texts.editing} selected={sheet.id} onSelect={setSheetId} className={styles.sheetTabs} tabClassName={styles.sheetTab}
                  tabs={sheets.map(candidate => ({ id: candidate.id, label: sheetName(candidate) }))} />
              )}
            </div>
          )}
          <button type="button" className={`${styles.iconButton} ${styles.editorClose}`} aria-label={texts.close} title={texts.close} onClick={onCancel}>
            <FiX aria-hidden />
          </button>
        </header>
        {sheet.value === undefined ? (
          <div className={styles.panes} data-panes={hasPreview(sheet.id) ? 2 : 1}>
            <section className={styles.pane} aria-label={texts.text}>
              <h3 className={styles.paneTitle}>{texts.text}</h3>
              <textarea key={sheet.id} className={styles.source} aria-label={texts.text} spellCheck={false} value={sheet.text}
                onChange={event => update(withSheetText(sheet, event.target.value))} />
            </section>
            {hasPreview(sheet.id) && (
              <section className={styles.pane} aria-label={texts.preview}>
                <h3 className={styles.paneTitle}>{texts.preview}</h3>
                <div className={styles.previewBody}><TextPreview path={sheet.id} text={sheet.text} label={texts.preview} /></div>
              </section>
            )}
          </div>
        ) : (
          <div className={styles.panes} data-panes={2}>
            <section className={styles.pane} aria-label={texts.form}>
              <div className={styles.paneHeading}>
                <h3 className={styles.paneTitle}>{texts.form}</h3>
                <input type="search" className={styles.filter} aria-label={texts.filter} placeholder={texts.filter} value={filter} onChange={event => setFilter(event.target.value)} />
              </div>
              <div className={styles.paneBody}>
                <JsonForm value={sheet.value} hints={sheet.id === VALUE_SHEET ? hints : documentHints} texts={texts} language={language} filter={filter}
                  onChange={value => update(withSheetValue(sheet, value))} />
              </div>
            </section>
            <section className={styles.pane} aria-label={texts.json}>
              <h3 className={styles.paneTitle}>{texts.json}</h3>
              <textarea key={sheet.id} className={styles.source} aria-label={texts.json} aria-invalid={sheet.error !== ""} spellCheck={false} value={sheet.text}
                onChange={event => update(withSheetText(sheet, event.target.value))} />
              {sheet.error && <p className={styles.problem} role="alert">{fill(texts.invalidJson, { detail: sheet.error })}</p>}
            </section>
          </div>
        )}
        <footer className={styles.editorFooter}>
          {problem && <p className={styles.problem} role="alert">{problem}</p>}
          <button type="button" className={styles.button} onClick={onCancel}>{texts.cancel}</button>
          <button type="button" className={styles.primaryButton} disabled={!isSavable} aria-keyshortcuts={SHORTCUTS.save.aria}
            title={fill(texts.shortcut, { label: texts.save, keys: SHORTCUTS.save.label })} onClick={save}>
            {texts.save}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
