"use client";

import { useEffect, useId, useRef, type SyntheticEvent } from "react";
import { FiX } from "@react-icons/all-files/fi/FiX";
import type { OpenNodeDetail } from "../../model/mmd-details";
import styles from "./mmd-container.module.css";
import shellStyles from "../../docs-shell.module.css";

interface MmdDetailPanelProps {
  detail: OpenNodeDetail;
  closeLabel: string;
  /** Kept between renders by the owner: the panel listens with it while it is open. */
  onClose: () => void;
}

/**
 * The information of one node, in a panel at the side of the window. A native
 * modal dialog: it stays over the page and the fullscreen container, keeps the
 * keyboard inside, closes with Escape and returns the focus to the mark.
 */
export function MmdDetailPanel({ detail, closeLabel, onClose }: Readonly<MmdDetailPanelProps>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // The mark is part of the drawing: the browser does not return the focus to it once the panel is gone.
    const opener = document.activeElement;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    // The panel fills the dialog, so a click on the dialog itself is a click on the backdrop.
    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) onClose();
    };
    dialog.addEventListener("click", closeOnBackdrop);
    return () => {
      dialog.removeEventListener("click", closeOnBackdrop);
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      if ((opener instanceof HTMLElement || opener instanceof SVGElement) && opener.isConnected) opener.focus();
    };
  }, [onClose]);

  /** Escape: the owner removes the panel, which closes the dialog; the dialog does not close on its own. */
  const closeOnCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  return (
    <dialog ref={dialogRef} className={styles.detailPanel} aria-labelledby={titleId} onCancel={closeOnCancel} data-testid="mmd-detail-panel">
      <div className={styles.detailSurface}>
        <header className={styles.detailHeader}>
          <h2 id={titleId} className={styles.detailTitle}>{detail.title}</h2>
          <button type="button" className={shellStyles.fullscreenButton} onClick={onClose} aria-label={closeLabel} title={closeLabel} data-testid="mmd-detail-close">
            <FiX aria-hidden />
          </button>
        </header>
        <p className={styles.detailText}>{detail.text}</p>
      </div>
    </dialog>
  );
}
