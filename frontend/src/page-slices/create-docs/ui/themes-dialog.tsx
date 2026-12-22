"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiFolder } from "@react-icons/all-files/fi/FiFolder";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { FiUpload } from "@react-icons/all-files/fi/FiUpload";
import { FiX } from "@react-icons/all-files/fi/FiX";
import { useModalDialog } from "@/shared/lib/use-modal-dialog";
import { fill, problemText, type StudioTexts } from "../content";
import type { ThemeSummary } from "../model/themes";
import styles from "./studio.module.css";

/** The files a template is chosen among. */
const TEMPLATE_FILES = ".json,application/json";

interface ThemesDialogProps {
  texts: StudioTexts;
  /** Every theme there is: the ones of the project, then the official ones. */
  themes: readonly ThemeSummary[];
  /** Makes the site offer the official themes named. What it throws is why it cannot, and is said in the dialog. */
  onSave: (ids: string[]) => void;
  onNew: () => void;
  /** Brings in what the file of a template says. What it throws is why it cannot, and is said in the dialog. */
  onImport: (text: string) => void;
  onFolders: () => void;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/**
 * The themes of the site, at the center of the page: which of the official
 * ones it offers, the themes of the project, which are edited and removed, and
 * what makes a new one, brings one in from a file and names the folders.
 */
export function ThemesDialog({ texts, themes, onSave, onNew, onImport, onFolders, onEdit, onRemove, onCancel }: Readonly<ThemesDialogProps>) {
  const { dialogRef, closeOnCancel } = useModalDialog(onCancel);
  const official = useMemo(() => themes.filter(theme => !theme.isOwn), [themes]);
  const offered = useMemo<ReadonlySet<string>>(() => new Set(official.filter(theme => theme.isOffered).map(theme => theme.id)), [official]);
  // The ticks are what the project offers until one of them is changed. From then on they are what was ticked, whatever the project comes to offer, as it does once a template is brought in.
  const [ticked, setTicked] = useState<ReadonlySet<string> | null>(null);
  const chosen = ticked ?? offered;
  const [query, setQuery] = useState("");
  const [problem, setProblem] = useState("");
  const templateInput = useRef<HTMLInputElement>(null);
  const asked = query.trim().toLowerCase();
  const found = themes.filter(theme => theme.name.toLowerCase().includes(asked) || theme.id.includes(asked));
  const own = themes.length - official.length;

  const toggle = (id: string): void => {
    setProblem("");
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setTicked(next);
  };
  const save = (): void => {
    try {
      onSave(official.filter(theme => chosen.has(theme.id)).map(theme => theme.id));
    } catch (reason) {
      setProblem(problemText(texts, reason));
    }
  };
  /** Reads the file that was chosen and hands over what it says. A file that cannot be read or is no template is said here, over which nothing else is seen. */
  const bringIn = (event: ChangeEvent<HTMLInputElement>): void => {
    const [file] = Array.from(event.target.files ?? []);
    // The same file can be chosen again after it was corrected.
    event.target.value = "";
    if (!file) return;
    setProblem("");
    file.text().then(onImport).catch((reason: unknown) => setProblem(problemText(texts, reason)));
  };

  return (
    <dialog ref={dialogRef} className={`${styles.smallDialog} ${styles.pickerDialog}`} aria-label={texts.themesTitle} onCancel={closeOnCancel}>
      <div className={styles.smallDialogBody}>
        <header className={styles.pickerHeader}>
          <h2 className={styles.dialogTitle}>{texts.themesTitle}</h2>
          <button type="button" className={styles.iconButton} aria-label={texts.close} title={texts.close} onClick={onCancel}><FiX aria-hidden /></button>
        </header>
        <div className={styles.dialogTools}>
          <button type="button" className={styles.button} onClick={onNew}><FiPlus aria-hidden />{texts.newTheme}</button>
          <button type="button" className={styles.button} onClick={() => templateInput.current?.click()}><FiUpload aria-hidden />{texts.importTheme}</button>
          <input ref={templateInput} type="file" hidden accept={TEMPLATE_FILES} aria-label={texts.importTheme} onChange={bringIn} />
          <button type="button" className={styles.button} onClick={onFolders}><FiFolder aria-hidden />{texts.folders}</button>
        </div>
        <p className={styles.hint}>{texts.themesHint}</p>
        <div className={styles.pickerTools}>
          <input type="search" className={styles.input} aria-label={texts.themeSearch} placeholder={texts.themeSearch} value={query} onChange={event => setQuery(event.target.value)} />
          <button type="button" className={styles.button} onClick={() => setTicked(new Set(official.map(theme => theme.id)))}>{texts.officialThemes}</button>
        </div>
        <output className={styles.hint}>{fill(texts.offered, { count: chosen.size + own, total: themes.length })}</output>
        <ul className={styles.themeList}>
          {found.map(theme => (
            <li key={theme.id} className={styles.themeRow}>
              {theme.isOwn ? (
                <>
                  <span className={styles.themeName}>{theme.name}</span>
                  <span className={styles.themeBadge}>{texts.ownTheme}</span>
                </>
              ) : (
                <label className={styles.themeChoice}>
                  <input type="checkbox" className={styles.checkbox} checked={chosen.has(theme.id)} onChange={() => toggle(theme.id)} />
                  <span className={styles.themeName}>{theme.name}</span>
                </label>
              )}
              <span className={styles.themeBadge} data-mode={theme.mode}>{texts.themeModes[theme.mode]}</span>
              {theme.isOwn && (
                <span className={styles.itemActions}>
                  <button type="button" className={styles.iconButton} aria-label={`${texts.edit}: ${theme.name}`} title={texts.edit} onClick={() => onEdit(theme.id)}><FiEdit2 aria-hidden /></button>
                  <button type="button" className={styles.iconButton} aria-label={`${texts.remove}: ${theme.name}`} title={texts.remove} onClick={() => onRemove(theme.id)}><FiTrash2 aria-hidden /></button>
                </span>
              )}
            </li>
          ))}
        </ul>
        {found.length === 0 && <p className={styles.hint}>{texts.noTheme}</p>}
        {problem && <p className={styles.problem} role="alert">{problem}</p>}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.button} onClick={onCancel}>{texts.cancel}</button>
          <button type="button" className={styles.primaryButton} onClick={save}>{texts.save}</button>
        </div>
      </div>
    </dialog>
  );
}
