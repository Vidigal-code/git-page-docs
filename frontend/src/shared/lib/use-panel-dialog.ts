import { useEffect, useRef, type KeyboardEvent } from 'react';

const isFocusable = (element: Element | null): element is HTMLElement | SVGElement => element instanceof HTMLElement || element instanceof SVGElement;

/**
 * A native dialog that its owner shows by rendering it, and that stands beside
 * the page instead of over it: the page goes on being read and used while it
 * is open. It takes the focus when it opens, closes with Escape while the
 * focus is in it and returns the focus to what opened it.
 *
 * `onClose` is asked for by Escape alone: the dialog does not close on its own.
 */
export function usePanelDialog(onClose: () => void) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const openerRef = useRef<Element | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return undefined;
        openerRef.current = document.activeElement;
        if (typeof dialog.show === 'function') dialog.show();
        else dialog.setAttribute('open', '');
        return () => {
            if (typeof dialog.close === 'function') dialog.close();
            else dialog.removeAttribute('open');
            // The browser gives the focus back after a modal dialog alone.
            const opener = openerRef.current;
            if (isFocusable(opener) && opener.isConnected) opener.focus();
        };
    }, []);

    /** Escape closes the dialog the key is pressed in: one that is open over this one closes itself. */
    const closeOnEscape = (event: KeyboardEvent<HTMLDialogElement>): void => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        if (event.target instanceof Element && event.target.closest('dialog') !== dialogRef.current) return;
        event.preventDefault();
        onClose();
    };

    return { dialogRef, closeOnEscape };
}
