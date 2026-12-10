"use client";

import { useEffect, useReducer } from "react";
import type { CodeDocument } from "@/entities/docs";
import { createDebuggerState, reduceDebugger, type DebuggerAction, type DebuggerState } from "./code-debugger";

export interface CodeDebugger {
  state: DebuggerState;
  dispatch: (action: DebuggerAction) => void;
}

/** Follows the steps of one program: moves on request and, while playing, one step per interval. */
export function useCodeDebugger(document: CodeDocument): CodeDebugger {
  const { steps, playback, breakpoints } = document;
  const [state, dispatch] = useReducer(
    (current: DebuggerState, action: DebuggerAction) => reduceDebugger(current, action, { steps }),
    { breakpoints, defaultSpeed: playback.defaultSpeed },
    createDebuggerState,
  );

  useEffect(() => {
    if (!state.playing) return undefined;
    const timer = setTimeout(() => dispatch({ type: "tick" }), playback.stepDurationMs / state.speed);
    return () => clearTimeout(timer);
  }, [state.playing, state.stepIndex, state.speed, playback.stepDurationMs]);

  return { state, dispatch };
}
