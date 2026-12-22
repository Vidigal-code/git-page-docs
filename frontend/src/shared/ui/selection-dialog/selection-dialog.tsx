"use client";

import { useCallback, useEffect, useRef, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { FiCheck } from "@react-icons/all-files/fi/FiCheck";
import { FiX } from "@react-icons/all-files/fi/FiX";
import { OptionSearchEmpty, OptionSearchField, useOptionSearch, type OptionSearchLabels } from "@/shared/ui/option-search";
import styles from "./selection-dialog.module.css";

export interface SelectionDialogOption {
  id: string;
  label: string;
  prefix?: string;
}

interface SelectionDialogProps {
  /** Visible dialog heading, also used as the accessible name. */
  title: string;
  closeLabel?: string;
  options: ReadonlyArray<SelectionDialogOption>;
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
  size?: "compact" | "wide";
  /** The words of a search of the options: with them, a list of more than one option gets a field that filters it. */
  search?: OptionSearchLabels;
  /** Theme CSS variables - required when rendered via portal to body so the dialog inherits them */
  themeVarsStyle?: React.CSSProperties;
}

function containKeyboardFocus(dialog: HTMLDialogElement, event: KeyboardEvent): void {
  const stops = dialog.querySelectorAll<HTMLElement>("button:not(:disabled), input");
  const first = stops[0];
  const last = stops[stops.length - 1];
  const boundary = event.shiftKey ? first : last;
  const target = event.shiftKey ? last : first;
  if (target && document.activeElement === boundary) {
    event.preventDefault();
    target.focus();
  }
}

function closeModal(dialog: HTMLDialogElement | null): void {
  if (!dialog?.open) return;
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

/**
 * A native modal keeps selectors above drawers and other open dialogs.
 * Theme variables cross the portal boundary with the dialog surface.
 */
export function SelectionDialog({
  title,
  closeLabel = "Close",
  options,
  selectedId,
  onSelect,
  onClose,
  size = "compact",
  search,
  themeVarsStyle,
}: SelectionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searched = useOptionSearch(options, search);
  const closeDialog = useCallback(() => {
    closeModal(dialogRef.current);
    onClose();
  }, [onClose]);
  const selectOption = (id: string): void => {
    closeModal(dialogRef.current);
    onSelect(id);
  };

  // Land keyboard and screen-reader focus on the current choice so the list
  // scrolls to it even with many options.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    const current = dialog.querySelector<HTMLButtonElement>("[aria-current]");
    const target = current ?? dialog.querySelector<HTMLButtonElement>("button");
    target?.focus();
    target?.scrollIntoView({ block: "nearest" });
    return () => {
      closeModal(dialog);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeDialog();
      }
      if (event.key === "Tab" && dialogRef.current) {
        containKeyboardFocus(dialogRef.current, event);
      }
    };
    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [closeDialog]);

  function closeOnBackdrop(event: PointerEvent<HTMLDialogElement>): void {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
  }

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <dialog ref={dialogRef} style={themeVarsStyle} className={size === "wide" ? `${styles.dialog} ${styles.dialogWide}` : styles.dialog} aria-modal="true" aria-label={title}
      onPointerUp={closeOnBackdrop} onCancel={(event) => { event.preventDefault(); event.stopPropagation(); closeDialog(); }}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <button type="button" className={styles.closeButton} onClick={closeDialog} aria-label={closeLabel} title={closeLabel}>
          <FiX aria-hidden />
        </button>
      </div>
      {searched.labels && (
        <OptionSearchField label={searched.labels.search} value={searched.query} onChange={searched.setQuery}
          onSubmit={() => {
            const first = searched.found[0];
            if (first) selectOption(first.id);
          }} />
      )}
      <div className={styles.optionList}>
        {searched.labels && searched.found.length === 0 && <OptionSearchEmpty text={searched.labels.empty} />}
        {searched.found.map((option) => {
          const isSelected = option.id === selectedId;
          return (
            <button
              key={option.id}
              type="button"
              aria-current={isSelected || undefined}
              className={`${styles.option} ${isSelected ? styles.optionSelected : ""}`}
              onClick={() => selectOption(option.id)}
            >
              {option.prefix && <span className={styles.prefix} aria-hidden>{option.prefix}</span>}
              <span className={styles.optionLabel}>{option.label}</span>
              <span className={styles.selectedMark} aria-hidden>{isSelected && <FiCheck />}</span>
            </button>
          );
        })}
      </div>
    </dialog>,
    document.body,
  );
}
