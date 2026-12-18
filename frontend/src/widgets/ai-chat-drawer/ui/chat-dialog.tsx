import React, { useId } from 'react';
import { FiX } from '@react-icons/all-files/fi/FiX';
import { useModalDialog } from '../../../shared/lib/use-modal-dialog';
import { ActionButton } from '../../../shared/ui/action-bar';
import styles from './chat-dialog.module.css';

interface ChatDialogProps {
    title: string;
    closeLabel?: string;
    testId: string;
    /** Something has to be over it: it leaves the screen and keeps what was typed. */
    isHidden?: boolean;
    /** Kept between renders by the owner: the dialog listens with it while it is open. */
    onClose: () => void;
    children: React.ReactNode;
}

/** A dialog of the chat, in the middle of the window, with its title and its close button always in sight. */
export function ChatDialog({ title, closeLabel, testId, isHidden, onClose, children }: Readonly<ChatDialogProps>) {
    const { dialogRef, closeOnCancel } = useModalDialog(onClose, isHidden);
    const titleId = useId();
    return (
        <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onCancel={closeOnCancel} data-testid={testId}>
            <div className={styles.surface}>
                <header className={styles.header}>
                    <h2 id={titleId} className={styles.title}>{title}</h2>
                    <ActionButton label={closeLabel || 'Close'} onClick={onClose}>
                        <FiX aria-hidden />
                    </ActionButton>
                </header>
                {children}
            </div>
        </dialog>
    );
}
