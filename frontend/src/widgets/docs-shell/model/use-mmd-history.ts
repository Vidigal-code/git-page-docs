"use client";

import { useCallback, useReducer } from "react";
import { createHistory, historyReducer } from "./mmd-history";

export interface ChangeOptions {
  /** The change is a text being typed: the letters that follow one another are undone together. */
  typed?: boolean;
}

/** How the text fields report what is typed in them. */
export const TYPED: ChangeOptions = { typed: true };

export interface MmdHistory {
  /** The diagram as it is now. */
  source: string;
  change: (source: string, options?: ChangeOptions) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

/** The source of a diagram being edited, with every step kept to be undone and done again. */
export function useMmdHistory(initial: string): MmdHistory {
  const [state, dispatch] = useReducer(historyReducer, initial, createHistory);
  const change = useCallback((source: string, options?: ChangeOptions) => dispatch({ type: "change", source, at: Date.now(), typed: options?.typed }), []);
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  return { source: state.present, change, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
