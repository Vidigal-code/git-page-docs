import type { CodeDebugStep } from "@/entities/docs";

/** Position before the first step: the program is shown without a current line. */
export const BEFORE_FIRST_STEP = -1;

export interface DebuggerState {
  stepIndex: number;
  /** The steps advance on their own, one per tick. */
  playing: boolean;
  speed: number;
  /** Lines the program stops at, in line order. */
  breakpoints: number[];
}

export type DebuggerAction =
  | { type: "next" | "previous" | "continue" | "restart" | "stop" | "end" | "play" | "pause" | "tick" }
  | { type: "speed"; speed: number }
  | { type: "toggleBreakpoint"; line: number };

interface DebuggerContext {
  steps: readonly CodeDebugStep[];
}

export function createDebuggerState(initial: { breakpoints: readonly number[]; defaultSpeed: number }): DebuggerState {
  return { stepIndex: BEFORE_FIRST_STEP, playing: false, speed: initial.defaultSpeed, breakpoints: [...initial.breakpoints] };
}

/** The next step ahead that sits on a breakpoint, or the last step. */
function nextStop(state: DebuggerState, steps: readonly CodeDebugStep[]): number {
  const ahead = steps.findIndex((step, index) => index > state.stepIndex && state.breakpoints.includes(step.line));
  return ahead === -1 ? steps.length - 1 : ahead;
}

function toggled(breakpoints: readonly number[], line: number): number[] {
  const without = breakpoints.filter((existing) => existing !== line);
  return without.length < breakpoints.length ? without : [...breakpoints, line].sort((a, b) => a - b);
}

/** Moves the debugger; a program without steps stays where it is. */
export function reduceDebugger(state: DebuggerState, action: DebuggerAction, { steps }: DebuggerContext): DebuggerState {
  if (action.type === "speed") return { ...state, speed: action.speed };
  if (action.type === "toggleBreakpoint") return { ...state, breakpoints: toggled(state.breakpoints, action.line) };
  if (steps.length === 0) return state;
  const lastStep = steps.length - 1;
  switch (action.type) {
    case "next":
      return { ...state, playing: false, stepIndex: Math.min(state.stepIndex + 1, lastStep) };
    case "previous":
      return { ...state, playing: false, stepIndex: Math.max(state.stepIndex - 1, BEFORE_FIRST_STEP) };
    case "continue":
      return { ...state, playing: false, stepIndex: nextStop(state, steps) };
    case "restart":
      return { ...state, playing: false, stepIndex: 0 };
    case "stop":
      return { ...state, playing: false, stepIndex: BEFORE_FIRST_STEP };
    // Straight to the last step, past every breakpoint: the program as it ends.
    case "end":
      return { ...state, playing: false, stepIndex: lastStep };
    case "play": {
      const startOver = state.stepIndex === BEFORE_FIRST_STEP || state.stepIndex >= lastStep;
      return { ...state, playing: true, stepIndex: startOver ? 0 : state.stepIndex };
    }
    case "pause":
      return { ...state, playing: false };
    case "tick": {
      if (!state.playing) return state;
      const stepIndex = Math.min(state.stepIndex + 1, lastStep);
      const stops = stepIndex === lastStep || state.breakpoints.includes(steps[stepIndex].line);
      return { ...state, stepIndex, playing: !stops };
    }
  }
}

/** Everything the program printed up to a step. */
export function outputUntil(steps: readonly CodeDebugStep[], stepIndex: number): string {
  return steps.slice(0, stepIndex + 1).map((step) => step.output).join("");
}

/** Names of the variables that are new at a step or hold another value than at the step before. */
export function changedVariables(steps: readonly CodeDebugStep[], stepIndex: number): Set<string> {
  const current = steps[stepIndex];
  if (!current) return new Set();
  const before = new Map(steps[stepIndex - 1]?.variables.map((variable) => [variable.name, variable.value]));
  return new Set(current.variables.filter((variable) => before.get(variable.name) !== variable.value).map((variable) => variable.name));
}
