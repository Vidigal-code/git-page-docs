"use client";

import { useCallback, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { FiImage } from "@react-icons/all-files/fi/FiImage";
import { FiList } from "@react-icons/all-files/fi/FiList";
import { ReactIconByTag } from "@/shared/ui/react-icon-by-tag/react-icon-by-tag";
import { SelectionDialog, readThemeVars } from "@/shared/ui/selection-dialog";
import type { StudioTexts } from "../content";
import type { Choice, NumberRange } from "../model/form";
import styles from "./studio.module.css";

// The icons are a dialog of their own, fetched when a field that names one is reached for.
const IconPicker = dynamic(() => import("./icon-picker").then(module => module.IconPicker), { ssr: false });
/** Fetches the dialog of the icons ahead of the click that opens it, so that click shows it at once. */
const warmIconPicker = (): void => {
  void import("./icon-picker");
};

interface PickerProps {
  /** The field, as its button says it. */
  label: string;
  texts: StudioTexts;
  value: string;
  onChoose: (value: string) => void;
  isDisabled: boolean;
}

/** The button of a field that names an icon: it draws the icon, and opens every icon there is. */
export function IconButton({ label, texts, value, onChoose, isDisabled }: Readonly<PickerProps>) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  return (
    <>
      <button type="button" className={styles.iconButton} aria-label={`${texts.chooseIcon}: ${label}`} title={texts.chooseIcon} aria-haspopup="dialog" disabled={isDisabled}
        onPointerEnter={warmIconPicker} onFocus={warmIconPicker} onClick={() => setIsOpen(true)}>
        <ReactIconByTag tag={value} fallback={<FiImage aria-hidden />} />
      </button>
      {isOpen && (
        <IconPicker texts={texts} value={value} onCancel={close}
          onChoose={(tag) => {
            onChoose(tag);
            close();
          }} />
      )}
    </>
  );
}

/** The button of a field that is written or chosen: it lists what the documentation has to choose from, at the center of the page. */
export function ChoiceButton({ label, texts, value, onChoose, isDisabled, choices }: Readonly<PickerProps & { choices: readonly Choice[] }>) {
  // The theme of the list while it is open: it is drawn outside the themed page.
  const [theme, setTheme] = useState<CSSProperties | null>(null);
  return (
    <>
      <button type="button" className={styles.iconButton} aria-label={`${texts.chooseValue}: ${label}`} title={texts.chooseValue} aria-haspopup="dialog" disabled={isDisabled}
        onClick={event => setTheme(readThemeVars(event.currentTarget))}>
        <FiList aria-hidden />
      </button>
      {theme && (
        <SelectionDialog title={label} closeLabel={texts.close} options={choices} selectedId={value} themeVarsStyle={theme} size="wide"
          search={{ search: texts.filter, empty: texts.noResults }} onClose={() => setTheme(null)}
          onSelect={(chosen) => {
            setTheme(null);
            onChoose(chosen);
          }} />
      )}
    </>
  );
}

/** The color field of the browser, beside a color that is written, or a border or a glow drawn with one. */
export function ColorInput({ label, texts, value, onChoose, isDisabled }: Readonly<PickerProps>) {
  return (
    <input type="color" className={styles.colorInput} aria-label={`${texts.chooseColor}: ${label}`} title={texts.chooseColor} value={value.toLowerCase()} disabled={isDisabled}
      onChange={event => onChoose(event.target.value)} />
  );
}

interface RangeInputProps {
  /** The field, as its slider says it. */
  label: string;
  texts: StudioTexts;
  range: NumberRange;
  value: number;
  onChange: (value: number) => void;
  /** Told when the slider is let go, by the pointer, by a key or by the focus. */
  onLeave?: () => void;
  isDisabled: boolean;
}

/**
 * The slider beside a number or a measure that is written. Its limits are the
 * ones it was drawn with, so they do not follow the value it is moving; a
 * value that is written past them is reached for as long as it is there.
 */
export function RangeInput({ label, texts, range, value, onChange, onLeave, isDisabled }: Readonly<RangeInputProps>) {
  const [limits] = useState(range);
  return (
    <input type="range" className={styles.range} aria-label={`${texts.adjust}: ${label}`} min={Math.min(limits.min, value)} max={Math.max(limits.max, value)} step={limits.step}
      value={value} disabled={isDisabled} onChange={event => onChange(event.target.valueAsNumber)} onPointerUp={onLeave} onKeyUp={onLeave} onBlur={onLeave} />
  );
}
