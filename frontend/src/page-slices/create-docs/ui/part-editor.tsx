"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FiMaximize2 } from "@react-icons/all-files/fi/FiMaximize2";
import { FiMinimize2 } from "@react-icons/all-files/fi/FiMinimize2";
import { FiX } from "@react-icons/all-files/fi/FiX";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { usePanelDialog } from "@/shared/lib/use-panel-dialog";
import { ModalSelect } from "@/shared/ui/modal-select";
import { TabList } from "@/shared/ui/tab-list";
import { fill, problemText, type StudioTexts } from "../content";
import { VALUE_SHEET, brokenLayout, canSave, closeSheets, openSheets, openingSheet, placeOf, withSheetText, withSheetValue, type PressedText, type Sheet, type SheetKind, type SheetProblem } from "../model/editor";
import { fieldLabel, type FormHints } from "../model/form";
import type { Part } from "../model/parts";
import { SHORTCUTS, commandOf } from "../model/shortcuts";
import { isTypingIn } from "./browser";
import { JsonForm, type JsonFormProps } from "./json-form";
import { TextPreview, hasPreview } from "./text-preview";
import { useSpacedDraft } from "./use-spaced-draft";
import styles from "./studio.module.css";

/** The most sheets a part has a tab for: with more, they would take the room of what is edited. */
const MAX_TABS = 5;

/** What an editor that was not opened by a press on the page opens at. */
const NOTHING_PRESSED: readonly PressedText[] = [];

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
  /** What was pressed in the page: the text of the file the editor opens on is written from where it says it. */
  at?: readonly PressedText[];
  /** Draws the form of a value of the part in a shape of its own, in place of the plain one; it is given what that one is. */
  renderForm?: (form: JsonFormProps) => ReactNode;
  /** What a file of the part is called, for a part whose files are not the same one in each language. */
  nameSheet?: (sheet: Sheet) => string;
  /** Tells which sheet of the part is in front. Has to be the same function between renders. */
  onSheet?: (id: string) => void;
  /**
   * Shows the part as it is being written, before it is saved. What it throws
   * is why the part cannot be shown, and is said in the editor. Has to be the
   * same function between renders.
   */
  onDraft?: (part: Part) => void;
  /** Saves the part. What it throws is why the part could not be saved, and is said in the editor. */
  onSave: (part: Part) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/**
 * The editor of one part of a documentation, beside the page that shows the
 * part as it is written: its form above, the JSON of that part alone below,
 * each writing the other, and the buttons that save or cancel. It stands at
 * the side of a wide screen and under the page of a narrow one, and covers the
 * page when it is asked to. A part with files has a sheet for each of them
 * besides its options: a tab for each where there is room, and a list to
 * choose from on a small screen or when they are many.
 */
export function PartEditor({ title, part, hints, documentHints, language, texts, field = "", opensOn = "options", at = NOTHING_PRESSED, renderForm, nameSheet, onSheet, onDraft, onSave, onCancel }: Readonly<PartEditorProps>) {
  const { dialogRef, closeOnEscape } = usePanelDialog(onCancel);
  const sourceRef = useRef<HTMLTextAreaElement>(null);
  const spaced = useSpacedDraft();
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY);
  const [opened] = useState(() => openSheets(part));
  const [sheets, setSheets] = useState(opened);
  const [sheetId, setSheetId] = useState(() => openingSheet(sheets, opensOn, language));
  const [filter, setFilter] = useState(field);
  const [problem, setProblem] = useState("");
  const [isFull, setIsFull] = useState(false);
  const sheet = sheets.find(candidate => candidate.id === sheetId) ?? sheets[0];
  // What would break the layout of the page is neither drawn nor saved.
  const broken = useMemo(() => brokenLayout(opened, sheets), [opened, sheets]);
  const refused = useMemo(() => broken.filter(problem => problem.sheet.id === sheetId).map(({ path }) => path), [broken, sheetId]);
  const isSavable = canSave(sheets) && broken.length === 0;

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

  useEffect(() => {
    // What the editor opened with is what the page already shows. A sheet that cannot be read keeps the page as it was last shown.
    if (!onDraft || sheets === opened || !isSavable) return undefined;
    return spaced(() => {
      try {
        onDraft(closeSheets(part, sheets));
      } catch (reason) {
        setProblem(problemText(texts, reason));
      }
    });
  }, [isSavable, onDraft, opened, part, sheets, spaced, texts]);

  useEffect(() => onSheet?.(sheet.id), [onSheet, sheet.id]);

  // The text of a file opens where it says what was pressed in the page, ready to be written from there.
  useEffect(() => {
    const source = sourceRef.current;
    const place = source ? placeOf(source.value, at) : undefined;
    if (!source || place === undefined) return;
    source.setSelectionRange(place, place);
    // A field that takes the focus shows where its caret is.
    source.focus();
  }, [at]);

  // The keys that save are heard wherever the focus is: the page beside the editor is used while it is open.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || commandOf(event, isTypingIn(event.target)) !== "save") return;
      event.preventDefault();
      save();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const sheetName = (candidate: Sheet): string => {
    if (candidate.id === VALUE_SHEET) return texts.options;
    return nameSheet?.(candidate) ?? fill(texts.contentIn, { language: candidate.language || candidate.id });
  };
  const formOf = (value: JsonFormProps["value"]): JsonFormProps => ({
    value,
    hints: sheet.id === VALUE_SHEET ? hints : documentHints,
    texts,
    language,
    filter,
    refused,
    onChange: next => update(withSheetValue(sheet, next)),
  });
  /** What is refused, where it is, and what it has to be for the page to keep its layout. */
  const layoutText = ({ sheet: said, path, detail, limits }: SheetProblem): string => {
    const field = fieldLabel(said.id === sheet.id ? path : [sheetName(said), ...path]);
    return limits ? fill(texts.layoutLimits, { field, ...limits }) : fill(texts.layoutStyle, { field, detail });
  };
  const sizeLabel = isFull ? texts.editorBeside : texts.editorFull;

  return (
    <dialog ref={dialogRef} className={styles.editor} data-size={isFull ? "full" : "docked"} aria-label={title} onKeyDown={closeOnEscape}>
      <div className={styles.editorFrame}>
        <header className={styles.editorHeader}>
          <h2 className={styles.editorTitle}>{title}</h2>
          {sheets.length > 1 && (
            <div className={styles.sheetSelect}>
              {isSmallScreen || sheets.length > MAX_TABS ? (
                <ModalSelect label={texts.editing} closeLabel={texts.close} value={sheet.id} onValueChange={setSheetId}
                  options={sheets.map(candidate => ({ id: candidate.id, label: sheetName(candidate) }))} />
              ) : (
                <TabList label={texts.editing} selected={sheet.id} onSelect={setSheetId} className={styles.sheetTabs} tabClassName={styles.sheetTab}
                  tabs={sheets.map(candidate => ({ id: candidate.id, label: sheetName(candidate) }))} />
              )}
            </div>
          )}
          <button type="button" className={`${styles.iconButton} ${styles.editorSize}`} aria-label={sizeLabel} title={sizeLabel} aria-pressed={isFull} onClick={() => setIsFull(!isFull)}>
            {isFull ? <FiMinimize2 aria-hidden /> : <FiMaximize2 aria-hidden />}
          </button>
          <button type="button" className={`${styles.iconButton} ${styles.editorClose}`} aria-label={texts.close} title={texts.close} onClick={onCancel}>
            <FiX aria-hidden />
          </button>
        </header>
        {sheet.value === undefined ? (
          <div className={styles.panes} data-panes={hasPreview(sheet.id) ? 2 : 1}>
            <section className={styles.pane} aria-label={texts.text}>
              <h3 className={styles.paneTitle}>{texts.text}</h3>
              <textarea ref={sourceRef} key={sheet.id} className={styles.source} aria-label={texts.text} spellCheck={false} value={sheet.text}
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
                {/* The files say the same thing in each language, so one form goes from a file to the next with what it has open and found; the options are another form. */}
                <Fragment key={sheet.id === VALUE_SHEET ? "options" : "content"}>{renderForm ? renderForm(formOf(sheet.value)) : <JsonForm {...formOf(sheet.value)} />}</Fragment>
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
          {(problem || broken.length > 0) && <p className={styles.problem} role="alert">{broken.length > 0 ? layoutText(broken[0]) : problem}</p>}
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
