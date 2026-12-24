"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { NativeSelect } from "@/shared/ui/native-select/native-select";
import { SelectionDialog, readThemeVars, type SelectionDialogOption } from "@/shared/ui/selection-dialog";
import styles from "./modal-select.module.css";

/** Keys that open the list of a select. */
const OPEN_KEYS: ReadonlySet<string> = new Set(["Enter", " ", "ArrowDown", "ArrowUp"]);

interface ModalSelectProps {
  /** Accessible name of the select and heading of its dialog. */
  label: string;
  closeLabel?: string;
  value: string;
  options: ReadonlyArray<SelectionDialogOption>;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

/**
 * A select whose options open in a dialog at the center of small screens,
 * where a list anchored to the field has no room; larger screens keep the
 * list of the field itself.
 */
export function ModalSelect({ label, closeLabel, value, options, onValueChange, disabled = false }: Readonly<ModalSelectProps>) {
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY);
  const controlRef = useRef<HTMLSpanElement | null>(null);
  /** Theme of the dialog while it is open: it is drawn outside the themed page. */
  const [dialogTheme, setDialogTheme] = useState<CSSProperties | null>(null);
  const asDialog = isSmallScreen && !disabled;

  const open = () => {
    if (controlRef.current) setDialogTheme(readThemeVars(controlRef.current));
  };
  const close = () => {
    setDialogTheme(null);
    controlRef.current?.querySelector("select")?.focus();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLSelectElement>) => {
    if (!asDialog || !OPEN_KEYS.has(event.key)) return;
    event.preventDefault();
    open();
  };

  return (
    <span ref={controlRef} className={styles.control}>
      <NativeSelect value={value} aria-label={label} aria-haspopup={asDialog ? "dialog" : undefined} disabled={disabled}
        onChange={(event) => onValueChange(event.target.value)} onKeyDown={onKeyDown}>
        {options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
      </NativeSelect>
      {/* Over the field on small screens: a press opens the dialog instead of the list of the field. The keyboard reaches the field itself. */}
      {asDialog && <button type="button" className={styles.opener} tabIndex={-1} aria-hidden onClick={open} />}
      {asDialog && dialogTheme && (
        <SelectionDialog title={label} closeLabel={closeLabel} options={options} selectedId={value} themeVarsStyle={dialogTheme}
          // The field has the focus back before it tells its value, which may take the focus to somewhere else.
          onSelect={(id) => { close(); onValueChange(id); }} onClose={close} />
      )}
    </span>
  );
}
