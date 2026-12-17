import React from 'react';
import type { useDrawerWidth } from '../model/use-drawer-width';
import styles from './ai-chat.module.css';

interface ResizeHandleProps {
    titleId: string;
    onMouseDown: (e: React.MouseEvent) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
}

/** Left edge of the drawer, which changes its width. */
function ResizeHandle({ titleId, onMouseDown, onKeyDown }: Readonly<ResizeHandleProps>) {
    return (
        <button
            type="button"
            aria-labelledby={titleId}
            tabIndex={-1}
            onMouseDown={onMouseDown}
            onKeyDown={onKeyDown}
            style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '6px',
                margin: 0,
                padding: 0,
                border: 0,
                borderRadius: 0,
                appearance: 'none',
                cursor: 'ew-resize',
                zIndex: 10,
                backgroundColor: 'transparent'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.5)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        />
    );
}

interface DrawerFrameProps {
    contentRef: React.Ref<HTMLDivElement>;
    /** Element with the title of the drawer, which also names the resize handle. */
    titleId: string;
    /** Kept by the drawer, so that it outlives the window. */
    size: ReturnType<typeof useDrawerWidth>;
    isExpanded: boolean;
    closeLabel?: string;
    onClose: () => void;
    /** What covers the whole drawer, outside of its scroll. */
    dialog: React.ReactNode;
    children: React.ReactNode;
}

/** The window of the drawer: what is behind it, its size and its resizable edge. */
export function DrawerFrame({ contentRef, titleId, size, isExpanded, closeLabel, onClose, dialog, children }: Readonly<DrawerFrameProps>) {
    const { width, isDragging, startDragging, resizeWithKeys } = size;
    return (
        <div className={`${styles.drawerOverlay} ${isExpanded ? styles.drawerOverlayExpanded : ''}`}>
            <button type="button" className={styles.drawerBackdrop} onClick={onClose} aria-label={closeLabel} tabIndex={-1} />
            <div
                ref={contentRef}
                className={`${styles.drawerContent} ${isExpanded ? styles.drawerExpanded : ''}`}
                style={{
                    width: isExpanded ? undefined : `${width}px`,
                    transition: isDragging ? 'none' : undefined
                }}
            >
                {!isExpanded && <ResizeHandle titleId={titleId} onMouseDown={startDragging} onKeyDown={resizeWithKeys} />}
                {children}
            </div>
            {dialog}
        </div>
    );
}
