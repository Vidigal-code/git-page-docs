import { describe, expect, it } from "vitest";
import { HISTORY_LIMIT, MERGE_WINDOW_MS, createHistory, historyReducer, type SourceHistory } from "@/widgets/docs-shell/model/mmd-history";

/** Applies changes far enough apart in time for each to be a step of its own. */
function changed(history: SourceHistory, ...sources: string[]): SourceHistory {
  return sources.reduce((state, source, index) => historyReducer(state, { type: "change", source, at: (index + 1) * MERGE_WINDOW_MS * 2 + (Number.isFinite(state.changedAt) ? state.changedAt : 0) }), history);
}

describe("history of an edited diagram", () => {
  it("goes back and forward through the changes", () => {
    let history = changed(createHistory("one"), "two", "three");

    history = historyReducer(history, { type: "undo" });
    expect(history.present).toBe("two");
    history = historyReducer(history, { type: "undo" });
    expect(history.present).toBe("one");
    expect(historyReducer(history, { type: "undo" })).toBe(history);

    history = historyReducer(history, { type: "redo" });
    expect(history.present).toBe("two");
    history = historyReducer(historyReducer(history, { type: "redo" }), { type: "redo" });
    expect(history.present).toBe("three");
  });

  it("forgets what was undone once the diagram changes again", () => {
    let history = historyReducer(changed(createHistory("one"), "two"), { type: "undo" });
    history = changed(history, "other");

    expect(history.future).toEqual([]);
    expect(historyReducer(history, { type: "redo" })).toBe(history);
    expect(historyReducer(history, { type: "undo" }).present).toBe("one");
  });

  it("takes the letters typed one after another as one change", () => {
    let history = historyReducer(createHistory("a"), { type: "change", source: "ab", at: 10_000, typed: true });
    history = historyReducer(history, { type: "change", source: "abc", at: 10_000 + MERGE_WINDOW_MS - 1, typed: true });
    history = historyReducer(history, { type: "change", source: "abcd", at: 10_000 + MERGE_WINDOW_MS * 3, typed: true });

    expect(history.present).toBe("abcd");
    history = historyReducer(history, { type: "undo" });
    expect(history.present).toBe("abc");
    expect(historyReducer(history, { type: "undo" }).present).toBe("a");
  });

  it("keeps as steps of their own the changes that are not typed, however close they are", () => {
    let history = historyReducer(createHistory("a"), { type: "change", source: "b", at: 7_000, typed: true });
    history = historyReducer(history, { type: "change", source: "c", at: 7_001 });
    history = historyReducer(history, { type: "change", source: "d", at: 7_002 });
    history = historyReducer(history, { type: "change", source: "e", at: 7_003, typed: true });

    for (const expected of ["d", "c", "b", "a"]) {
      history = historyReducer(history, { type: "undo" });
      expect(history.present).toBe(expected);
    }
  });

  it("never merges a change into a step that was reached by undoing", () => {
    let history = historyReducer(createHistory("a"), { type: "change", source: "b", at: 5_000, typed: true });
    history = historyReducer(historyReducer(history, { type: "undo" }), { type: "change", source: "c", at: 5_001, typed: true });

    expect(historyReducer(history, { type: "undo" }).present).toBe("a");
  });

  it("ignores a change that changes nothing and keeps a limited number of steps", () => {
    const history = createHistory("same");
    expect(historyReducer(history, { type: "change", source: "same", at: 1 })).toBe(history);

    const long = changed(history, ...Array.from({ length: HISTORY_LIMIT + 20 }, (_item, index) => `step ${index}`));
    expect(long.past).toHaveLength(HISTORY_LIMIT);
    expect(long.present).toBe(`step ${HISTORY_LIMIT + 19}`);
  });
});
