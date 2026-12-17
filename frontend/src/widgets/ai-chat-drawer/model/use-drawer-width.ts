import { useCallback, useState } from 'react';
import type React from 'react';

const DEFAULT_WIDTH = 400;
const MIN_WIDTH = 300;
const MAX_WIDTH = 800;
/** Width change (px) per arrow key on the resize handle; the handle sits on the left edge. */
const RESIZE_KEY_DELTAS: Readonly<Record<string, number>> = { ArrowLeft: 24, ArrowRight: -24 };

const withinLimits = (width: number): number => Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, width));

/** Width of the drawer, which the reader changes by dragging its left edge or with the arrow keys. */
export function useDrawerWidth() {
    const [width, setWidth] = useState(DEFAULT_WIDTH);
    const [isDragging, setIsDragging] = useState(false);

    const startDragging = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
        const startX = e.clientX;

        const handleMouseMove = (moveEvent: MouseEvent) => setWidth(withinLimits(width + startX - moveEvent.clientX));
        const handleMouseUp = () => {
            setIsDragging(false);
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }, [width]);

    const resizeWithKeys = useCallback((e: React.KeyboardEvent) => {
        const delta = RESIZE_KEY_DELTAS[e.key];
        if (!delta) return;
        e.preventDefault();
        setWidth((current) => withinLimits(current + delta));
    }, []);

    return { width, isDragging, startDragging, resizeWithKeys };
}
