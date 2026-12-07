"use client";

import { useEffect, useReducer } from "react";
import type { MermaidPlayback, MermaidScenario } from "@/entities/docs";

/** Position before the first step: the diagram is shown without any highlight. */
export const BEFORE_FIRST_STEP = -1;

export interface ScenarioPlayerState {
  stepIndex: number;
  playing: boolean;
  speed: number;
}

export type ScenarioPlayerAction =
  | { type: "play" }
  | { type: "pause" }
  | { type: "next" }
  | { type: "previous" }
  | { type: "restart" }
  | { type: "tick" }
  | { type: "speed"; speed: number };

interface ScenarioPlayerContext {
  stepCount: number;
  loop: boolean;
}

export function createScenarioPlayerState(playback: MermaidPlayback): ScenarioPlayerState {
  return { stepIndex: BEFORE_FIRST_STEP, playing: false, speed: playback.defaultSpeed };
}

/** Moves the player; a scenario without steps never plays. */
export function reduceScenarioPlayer(state: ScenarioPlayerState, action: ScenarioPlayerAction, context: ScenarioPlayerContext): ScenarioPlayerState {
  const lastStep = context.stepCount - 1;
  switch (action.type) {
    case "play": {
      if (context.stepCount === 0) return state;
      const finished = state.stepIndex >= lastStep;
      const notStarted = state.stepIndex === BEFORE_FIRST_STEP;
      return { ...state, playing: true, stepIndex: finished || notStarted ? 0 : state.stepIndex };
    }
    case "pause":
      return { ...state, playing: false };
    case "next":
      return { ...state, playing: false, stepIndex: Math.min(state.stepIndex + 1, lastStep) };
    case "previous":
      return { ...state, playing: false, stepIndex: Math.max(state.stepIndex - 1, BEFORE_FIRST_STEP) };
    case "restart":
      return { ...state, playing: false, stepIndex: BEFORE_FIRST_STEP };
    case "speed":
      return { ...state, speed: action.speed };
    case "tick": {
      if (!state.playing) return state;
      if (state.stepIndex < lastStep) return { ...state, stepIndex: state.stepIndex + 1 };
      return context.loop ? { ...state, stepIndex: 0 } : { ...state, playing: false };
    }
  }
}

/** Time the current step stays on screen, shortened or stretched by the speed. */
export function stepDelayMs(scenario: MermaidScenario, playback: MermaidPlayback, state: ScenarioPlayerState): number {
  const duration = scenario.steps[state.stepIndex]?.durationMs ?? playback.stepDurationMs;
  return duration / state.speed;
}

export interface ScenarioPlayer {
  state: ScenarioPlayerState;
  dispatch: (action: ScenarioPlayerAction) => void;
}

/** Plays one scenario: advances step by step while playing and stops (or loops) at the end. */
export function useScenarioPlayer(scenario: MermaidScenario, playback: MermaidPlayback): ScenarioPlayer {
  const context = { stepCount: scenario.steps.length, loop: playback.loop };
  const [state, dispatch] = useReducer(
    (current: ScenarioPlayerState, action: ScenarioPlayerAction) => reduceScenarioPlayer(current, action, context),
    playback,
    (initial) => reduceScenarioPlayer(createScenarioPlayerState(initial), initial.autoPlay ? { type: "play" } : { type: "pause" }, context),
  );

  useEffect(() => {
    if (!state.playing) return undefined;
    const timer = setTimeout(() => dispatch({ type: "tick" }), stepDelayMs(scenario, playback, state));
    return () => clearTimeout(timer);
  }, [scenario, playback, state]);

  return { state, dispatch };
}
