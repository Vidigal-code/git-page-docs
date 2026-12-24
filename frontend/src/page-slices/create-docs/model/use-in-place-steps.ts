"use client";

import { useCallback, useEffect, useRef } from "react";
import type { Project } from "./project";
import type { ProjectChange, ProjectHistory } from "./use-project-history";

interface InPlaceStepsOptions extends Pick<ProjectHistory, "files" | "apply"> {
  /** The documentation the page draws now; undefined while it draws none. */
  drawn: Project | undefined;
  /** Goes back to the step before; the same function between renders. */
  undo: () => void;
}

interface InPlaceSteps {
  /** Makes a change that the page shows already, as a text that was written on it. */
  applyInPlace: (change: ProjectChange) => void;
  /** Goes back to the step before, once the page draws the one that is left. */
  stepBack: () => void;
}

/**
 * The steps of a documentation that is changed where the page draws it. The
 * page shows such a change before the documentation is drawn with it. Told in
 * between to draw the documentation as it was, it would find nothing new to
 * draw, and what was undone would stay on it: a step back waits for the page.
 */
export function useInPlaceSteps({ files, drawn, apply, undo }: InPlaceStepsOptions): InPlaceSteps {
  const changed = useRef<Project | null>(null);
  /** The documentation that is left once it is drawn, and how many times that was asked. */
  const waiting = useRef<{ files: Project; times: number } | null>(null);

  const applyInPlace = useCallback((change: ProjectChange): void => {
    apply((present) => {
      const next = typeof change === "function" ? change(present) : change;
      changed.current = next;
      return next;
    });
  }, [apply]);

  const stepBack = useCallback((): void => {
    const isAhead = drawn !== undefined && drawn !== files && changed.current === files;
    if (isAhead) waiting.current = { files, times: (waiting.current?.times ?? 0) + 1 };
    else undo();
  }, [drawn, files, undo]);

  useEffect(() => {
    const { current } = waiting;
    if (!current || (current.files === files && drawn !== undefined && drawn !== files)) return;
    waiting.current = null;
    // Changed again meanwhile, it is not what was asked to be undone.
    if (current.files === files) for (let time = 0; time < current.times; time += 1) undo();
  }, [drawn, files, undo]);

  return { applyInPlace, stepBack };
}
