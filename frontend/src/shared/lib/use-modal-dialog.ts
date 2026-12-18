import { useEffect, useRef, type SyntheticEvent } from 'react';

/**
 * A native modal dialog that its owner shows by rendering it: it stays over the
 * page, keeps the keyboard inside, closes with Escape or a press on the backdrop
 * and returns the focus to what opened it.
 *
 * `onClose` has to be the same function between renders. The content has to fill
 * the dialog, so that only the backdrop is a press on the dialog itself. With
 * `isHidden` the dialog leaves the screen and keeps its content, for something
 * that has to be over it.
 */
export function useModalDialog(onClose: () => void, isHidden = false) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const openerRef = useRef<Element | null>(null);

    useEffect(() => {
        openerRef.current = document.activeElement;
    }, []);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || isHidden) return undefined;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        // A touch that closes a dialog over this one ends with a click here, which did not begin here.
        let isPressed = false;
        const press = (event: PointerEvent) => {
            isPressed = event.target === dialog;
        };
        const closeOnBackdrop = (event: MouseEvent) => {
            if (isPressed && event.target === dialog) onClose();
        };
        dialog.addEventListener('pointerdown', press);
        dialog.addEventListener('click', closeOnBackdrop);
        return () => {
            dialog.removeEventListener('pointerdown', press);
            dialog.removeEventListener('click', closeOnBackdrop);
            if (typeof dialog.close === 'function') dialog.close();
            else dialog.removeAttribute('open');
        };
    }, [isHidden, onClose]);

    // After the effect that closes the dialog: nothing outside of an open one takes the focus.
    useEffect(() => () => {
        // The browser does not return the focus to an opener inside a drawing once the dialog is gone.
        const opener = openerRef.current;
        if ((opener instanceof HTMLElement || opener instanceof SVGElement) && opener.isConnected) opener.focus();
    }, []);

    /** Escape: the owner removes the component, which closes the dialog; the dialog does not close on its own. */
    const closeOnCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault();
        onClose();
    };

    return { dialogRef, closeOnCancel };
}
