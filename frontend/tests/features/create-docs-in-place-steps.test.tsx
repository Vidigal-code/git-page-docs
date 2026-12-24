// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/page-slices/create-docs/model/project";
import type { ProjectChange } from "@/page-slices/create-docs/model/use-project-history";
import { useInPlaceSteps } from "@/page-slices/create-docs/model/use-in-place-steps";

const BEFORE: Project = { "page.md": "As it was" };
const WRITTEN: Project = { "page.md": "As it was written on the page" };
const OTHER: Project = { "page.md": "As something else left it" };

const undo = vi.fn();
let kept: Project;
/** Keeps a change as the history does: a function is given the documentation as it is by then. */
const apply = (change: ProjectChange): void => {
  kept = typeof change === "function" ? change(kept) : change;
};

/** The documentation as it is kept and as the page draws it. */
interface Shown {
  files: Project;
  drawn: Project | undefined;
}

const start = (shown: Shown) => renderHook((props: Shown) => useInPlaceSteps({ ...props, apply, undo }), { initialProps: shown });

beforeEach(() => {
  vi.clearAllMocks();
  kept = BEFORE;
});

describe("a step back from what was changed where the page draws it", () => {
  it("waits for the page to draw the change, which it shows already and is told nothing new without", () => {
    const { result, rerender } = start({ files: BEFORE, drawn: BEFORE });
    act(() => result.current.applyInPlace(() => WRITTEN));
    expect(kept).toBe(WRITTEN);
    rerender({ files: WRITTEN, drawn: BEFORE });

    act(() => result.current.stepBack());
    expect(undo).not.toHaveBeenCalled();

    rerender({ files: WRITTEN, drawn: WRITTEN });
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it("is made as many times as it was asked", () => {
    const { result, rerender } = start({ files: BEFORE, drawn: BEFORE });
    act(() => result.current.applyInPlace(WRITTEN));
    rerender({ files: WRITTEN, drawn: BEFORE });
    act(() => {
      result.current.stepBack();
      result.current.stepBack();
    });
    rerender({ files: WRITTEN, drawn: WRITTEN });
    expect(undo).toHaveBeenCalledTimes(2);
    // Each step was made once: the drawings that follow ask for none.
    rerender({ files: BEFORE, drawn: WRITTEN });
    rerender({ files: BEFORE, drawn: BEFORE });
    expect(undo).toHaveBeenCalledTimes(2);
  });

  it("is forgotten when the documentation is changed again before it: it was of what was there", () => {
    const { result, rerender } = start({ files: BEFORE, drawn: BEFORE });
    act(() => result.current.applyInPlace(WRITTEN));
    rerender({ files: WRITTEN, drawn: BEFORE });
    act(() => result.current.stepBack());
    rerender({ files: OTHER, drawn: BEFORE });
    rerender({ files: OTHER, drawn: OTHER });
    expect(undo).not.toHaveBeenCalled();
  });

  it("does not wait for a documentation that cannot be drawn", () => {
    const { result, rerender } = start({ files: BEFORE, drawn: BEFORE });
    act(() => result.current.applyInPlace(WRITTEN));
    rerender({ files: WRITTEN, drawn: BEFORE });
    act(() => result.current.stepBack());
    rerender({ files: WRITTEN, drawn: undefined });
    expect(undo).toHaveBeenCalledTimes(1);

    act(() => result.current.stepBack());
    expect(undo).toHaveBeenCalledTimes(2);
  });
});

describe("any other step back", () => {
  it("is made at once from what the page draws", () => {
    const { result, rerender } = start({ files: BEFORE, drawn: BEFORE });
    act(() => result.current.applyInPlace(WRITTEN));
    rerender({ files: WRITTEN, drawn: WRITTEN });
    act(() => result.current.stepBack());
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it("is made at once from what was changed in an editor, though the page has still to draw it", () => {
    const { result, rerender } = start({ files: BEFORE, drawn: BEFORE });
    rerender({ files: OTHER, drawn: BEFORE });
    act(() => result.current.stepBack());
    expect(undo).toHaveBeenCalledTimes(1);
  });
});
