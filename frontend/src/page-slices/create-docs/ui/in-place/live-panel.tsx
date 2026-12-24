"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { useModalDialog } from "@/shared/lib/use-modal-dialog";
import type { StudioTexts } from "../../content";
import studio from "../studio.module.css";
import { isInDialog } from "./in-place-bar";
import styles from "./in-place.module.css";

interface LivePanelProps {
  title: string;
  /** What is said of what is changed here. */
  hint?: string;
  texts: StudioTexts;
  /** What leads from the panel to more than it has. */
  more?: { label: string; onAct: () => void };
  /** Whether the panel takes the focus as it opens, and gives it back as it closes: nothing of the page is being written. */
  takesFocus?: boolean;
  /** Has to be the same function between renders. */
  onClose: () => void;
  children: ReactNode;
}

function PanelContent({ title, hint, more, texts, onClose, children }: Readonly<LivePanelProps>) {
  return (
    <>
      <h2 className={studio.dialogTitle}>{title}</h2>
      <div className={styles.panelBody}>
        {hint && <p className={studio.hint}>{hint}</p>}
        {children}
      </div>
      <div className={studio.dialogActions}>
        {more && <button type="button" className={studio.button} onClick={more.onAct}>{more.label}</button>}
        <button type="button" className={studio.primaryButton} onClick={onClose}>{texts.inPlace.done}</button>
      </div>
    </>
  );
}

function LiveDialog(props: Readonly<LivePanelProps>) {
  const { dialogRef, closeOnCancel } = useModalDialog(props.onClose);
  return (
    <dialog ref={dialogRef} className={studio.smallDialog} aria-label={props.title} onCancel={closeOnCancel}>
      <div className={`${studio.smallDialogBody} ${styles.panelSheet}`}><PanelContent {...props} /></div>
    </dialog>
  );
}

function SidePanel(props: Readonly<LivePanelProps>) {
  const { title, takesFocus = false, onClose } = props;
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const { current } = panel;
    if (!takesFocus || !current) return undefined;
    const opener = document.activeElement;
    current.focus({ preventScroll: true });
    return () => {
      // What was pressed since then has the focus for itself.
      const isLeft = document.activeElement === document.body || current.contains(document.activeElement);
      if (isLeft && opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [takesFocus]);
  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== "Escape" || event.defaultPrevented || isInDialog(event)) return;
    // It closes the panel alone: what the panel is of stays open.
    event.preventDefault();
    onClose();
  };
  return (
    // It is no part of the page: it only hears the key that closes the panel.
    <div role="none" className={styles.panelKeys} onKeyDown={closeOnEscape}>
      <section ref={panel} className={styles.panel} data-panel="" tabIndex={-1} aria-label={title}><PanelContent {...props} /></section>
    </div>
  );
}

/**
 * What is changed of a part, each thing drawn at once: at the side of the
 * window away from the part, which stays in view, or in a dialog at the
 * center of a small screen, which has no room for both.
 */
export function LivePanel(props: Readonly<LivePanelProps>) {
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY);
  return isSmallScreen ? <LiveDialog {...props} /> : <SidePanel {...props} />;
}
