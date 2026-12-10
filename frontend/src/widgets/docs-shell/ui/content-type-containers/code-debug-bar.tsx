"use client";

import { FiChevronLeft } from "@react-icons/all-files/fi/FiChevronLeft";
import { FiChevronRight } from "@react-icons/all-files/fi/FiChevronRight";
import { FiFastForward } from "@react-icons/all-files/fi/FiFastForward";
import { FiPause } from "@react-icons/all-files/fi/FiPause";
import { FiPlay } from "@react-icons/all-files/fi/FiPlay";
import { FiRotateCcw } from "@react-icons/all-files/fi/FiRotateCcw";
import { FiSquare } from "@react-icons/all-files/fi/FiSquare";
import type { ComponentType } from "react";
import type { CodeDocument } from "@/entities/docs";
import { ModalSelect } from "@/shared/ui/modal-select/modal-select";
import { BEFORE_FIRST_STEP, type DebuggerAction } from "../../model/code-debugger";
import type { CodeLabels } from "../../model/code-labels";
import type { CodeDebugger } from "../../model/use-code-debugger";
import styles from "./code-container.module.css";
import shellStyles from "../../docs-shell.module.css";

interface CodeDebugBarProps {
  document: CodeDocument;
  debug: CodeDebugger;
  labels: CodeLabels;
  /** The program was changed: its steps no longer describe it. */
  edited: boolean;
}

interface Control {
  action: DebuggerAction["type"] & ("restart" | "previous" | "next" | "continue" | "play" | "pause" | "stop");
  label: string;
  icon: ComponentType<{ "aria-hidden"?: boolean }>;
  disabled: boolean;
}

/** The controls of the debugger, the step it is at and what the author says about it. */
export function CodeDebugBar({ document, debug, labels, edited }: Readonly<CodeDebugBarProps>) {
  const { state, dispatch } = debug;
  const stepCount = document.steps.length;
  const started = state.stepIndex > BEFORE_FIRST_STEP;
  const atEnd = state.stepIndex >= stepCount - 1;
  const step = document.steps[state.stepIndex];
  const controls: Control[] = [
    { action: "restart", label: labels.restart, icon: FiRotateCcw, disabled: !started },
    { action: "previous", label: labels.previous, icon: FiChevronLeft, disabled: !started },
    state.playing
      ? { action: "pause", label: labels.pause, icon: FiPause, disabled: false }
      : { action: "play", label: labels.play, icon: FiPlay, disabled: false },
    { action: "next", label: labels.next, icon: FiChevronRight, disabled: atEnd },
    { action: "continue", label: labels.continue, icon: FiFastForward, disabled: atEnd },
    { action: "stop", label: labels.stopDebug, icon: FiSquare, disabled: !started },
  ];
  return (
    <section className={styles.debugBar} aria-label={labels.debugger} data-testid="code-debug-bar">
      {edited
        ? <p className={styles.hint}>{labels.editedNoDebug}</p>
        : <>
          <div className={styles.transport}>
            {controls.map(({ action, label, icon: Icon, disabled }) => (
              <button key={action} type="button" className={shellStyles.fullscreenButton} onClick={() => dispatch({ type: action })} disabled={disabled} aria-label={label} title={label} data-testid={`code-debug-${action}`}>
                <Icon aria-hidden />
              </button>
            ))}
            <label className={styles.speed}>
              <span className={styles.speedLabel}>{labels.speed}</span>
              <ModalSelect label={labels.speed} closeLabel={labels.close} value={String(state.speed)} onValueChange={(speed) => dispatch({ type: "speed", speed: Number(speed) })}
                options={document.playback.speeds.map((speed) => ({ id: String(speed), label: `${speed}×` }))} />
            </label>
          </div>
          <div className={styles.progress}>
            <span data-testid="code-debug-step">{labels.step} {state.stepIndex + 1}/{stepCount}</span>
            <progress max={stepCount} value={state.stepIndex + 1} aria-label={labels.step} />
          </div>
          <p className={styles.hint} aria-live="polite">{started ? step?.note : labels.notStarted}</p>
        </>}
    </section>
  );
}
