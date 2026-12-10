"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CodeRunError, type CodeRunFailure, type CodeRunner, type CodeRunRequest, type CodeRunResult } from "./code-runner";

export type CodeRunState =
  | { status: "idle" }
  | { status: "running" }
  | { status: "done"; result: CodeRunResult }
  | { status: "failed"; reason: Exclude<CodeRunFailure, "stopped"> };

export interface CodeRun {
  state: CodeRunState;
  run: (request: CodeRunRequest) => void;
  stop: () => void;
}

/** One run at a time: starting another, stopping, or leaving the page ends the one in course. */
export function useCodeRun(runner: CodeRunner | undefined): CodeRun {
  const [state, setState] = useState<CodeRunState>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setState((current) => (current.status === "running" ? { status: "idle" } : current));
  }, []);

  useEffect(() => () => controller.current?.abort(), []);

  const run = useCallback((request: CodeRunRequest) => {
    if (!runner) return;
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setState({ status: "running" });
    runner(request, current.signal).then(
      (result) => {
        if (controller.current === current) setState({ status: "done", result });
      },
      (error: unknown) => {
        // A run the reader stopped, or one replaced by a newer run, has nothing to show.
        if (controller.current !== current) return;
        if (!(error instanceof CodeRunError)) throw error;
        if (error.reason !== "stopped") setState({ status: "failed", reason: error.reason });
      },
    );
  }, [runner]);

  return { state, run, stop };
}
