"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { commit, redo, startHistory, undo } from "./history";
import { readable, sameProject, type Project } from "./project";
import { readStoredProject, storeProject } from "./storage";

/** A change to the documentation: what it becomes, or how what it is at that moment becomes it. */
export type ProjectChange = Project | ((present: Project) => Project);

export interface ProjectHistory {
  /** The documentation as it is now. */
  files: Project;
  /** Whether what the browser kept was read: until then there is no documentation to show. */
  isRestored: boolean;
  canUndo: boolean;
  canRedo: boolean;
  /**
   * Makes a change a step that can be undone; a change that changes nothing is
   * no step. A documentation that cannot be read is refused: what is thrown
   * says why, and nothing changes. A change that waited for something, such as
   * the reading of files, is given as a function, so that it is made to the
   * documentation as it is by then.
   */
  apply: (change: ProjectChange) => void;
  undo: () => void;
  redo: () => void;
}

/**
 * The documentation being written, with the steps that led to it. The browser
 * keeps it between visits. The official documentation is not kept: a visit
 * after it changed shows it as it is then. Every step is a documentation that
 * can be read, so what the browser kept is opened only when it still is one.
 *
 * `report` is told why the browser could not keep or give back the
 * documentation, and has to be the same function between renders.
 */
export function useProjectHistory(initial: Project, report: (reason: unknown) => void): ProjectHistory {
  const [history, setHistory] = useState(() => startHistory(initial));
  const [isRestored, setIsRestored] = useState(false);
  /** What the browser holds now; the official documentation stands for nothing held. */
  const kept = useRef(initial);
  const files = history.present;
  /** The documentation as it was last drawn, for a change that comes after a wait. */
  const present = useRef(files);

  useEffect(() => {
    present.current = files;
  }, [files]);

  useEffect(() => {
    let isCurrent = true;
    readStoredProject().then(
      (stored) => {
        if (!isCurrent) return;
        setIsRestored(true);
        if (!stored) return;
        try {
          setHistory(startHistory(readable(stored)));
          kept.current = stored;
        } catch (reason) {
          report(reason);
        }
      },
      (reason: unknown) => {
        if (!isCurrent) return;
        setIsRestored(true);
        report(reason);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [report]);

  useEffect(() => {
    if (!isRestored || files === kept.current) return;
    kept.current = files;
    storeProject(files === initial ? null : files).catch(report);
  }, [files, initial, isRestored, report]);

  const apply = useCallback((change: ProjectChange) => {
    const next = readable(typeof change === "function" ? change(present.current) : change);
    setHistory(current => (sameProject(current.present, next) ? current : commit(current, next)));
  }, []);
  const stepBack = useCallback(() => setHistory(undo), []);
  const stepForward = useCallback(() => setHistory(redo), []);

  return { files, isRestored, canUndo: history.past.length > 0, canRedo: history.future.length > 0, apply, undo: stepBack, redo: stepForward };
}
