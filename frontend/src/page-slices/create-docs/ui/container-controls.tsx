"use client";

import { useState, type DragEvent, type ReactNode } from "react";
import { FiMoreHorizontal } from "@react-icons/all-files/fi/FiMoreHorizontal";
import { FiMove } from "@react-icons/all-files/fi/FiMove";
import styles from "./studio.module.css";

/** One thing done to what the controls act on. */
export interface ControlAction {
  id: string;
  label: string;
  icon: ReactNode;
  onAct: () => void;
  isDisabled?: boolean;
  /** Whether its name is written beside its icon where the bar has room for names. */
  isNamed?: boolean;
  /** Whether even the narrowest bar keeps its button, beside the one that lists the others. */
  isMain?: boolean;
}

/** How what the controls act on is dragged to another place among its like. */
export interface ControlDrag {
  /** What the handle says when the pointer rests on it. */
  label: string;
  /** Whether what is being dragged now can be dropped here. */
  accepts: boolean;
  onStart: () => void;
  onEnd: () => void;
  onDrop: () => void;
}

interface ContainerControlsProps {
  /** What the controls act on, as they say it. */
  name: string;
  actions: readonly ControlAction[];
  /** What the button that lists the actions says, where the bar has no room for them. */
  moreLabel: string;
  /** Opens the list of the actions, in a dialog at the center of the page. */
  onMore: () => void;
  drag?: ControlDrag;
  /** The container the bar stands above, as a press on that container reads it; absent for a bar above anything else. */
  target?: string;
}

/**
 * What the studio puts above something of the documentation: its name, and a
 * button for each thing done to it. A bar with room writes the names of the
 * main ones; a narrow bar keeps the icons, and the narrowest the button used
 * most beside one that lists them all.
 */
export function ContainerControls({ name, actions, moreLabel, onMore, drag, target }: Readonly<ContainerControlsProps>) {
  const [isOver, setIsOver] = useState(false);
  const named = (label: string): string => `${label}: ${name}`;
  /** Takes what is dragged over the bar. A browser drops only where the events of coming in and of being over are both cancelled. */
  const take = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setIsOver(true);
  };
  const dropHandlers = drag?.accepts
    ? {
      onDragEnter: take,
      onDragOver: take,
      onDragLeave: (): void => setIsOver(false),
      onDrop: (event: DragEvent<HTMLDivElement>): void => {
        event.preventDefault();
        // What is dropped here is a part of the page, not a file to bring in.
        event.stopPropagation();
        setIsOver(false);
        drag.onDrop();
      },
    }
    : {};
  return (
    <div className={styles.controls} data-container={target} data-drop={(isOver && drag?.accepts) || undefined} {...dropHandlers}>
      {drag && (
        // The pointer drags by this handle; the keyboard and the touch move with the buttons beside it.
        <span className={styles.dragHandle} draggable title={drag.label} aria-hidden onDragEnd={drag.onEnd}
          onDragStart={(event) => {
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("text/plain", name);
            drag.onStart();
          }}>
          <FiMove />
        </span>
      )}
      <span className={styles.controlsName}>{name}</span>
      <span className={styles.actionGroup}>
        {actions.map(action => (
          <button key={action.id} type="button" className={styles.controlButton} data-action={action.id} data-named={action.isNamed || undefined}
            data-main={action.isMain || undefined} aria-label={named(action.label)} title={action.label} disabled={action.isDisabled} onClick={action.onAct}>
            {action.icon}<span className={styles.controlLabel}>{action.label}</span>
          </button>
        ))}
      </span>
      <button type="button" className={`${styles.controlButton} ${styles.controlsMore}`} aria-label={named(moreLabel)} title={moreLabel} aria-haspopup="dialog" onClick={onMore}>
        <FiMoreHorizontal aria-hidden />
      </button>
    </div>
  );
}
