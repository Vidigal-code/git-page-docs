"use client";

import { useId, useState } from "react";
import { ModalSelect } from "@/shared/ui/modal-select";
import type { StudioTexts } from "../content";
import { isOneOf } from "../model/project";
import { NEW_THEME_MODES, type NewTheme, type NewThemeMode, type ThemeSummary } from "../model/themes";
import { SmallDialog } from "./small-dialog";
import styles from "./studio.module.css";

interface NewThemeDialogProps {
  texts: StudioTexts;
  /** The themes a new one can start as a copy of. */
  themes: readonly ThemeSummary[];
  /** The theme the dialog offers to start from. */
  startsFrom: string;
  /** Makes the theme. What it throws is why it could not be made, and is said in the dialog. */
  onCreate: (theme: NewTheme) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

const isNewThemeMode = (value: string): value is NewThemeMode => isOneOf(NEW_THEME_MODES, value);

/** Asks what a new theme is called, which mode it is for, or whether it is two, and the theme it starts as a copy of. */
export function NewThemeDialog({ texts, themes, startsFrom, onCreate, onCancel }: Readonly<NewThemeDialogProps>) {
  const [name, setName] = useState("");
  const [mode, setMode] = useState<NewThemeMode>("pair");
  const [baseId, setBaseId] = useState(startsFrom);
  const [startsSite, setStartsSite] = useState(true);
  const nameId = useId();
  return (
    <SmallDialog title={texts.newTheme} submitLabel={texts.create} texts={texts} onSubmit={() => onCreate({ name: name.trim(), mode, baseId, startsSite })} onCancel={onCancel}>
      <div className={styles.field}>
        <label htmlFor={nameId} className={styles.fieldName}>{texts.themeName}</label>
        <div className={styles.fieldControl}>
          <input id={nameId} type="text" className={styles.input} value={name} required autoFocus onChange={event => setName(event.target.value)} />
        </div>
      </div>
      <div className={styles.field}>
        <span className={styles.fieldName}>{texts.themeMode}</span>
        <div className={styles.fieldControl}>
          <ModalSelect label={texts.themeMode} closeLabel={texts.close} value={mode} options={NEW_THEME_MODES.map(id => ({ id, label: texts.themeModes[id] }))}
            onValueChange={(chosen) => {
              if (isNewThemeMode(chosen)) setMode(chosen);
            }} />
        </div>
      </div>
      <div className={styles.field}>
        <span className={styles.fieldName}>{texts.themeBase}</span>
        <div className={styles.fieldControl}>
          <ModalSelect label={texts.themeBase} closeLabel={texts.close} value={baseId} options={themes.map(theme => ({ id: theme.id, label: theme.name }))} onValueChange={setBaseId} />
        </div>
      </div>
      <label className={styles.themeChoice}>
        <input type="checkbox" className={styles.checkbox} checked={startsSite} onChange={event => setStartsSite(event.target.checked)} />
        <span>{texts.startsSite}</span>
      </label>
    </SmallDialog>
  );
}
