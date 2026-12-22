import React, { useCallback, useEffect, useId, useRef } from 'react';
import { useModalDialog } from '@/shared/lib/use-modal-dialog';
import styles from './confirm-popup.module.css';

interface ConfirmPopupProps {
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    cancelText: string;
    onConfirm: () => void;
    onCancel: () => void;
    isDestructive?: boolean;
}

type QuestionProps = Omit<ConfirmPopupProps, 'isOpen'>;

/**
 * The question itself, while it is asked: a native modal dialog, so the page
 * behind it is out of reach, the keyboard stays inside it, Escape and a press
 * beside it leave it, and the focus goes back to what asked.
 */
function Question({ title, description, confirmText, cancelText, onConfirm, onCancel, isDestructive = true }: Readonly<QuestionProps>) {
    // What asks usually makes its handlers again at each render: the dialog is opened once and leaves through the newest.
    const cancelRef = useRef(onCancel);
    useEffect(() => {
        cancelRef.current = onCancel;
    }, [onCancel]);
    const cancel = useCallback(() => cancelRef.current(), []);
    const { dialogRef, closeOnCancel } = useModalDialog(cancel);
    const titleId = useId();

    return (
        <dialog ref={dialogRef} className={styles.dialog} aria-modal="true" aria-labelledby={titleId} onCancel={closeOnCancel}>
            <div className={styles.modal}>
                <h3 id={titleId} className={styles.title}>{title}</h3>
                <p className={styles.description}>{description}</p>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={`${styles.button} ${styles.buttonCancel}`}
                        onClick={onCancel}
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        className={`${styles.button} ${isDestructive ? styles.buttonConfirm : ''}`}
                        onClick={() => {
                            onConfirm();
                            onCancel();
                        }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </dialog>
    );
}

/** Asks before something is taken away. It is drawn only while it is asked. */
export const ConfirmPopup: React.FC<ConfirmPopupProps> = ({ isOpen, ...question }) => (isOpen ? <Question {...question} /> : null);
