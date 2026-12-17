import { useEffect, useRef, type SyntheticEvent } from 'react';

/**
 * A native modal dialog that its owner shows by rendering it: it stays over the
 * page, keeps the keyboard inside, closes with Escape or a press on the backdrop
 * and returns the focus to what opened it.
 *
 * `onClose` has to be the same function between renders. The content has to fill
 * the dialog, so that only the backdrop is a press on the dialog itself.
 */
export function useModalDialog(onClose: () => void) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return undefined;
        // The browser does not return the focus to an opener inside a drawing once the dialog is gone.
        const opener = document.activeElement;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        const closeOnBackdrop = (event: MouseEvent) => {
            if (event.target === dialog) onClose();
        };
        dialog.addEventListener('click', closeOnBackdrop);
        return () => {
            dialog.removeEventListener('click', closeOnBackdrop);
            if (typeof dialog.close === 'function' && dialog.open) dialog.close();
            if ((opener instanceof HTMLElement || opener instanceof SVGElement) && opener.isConnected) opener.focus();
        };
    }, [onClose]);

    /** Escape: the owner removes the component, which closes the dialog; the dialog does not close on its own. */
    const closeOnCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault();
        onClose();
    };

    return { dialogRef, closeOnCancel };
}
