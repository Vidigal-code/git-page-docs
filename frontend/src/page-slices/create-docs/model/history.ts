/** What was, what is and what was undone, of something that changes one step at a time. */
export interface History<State> {
  past: readonly State[];
  present: State;
  future: readonly State[];
}

/** Steps that can be undone: enough for a session, few enough for the memory of the page. */
export const HISTORY_LIMIT = 60;

export function startHistory<State>(present: State): History<State> {
  return { past: [], present, future: [] };
}

/** A new step; what was undone before it can no longer be redone. */
export function commit<State>(history: History<State>, next: State): History<State> {
  if (next === history.present) return history;
  return { past: [...history.past, history.present].slice(-HISTORY_LIMIT), present: next, future: [] };
}

export function undo<State>(history: History<State>): History<State> {
  if (history.past.length === 0) return history;
  const [previous] = history.past.slice(-1);
  return { past: history.past.slice(0, -1), present: previous, future: [history.present, ...history.future] };
}

export function redo<State>(history: History<State>): History<State> {
  if (history.future.length === 0) return history;
  return { past: [...history.past, history.present], present: history.future[0], future: history.future.slice(1) };
}
