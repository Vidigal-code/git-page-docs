"use client";

import { useId } from "react";
import { FiX } from "@react-icons/all-files/fi/FiX";
import type { OpenNodeDetail } from "../../model/mmd-details";
import styles from "./mmd-container.module.css";
import { ActionButton } from "@/shared/ui/action-bar";
import { useModalDialog } from "@/shared/lib/use-modal-dialog";

interface MmdDetailDialogProps {
  detail: OpenNodeDetail;
  closeLabel: string;
  /** Kept between renders by the owner: the dialog listens with it while it is open. */
  onClose: () => void;
}

/**
 * The information of one node, in the middle of the window. A native
 * modal dialog: it stays over the page and the fullscreen container, keeps the
 * keyboard inside, closes with Escape and returns the focus to the mark.
 */
export function MmdDetailDialog({ detail, closeLabel, onClose }: Readonly<MmdDetailDialogProps>) {
  const { dialogRef, closeOnCancel } = useModalDialog(onClose);
  const titleId = useId();

  return (
    <dialog ref={dialogRef} className={styles.detailDialog} aria-labelledby={titleId} onCancel={closeOnCancel} data-testid="mmd-detail-dialog">
      <div className={styles.detailSurface}>
        <header className={styles.detailHeader}>
          <h2 id={titleId} className={styles.detailTitle}>{detail.title}</h2>
          <ActionButton label={closeLabel} onClick={onClose} data-testid="mmd-detail-close">
            <FiX aria-hidden />
          </ActionButton>
        </header>
        <p className={styles.detailText}>{detail.text}</p>
      </div>
    </dialog>
  );
}
