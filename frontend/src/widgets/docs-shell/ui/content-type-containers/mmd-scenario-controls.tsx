"use client";

import { useEffect, type RefObject } from "react";
import { FiPause } from "@react-icons/all-files/fi/FiPause";
import { FiPlay } from "@react-icons/all-files/fi/FiPlay";
import { FiRotateCcw } from "@react-icons/all-files/fi/FiRotateCcw";
import { FiSkipBack } from "@react-icons/all-files/fi/FiSkipBack";
import { FiSkipForward } from "@react-icons/all-files/fi/FiSkipForward";
import type { MermaidPlayback, MermaidScenario } from "@/entities/docs";
import { NativeSelect } from "@/shared/ui/native-select/native-select";
import { followElements } from "../../model/mmd-follow";
import { applyScenarioHighlight, clearScenarioHighlight, findStepNodeElements } from "../../model/mmd-highlight";
import type { MmdLabels } from "../../model/mmd-labels";
import { BEFORE_FIRST_STEP, useScenarioPlayer } from "../../model/mmd-scenario-player";
import styles from "./mmd-container.module.css";
import shellStyles from "../../docs-shell.module.css";

/** Attribute set on the diagram while a scenario is being walked, so the rest of it is dimmed. */
const WALKING_ATTRIBUTE = "data-mmd-walking";

interface MmdScenarioControlsProps {
  scenarios: MermaidScenario[];
  scenario: MermaidScenario;
  playback: MermaidPlayback;
  svg: SVGSVGElement | null;
  /** The scrolling viewport of the diagram: it follows the step being shown. */
  viewportRef: RefObject<HTMLElement | null>;
  labels: MmdLabels;
  onScenarioChange: (scenarioId: string) => void;
}

function outcomeLabel(scenario: MermaidScenario, labels: MmdLabels): string | undefined {
  if (scenario.outcome === "success") return labels.outcomeSuccess;
  return scenario.outcome === "failure" ? labels.outcomeFailure : undefined;
}

/** Scenario picker and player: play, pause, step, restart and speed, with the text of the current step. */
export function MmdScenarioControls({ scenarios, scenario, playback, svg, viewportRef, labels, onScenarioChange }: Readonly<MmdScenarioControlsProps>) {
  const { state, dispatch } = useScenarioPlayer(scenario, playback);
  const stepCount = scenario.steps.length;
  const started = state.stepIndex > BEFORE_FIRST_STEP;
  const step = scenario.steps[state.stepIndex];
  const outcome = outcomeLabel(scenario, labels);

  useEffect(() => {
    if (!svg) return undefined;
    const current = applyScenarioHighlight(svg, scenario.steps, state.stepIndex);
    svg.toggleAttribute(WALKING_ATTRIBUTE, state.stepIndex > BEFORE_FIRST_STEP);
    // A step that marks nothing leaves the viewport where it is; only the start of the scenario returns it to the start.
    const viewport = viewportRef.current;
    const beforeFirstStep = state.stepIndex === BEFORE_FIRST_STEP;
    if (viewport && (current.length > 0 || beforeFirstStep)) followElements(viewport, current, findStepNodeElements(svg, scenario.steps[state.stepIndex]));
    return () => {
      clearScenarioHighlight(svg);
      svg.removeAttribute(WALKING_ATTRIBUTE);
    };
  }, [svg, scenario, state.stepIndex, viewportRef]);

  const playLabel = state.playing ? labels.pause : labels.play;
  return (
    <section className={styles.scenario} aria-label={labels.scenario}>
      <div className={styles.controls}>
        <label className={styles.field} data-grow>
          <span className={styles.fieldLabel}>{labels.scenario}</span>
          <NativeSelect value={scenario.id} onChange={(event) => onScenarioChange(event.target.value)}>
            {scenarios.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </NativeSelect>
        </label>
        {outcome && <span className={styles.outcome} data-outcome={scenario.outcome}>{outcome}</span>}
        <div className={styles.transport}>
          <button type="button" className={shellStyles.fullscreenButton} onClick={() => dispatch({ type: "restart" })} disabled={!started} aria-label={labels.restart} title={labels.restart}>
            <FiRotateCcw aria-hidden />
          </button>
          <button type="button" className={shellStyles.fullscreenButton} onClick={() => dispatch({ type: "previous" })} disabled={!started} aria-label={labels.previous} title={labels.previous}>
            <FiSkipBack aria-hidden />
          </button>
          <button type="button" className={shellStyles.fullscreenButton} onClick={() => dispatch({ type: state.playing ? "pause" : "play" })} aria-label={playLabel} title={playLabel} data-testid="mmd-play">
            {state.playing ? <FiPause aria-hidden /> : <FiPlay aria-hidden />}
          </button>
          <button type="button" className={shellStyles.fullscreenButton} onClick={() => dispatch({ type: "next" })} disabled={state.stepIndex >= stepCount - 1} aria-label={labels.next} title={labels.next}>
            <FiSkipForward aria-hidden />
          </button>
        </div>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>{labels.speed}</span>
          <NativeSelect value={String(state.speed)} onChange={(event) => dispatch({ type: "speed", speed: Number(event.target.value) })}>
            {playback.speeds.map((speed) => <option key={speed} value={String(speed)}>{speed}×</option>)}
          </NativeSelect>
        </label>
      </div>
      <div className={styles.progress}>
        <span>{labels.step} {state.stepIndex + 1}/{stepCount}</span>
        <progress max={stepCount} value={state.stepIndex + 1} aria-label={labels.step} />
      </div>
      <div className={styles.stepText} aria-live="polite" data-status={step?.status}>
        {scenario.description && !started && <p>{scenario.description}</p>}
        {!started && <p className={styles.hint}>{labels.notStarted}</p>}
        {step?.title && <p className={styles.stepTitle}>{step.title}</p>}
        {step?.description && <p>{step.description}</p>}
      </div>
    </section>
  );
}
