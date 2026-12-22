"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { FiX } from "@react-icons/all-files/fi/FiX";
import { IconsManifest } from "react-icons/lib";
import { ICON_SETS, iconSetOf, listIconSet } from "@/shared/lib/react-icon-tag/resolve-react-icon-by-tag";
import { useModalDialog } from "@/shared/lib/use-modal-dialog";
import { ModalSelect } from "@/shared/ui/modal-select";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag/react-icon-by-tag";
import { fill, type StudioTexts } from "../content";
import styles from "./studio.module.css";

/** How many icons are drawn at first, and how many more each time more are asked for. */
const PAGE_SIZE = 120;

/** What each set of icons is called, by the name it is asked for with. */
const SET_NAMES: ReadonlyMap<string, string> = new Map(IconsManifest.map(set => [set.id, set.name]));
const SETS = ICON_SETS.map(id => ({ id, label: SET_NAMES.get(id.toLowerCase()) ?? id })).sort((one, other) => one.label.localeCompare(other.label));

interface IconPickerProps {
  texts: StudioTexts;
  /** The icon the field names now. */
  value: string;
  onChoose: (tag: string) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/**
 * Every icon a field can name, at the center of the page: the sets there are,
 * a search by name and the icons themselves, which one click chooses. A set is
 * fetched when it is opened, and is drawn a part at a time.
 */
export function IconPicker({ texts, value, onChoose, onCancel }: Readonly<IconPickerProps>) {
  const { dialogRef, closeOnCancel } = useModalDialog(onCancel);
  const [set, setSet] = useState(() => iconSetOf(value) ?? SETS[0].id);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  // The names of the set that is open; null until they arrive.
  const [listed, setListed] = useState<{ set: string; names: string[] } | null>(null);
  const searchId = useId();

  useEffect(() => {
    let isCurrent = true;
    listIconSet(set).then((names) => {
      if (isCurrent) setListed({ set, names });
    });
    return () => {
      isCurrent = false;
    };
  }, [set]);

  const names = listed?.set === set ? listed.names : null;
  const asked = query.trim().toLowerCase();
  const found = useMemo(() => (names ?? []).filter(name => name.toLowerCase().includes(asked)), [names, asked]);
  const open = (next: string): void => {
    setSet(next);
    setShown(PAGE_SIZE);
  };

  return (
    <dialog ref={dialogRef} className={`${styles.smallDialog} ${styles.pickerDialog}`} aria-label={texts.chooseIcon} onCancel={closeOnCancel}>
      <div className={styles.smallDialogBody}>
        <header className={styles.pickerHeader}>
          <h2 className={styles.dialogTitle}>{texts.chooseIcon}</h2>
          <button type="button" className={styles.iconButton} aria-label={texts.close} title={texts.close} onClick={onCancel}><FiX aria-hidden /></button>
        </header>
        <div className={styles.pickerTools}>
          <ModalSelect label={texts.iconFamily} closeLabel={texts.close} value={set} options={SETS} onValueChange={open} />
          <input id={searchId} type="search" className={styles.input} aria-label={texts.iconSearch} placeholder={texts.iconSearch} value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setShown(PAGE_SIZE);
            }} />
        </div>
        <output className={styles.hint}>{names ? fill(texts.iconCount, { count: found.length }) : " "}</output>
        <div className={styles.iconGrid} aria-busy={names === null}>
          {found.slice(0, shown).map(name => (
            <button key={name} type="button" className={styles.iconCell} aria-label={name} title={name} aria-pressed={name === value} onClick={() => onChoose(name)}>
              <ReactIconByTag tag={name} />
            </button>
          ))}
        </div>
        {names !== null && found.length === 0 && <p className={styles.hint}>{texts.noIcon}</p>}
        {found.length > shown && (
          <button type="button" className={styles.button} onClick={() => setShown(shown + PAGE_SIZE)}>{texts.moreIcons}</button>
        )}
      </div>
    </dialog>
  );
}
