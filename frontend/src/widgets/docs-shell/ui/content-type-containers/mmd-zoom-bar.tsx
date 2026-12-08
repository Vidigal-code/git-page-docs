"use client";

import { useState, type KeyboardEvent } from "react";
import type { IconType } from "@react-icons/all-files";
import { FiChevronDown } from "@react-icons/all-files/fi/FiChevronDown";
import { FiChevronLeft } from "@react-icons/all-files/fi/FiChevronLeft";
import { FiChevronRight } from "@react-icons/all-files/fi/FiChevronRight";
import { FiChevronUp } from "@react-icons/all-files/fi/FiChevronUp";
import { FiMaximize } from "@react-icons/all-files/fi/FiMaximize";
import { FiZoomIn } from "@react-icons/all-files/fi/FiZoomIn";
import { FiZoomOut } from "@react-icons/all-files/fi/FiZoomOut";
import shellStyles from "../../docs-shell.module.css";
import type { MmdLabels } from "../../model/mmd-labels";
import { MAX_SCALE, MIN_SCALE, PAN_DIRECTIONS, percentOf, scaleFromPercent, type PanDirection, type PanZoom } from "../../model/mmd-pan-zoom";
import styles from "./mmd-container.module.css";

const PAN_BUTTONS: Readonly<Record<PanDirection, { icon: IconType; label: keyof MmdLabels }>> = {
  up: { icon: FiChevronUp, label: "panUp" },
  left: { icon: FiChevronLeft, label: "panLeft" },
  right: { icon: FiChevronRight, label: "panRight" },
  down: { icon: FiChevronDown, label: "panDown" },
};

interface ZoomFieldProps {
  scale: number;
  label: string;
  onZoom: (scale: number) => void;
}

/** The zoom as a percentage that can be typed over: Enter or leaving the field applies it, Escape gives it up. */
function ZoomField({ scale, label, onZoom }: Readonly<ZoomFieldProps>) {
  /** What is being typed; null while the field shows the zoom in use. */
  const [draft, setDraft] = useState<string | null>(null);

  const apply = () => {
    const typed = draft === null ? null : scaleFromPercent(draft);
    setDraft(null);
    if (typed !== null) onZoom(typed);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") apply();
    else if (event.key === "Escape") setDraft(null);
  };

  return (
    <input
      className={styles.zoomLevel}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      spellCheck={false}
      aria-label={label}
      title={label}
      data-testid="mmd-zoom-level"
      value={draft ?? percentOf(scale)}
      onFocus={(event) => event.target.select()}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={apply}
      onKeyDown={onKeyDown}
    />
  );
}

interface MmdZoomBarProps {
  panZoom: PanZoom;
  labels: MmdLabels;
}

/**
 * What moves and zooms the diagram: an arrow for each direction, both
 * magnifiers, the percentage, which can be typed, and the way back to the whole
 * diagram. The two groups share a row, or take one each where there is no room.
 */
export function MmdZoomBar({ panZoom, labels }: Readonly<MmdZoomBarProps>) {
  const { scale } = panZoom;
  return (
    <div className={styles.zoomBar} data-testid="mmd-zoom">
      <span className={styles.zoomGroup} data-testid="mmd-pan">
        {PAN_DIRECTIONS.map((direction) => {
          const { icon: Icon, label } = PAN_BUTTONS[direction];
          return <button key={direction} type="button" className={shellStyles.fullscreenButton} onClick={() => panZoom.pan(direction)} aria-label={labels[label]} title={labels[label]}><Icon aria-hidden /></button>;
        })}
      </span>
      <span className={styles.zoomGroup}>
      <button type="button" className={shellStyles.fullscreenButton} onClick={panZoom.zoomOut} disabled={scale <= MIN_SCALE} aria-label={labels.zoomOut} title={labels.zoomOut}><FiZoomOut aria-hidden /></button>
      <ZoomField scale={scale} label={labels.zoomLevel} onZoom={panZoom.zoomTo} />
      <button type="button" className={shellStyles.fullscreenButton} onClick={panZoom.zoomIn} disabled={scale >= MAX_SCALE} aria-label={labels.zoomIn} title={labels.zoomIn}><FiZoomIn aria-hidden /></button>
      <button type="button" className={shellStyles.fullscreenButton} onClick={panZoom.reset} aria-label={labels.resetView} title={labels.resetView}><FiMaximize aria-hidden /></button>
      </span>
    </div>
  );
}
