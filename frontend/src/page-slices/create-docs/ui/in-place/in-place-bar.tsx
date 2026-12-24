"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import { FiCheck } from "@react-icons/all-files/fi/FiCheck";
import { FiMoreHorizontal } from "@react-icons/all-files/fi/FiMoreHorizontal";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { SelectionDialog, readThemeVars } from "@/shared/ui/selection-dialog";
import { fill, type StudioTexts } from "../../content";
import { useBarPlace } from "./use-bar-place";
import styles from "./in-place.module.css";

/** One thing done with a bar. */
export interface BarAction {
  id: string;
  label: string;
  icon: ReactNode;
  onAct: () => void;
  isDisabled?: boolean;
  /** Whether it is turned on, for one that turns something on and off. */
  isPressed?: boolean;
  /** Whether a small screen has its button too: the others are listed in a dialog there. */
  isMain?: boolean;
}

/** What a bar is of, and where it stands. */
export interface BarSubject {
  /** What it is called. */
  name: string;
  /** The page the bar is over. */
  region: RefObject<HTMLElement | null>;
  /** What the bar is of, as the page draws it now. */
  targetOf: () => Element | null;
  /** The bar of the studio, which stands at the end of the window over the page. */
  dock: RefObject<HTMLElement | null>;
  /** Whether the bar takes the focus: what it is of was pressed with a key. */
  takesFocus: boolean;
}

interface InPlaceBarProps {
  subject: BarSubject;
  texts: StudioTexts;
  actions: readonly BarAction[];
  /** What is changed with something else than a button, before the actions. */
  children?: ReactNode;
  /** The panel with more of what is changed, when it is open. */
  panel?: ReactNode;
  /** What the bar asks for, when it asks for something. */
  dialog?: ReactNode;
  /** Told when the focus leaves the bar and everything it opened. */
  onLeave?: () => void;
  onClose: () => void;
}

const FOCUSABLE = "button:not(:disabled), input:not(:disabled), select:not(:disabled)";
const STEPS: Readonly<Record<string, 1 | -1>> = { ArrowLeft: -1, ArrowRight: 1 };
const isField = (target: EventTarget | null): boolean => target instanceof HTMLElement && ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName);
/** Whether a key was pressed in a dialog that something of the page opened: the dialog has its own way out. */
export const isInDialog = ({ target }: Pick<KeyboardEvent, "target">): boolean => target instanceof Element && target.closest("dialog") !== null;

/** Goes on to the control before or after the one that has the focus, as the keys of a bar do. */
function stepFocus(event: KeyboardEvent<HTMLDivElement>): void {
  const step = STEPS[event.key];
  if (step === undefined || isField(event.target)) return;
  const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)];
  const { activeElement } = document;
  const at = activeElement instanceof HTMLElement ? controls.indexOf(activeElement) : -1;
  if (at < 0) return;
  event.preventDefault();
  controls[(at + step + controls.length) % controls.length].focus();
}

/** Leaves the focus, and what is chosen of a text, where they are when a button is pressed. A field is left, which is when what was typed in it is kept. */
function keepFocus(event: MouseEvent<HTMLElement>): void {
  if (!isField(event.target) && !isField(document.activeElement)) event.preventDefault();
}

function ActionButton({ action }: Readonly<{ action: BarAction }>) {
  const { id, label, icon, onAct, isDisabled = false, isPressed } = action;
  return (
    <button type="button" className={styles.barButton} data-action={id} aria-label={label} title={label} aria-pressed={isPressed} disabled={isDisabled} onClick={onAct}>
      {icon}
    </button>
  );
}

/**
 * The bar that opens over the page beside what was pressed, with what is done
 * to it. A small screen has it at its end, in the place of the bar of the
 * studio, where a thumb reaches it and nothing of the page is under it; what
 * it has no room for is listed in a dialog.
 */
export function InPlaceBar({ subject, texts, actions, children, panel, dialog, onLeave, onClose }: Readonly<InPlaceBarProps>) {
  const { name, region, targetOf, dock, takesFocus } = subject;
  const bar = useRef<HTMLDivElement>(null);
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY);
  /** The theme of the list of the other actions while it is open: it is drawn outside the themed page. */
  const [listTheme, setListTheme] = useState<CSSProperties | null>(null);
  useBarPlace(bar, { region, targetOf, dock, hasPanel: panel !== undefined });
  useEffect(() => {
    if (takesFocus) bar.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  }, [takesFocus]);

  const shown = isSmallScreen ? actions.filter(action => action.isMain) : actions;
  const others = actions.filter(action => !shown.includes(action) && !action.isDisabled);
  const leave = ({ currentTarget }: FocusEvent<HTMLDivElement>): void => {
    // Where the focus goes is known once it arrived.
    window.setTimeout(() => {
      if (!currentTarget.contains(document.activeElement)) onLeave?.();
    });
  };

  return (
    // What it holds has roles of its own; it only hears their keys.
    <div ref={bar} role="none" className={styles.place} data-in-place-bar="" onBlur={leave} onKeyDown={(event) => {
      if (event.key !== "Escape" || event.defaultPrevented || isInDialog(event)) return;
      event.preventDefault();
      onClose();
    }}>
      <div className={styles.bar} role="toolbar" aria-label={fill(texts.inPlace.toolbar, { name })} onMouseDown={keepFocus} onKeyDown={stepFocus}>
        <span className={styles.barName} aria-hidden>{name}</span>
        {children}
        {shown.map(action => <ActionButton key={action.id} action={action} />)}
        {others.length > 0 && (
          <button type="button" className={styles.barButton} data-action="more" aria-label={texts.more} title={texts.more} aria-haspopup="dialog"
            onClick={event => setListTheme(readThemeVars(event.currentTarget))}>
            <FiMoreHorizontal aria-hidden />
          </button>
        )}
        <button type="button" className={styles.barButton} data-action="done" aria-label={texts.inPlace.done} title={texts.inPlace.done} onClick={onClose}><FiCheck aria-hidden /></button>
      </div>
      {listTheme && (
        <SelectionDialog title={name} closeLabel={texts.close} selectedId={others.find(action => action.isPressed)?.id ?? ""} themeVarsStyle={listTheme}
          options={others.map(({ id, label }) => ({ id, label }))} onClose={() => setListTheme(null)}
          onSelect={(chosen) => {
            // The dialog gives the focus back as it leaves the page; what was chosen may take it to somewhere else after that.
            flushSync(() => setListTheme(null));
            others.find(action => action.id === chosen)?.onAct();
          }} />
      )}
      {panel}
      {dialog}
    </div>
  );
}
