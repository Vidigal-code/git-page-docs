/** The steps an edited diagram went through, so each can be undone and done again. */
export interface SourceHistory {
  /** Earlier sources, oldest first. */
  past: string[];
  present: string;
  /** Sources that were undone, next to be done again first. */
  future: string[];
  /** When the present was typed; before any time when it was reached in another way. */
  changedAt: number;
}

export type HistoryAction =
  | { type: "change"; source: string; at: number; typed?: boolean }
  | { type: "undo" }
  | { type: "redo" };

/** How many steps can be undone. */
export const HISTORY_LIMIT = 100;
/** Typed changes closer than this are one step: a text being typed is undone at once. */
export const MERGE_WINDOW_MS = 400;
const NEVER_CHANGED = Number.NEGATIVE_INFINITY;

export function createHistory(source: string): SourceHistory {
  return { past: [], present: source, future: [], changedAt: NEVER_CHANGED };
}

function change(state: SourceHistory, action: Extract<HistoryAction, { type: "change" }>): SourceHistory {
  const { source, at, typed = false } = action;
  if (source === state.present) return state;
  const merged = typed && at - state.changedAt < MERGE_WINDOW_MS;
  const past = merged ? state.past : [...state.past, state.present].slice(-HISTORY_LIMIT);
  return { past, present: source, future: [], changedAt: typed ? at : NEVER_CHANGED };
}

function undo(state: SourceHistory): SourceHistory {
  const previous = state.past.at(-1);
  if (previous === undefined) return state;
  return { past: state.past.slice(0, -1), present: previous, future: [state.present, ...state.future], changedAt: NEVER_CHANGED };
}

function redo(state: SourceHistory): SourceHistory {
  const [next, ...future] = state.future;
  if (next === undefined) return state;
  return { past: [...state.past, state.present], present: next, future, changedAt: NEVER_CHANGED };
}

export function historyReducer(state: SourceHistory, action: HistoryAction): SourceHistory {
  if (action.type === "change") return change(state, action);
  return action.type === "undo" ? undo(state) : redo(state);
}
