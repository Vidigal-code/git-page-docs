"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { FiChevronDown } from "@react-icons/all-files/fi/FiChevronDown";
import { SelectionDialog } from "@/shared/ui/selection-dialog";
import type { SelectionDialogOption } from "@/shared/ui/selection-dialog";
import { OptionSearchEmpty, OptionSearchField, useOptionSearch, type OptionSearchLabels } from "@/shared/ui/option-search";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import styles from "./dropdown-selector.module.css";

export type DropdownSelectorOption = SelectionDialogOption;

const VIEWPORT_GUTTER = 16;

function fitMenuToViewport(menu: HTMLDivElement): void {
  menu.style.setProperty("--dropdown-shift", "0px");
  const bounds = menu.getBoundingClientRect();
  const rightLimit = document.documentElement.clientWidth - VIEWPORT_GUTTER;
  const shift = bounds.left < VIEWPORT_GUTTER
    ? VIEWPORT_GUTTER - bounds.left
    : Math.min(0, rightLimit - bounds.right);
  menu.style.setProperty("--dropdown-shift", `${shift}px`);
}

interface DropdownSelectorProps {
  /** Accessible name for the trigger, the dropdown list and the small-screen dialog. */
  label: string;
  dialogTitle?: string;
  closeLabel?: string;
  options: ReadonlyArray<DropdownSelectorOption>;
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
  triggerIcon?: ReactNode;
  /** Lists the options in the modal on every screen, for a place that would cut the dropdown. */
  alwaysModal?: boolean;
  /** The words of a search of the options: with them, a list of more than one option gets a field that filters it. */
  search?: OptionSearchLabels;
  /** Theme CSS variables forwarded to the small-screen modal (portaled to <body>). */
  themeVarsStyle?: React.CSSProperties;
}

function supportsHover(): boolean {
  return window.matchMedia("(hover: hover)").matches;
}

interface DropdownMenuProps {
  label: string;
  listId: string;
  menuRef: RefObject<HTMLDivElement | null>;
  listRef: RefObject<HTMLUListElement | null>;
  options: ReadonlyArray<DropdownSelectorOption>;
  selectedId: string;
  search: OptionSearchLabels | undefined;
  onSelect: (id: string) => void;
}

/** The panel of a dropdown: its options and, for a list that is searched, the field over them. It is new each time it opens, so a search starts empty. */
function DropdownMenu({ label, listId, menuRef, listRef, options, selectedId, search, onSelect }: Readonly<DropdownMenuProps>) {
  const searched = useOptionSearch(options, search);
  return (
    <div ref={menuRef} className={styles.menu} data-searched={searched.labels ? "" : undefined}>
      {searched.labels && (
        <OptionSearchField label={searched.labels.search} value={searched.query} onChange={searched.setQuery}
          onSubmit={() => {
            const first = searched.found[0];
            if (first) onSelect(first.id);
          }} />
      )}
      <ul id={listId} ref={listRef} className={styles.list} aria-label={label}>
        {searched.found.map((option) => {
          const isSelected = option.id === selectedId;
          return (
            <li key={option.id} className={styles.item}>
              <button
                type="button"
                aria-current={isSelected || undefined}
                onClick={() => onSelect(option.id)}
                className={`${styles.option} ${isSelected ? styles.optionSelected : ""}`}
              >
                {option.label}
              </button>
            </li>
          );
        })}
      </ul>
      {searched.labels && searched.found.length === 0 && <OptionSearchEmpty text={searched.labels.empty} />}
    </div>
  );
}

/**
 * Theme-aware option picker shared by the shell selectors (language, theme):
 * a hover-friendly dropdown on pointer-first screens and a centered modal on
 * small screens, both styled by the active theme tokens.
 */
export function DropdownSelector({
  label,
  dialogTitle,
  closeLabel,
  options,
  selectedId,
  onSelect,
  className,
  triggerIcon,
  alwaysModal = false,
  search,
  themeVarsStyle,
}: Readonly<DropdownSelectorProps>) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const hoverDismissedRef = useRef(false);
  const usesModal = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY) || alwaysModal;

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!isOpen || usesModal || !menu) return;
    const fit = () => fitMenuToViewport(menu);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [isOpen, usesModal]);

  // Dropdown only: close on outside interaction (covers touch, where mouseleave
  // never fires) and on Escape, returning focus to the trigger for keyboard
  // users. The small-screen modal owns its own dismissal (backdrop + Escape).
  useEffect(() => {
    if (!isOpen || usesModal) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      hoverDismissedRef.current = true;
      setIsOpen(false);
      // Only reclaim focus when it was inside the selector — an Escape aimed
      // at another surface must not steal focus.
      if (containerRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        event.stopPropagation();
        containerRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen, usesModal]);

  // Long option sets scroll inside the panel; bring the current choice into
  // view on open without stealing focus (hover must not hijack the keyboard).
  useEffect(() => {
    if (!isOpen || usesModal) return;
    listRef.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest" });
  }, [isOpen, usesModal]);

  const handleMouseEnter = () => {
    if (!usesModal && supportsHover() && !hoverDismissedRef.current) {
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    hoverDismissedRef.current = false;
    // A search being typed keeps the list open when the pointer wanders off: it closes when the field is left.
    const isSearching = document.activeElement instanceof HTMLInputElement && containerRef.current?.contains(document.activeElement);
    if (!usesModal && supportsHover() && !isSearching) {
      setIsOpen(false);
    }
  };

  const handleTriggerClick = () => {
    hoverDismissedRef.current = false;
    // On hover-capable desktop screens hover already opened the dropdown, so a
    // click must keep it open (a toggle would close it under the pointer);
    // small screens and touch toggle the modal.
    setIsOpen((prev) => (!usesModal && supportsHover() ? true : !prev));
  };

  const handleFocusOut = (event: React.FocusEvent<HTMLDivElement>) => {
    // The modal lives in a portal outside this container; leaving the trigger
    // to enter it must not close the selection.
    if (usesModal) return;
    const next = event.relatedTarget as Node | null;
    if (!containerRef.current?.contains(next)) {
      setIsOpen(false);
    }
  };

  const closeAndRefocusTrigger = () => {
    setIsOpen(false);
    // The option list unmounts; keep keyboard focus on the trigger.
    containerRef.current?.querySelector("button")?.focus();
  };

  const selectOption = (id: string) => {
    onSelect(id);
    closeAndRefocusTrigger();
  };

  const selectedLabel = options.find((option) => option.id === selectedId)?.label ?? selectedId;

  return (
    <div
      ref={containerRef}
      className={styles.container}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onBlur={handleFocusOut}
    >
      <button
        type="button"
        className={`${className ?? ""} ${styles.trigger}`}
        onClick={handleTriggerClick}
        aria-label={label}
        aria-expanded={isOpen}
        aria-haspopup={usesModal ? "dialog" : undefined}
        aria-controls={isOpen && !usesModal ? listId : undefined}
        title={triggerIcon ? `${label}: ${selectedLabel}` : label}
      >
        {triggerIcon ?? <><span className={styles.label}>{selectedLabel}</span><FiChevronDown className={styles.arrow} aria-hidden="true" focusable="false" /></>}
      </button>

      {isOpen && !usesModal && (
        <DropdownMenu label={label} listId={listId} menuRef={menuRef} listRef={listRef} options={options} selectedId={selectedId} search={search} onSelect={selectOption} />
      )}

      {isOpen && usesModal && (
        <SelectionDialog
          title={dialogTitle ?? label}
          closeLabel={closeLabel}
          options={options}
          selectedId={selectedId}
          onSelect={selectOption}
          onClose={closeAndRefocusTrigger}
          search={search}
          themeVarsStyle={themeVarsStyle}
        />
      )}
    </div>
  );
}
