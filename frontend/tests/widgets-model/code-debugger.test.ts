import { describe, expect, it } from "vitest";
import type { CodeDebugStep } from "@/entities/docs";
import { BEFORE_FIRST_STEP, changedVariables, createDebuggerState, outputUntil, reduceDebugger, type DebuggerState } from "@/widgets/docs-shell/model/code-debugger";

const step = (line: number, variables: Record<string, string> = {}, output = ""): CodeDebugStep => ({
  line, stack: [], output, variables: Object.entries(variables).map(([name, value]) => ({ name, value })),
});
const STEPS = [step(1, { a: "1" }), step(2, { a: "1", b: "2" }, "one\n"), step(3, { a: "5", b: "2" }), step(2, { a: "5", b: "2" }, "two\n"), step(5)];
const context = { steps: STEPS };
const start = (breakpoints: number[] = []): DebuggerState => createDebuggerState({ breakpoints, defaultSpeed: 1 });
const run = (state: DebuggerState, ...types: ("next" | "previous" | "continue" | "restart" | "stop" | "end" | "play" | "pause" | "tick")[]) =>
  types.reduce((current, type) => reduceDebugger(current, { type }, context), state);

describe("the debugger of a program followed step by step", () => {
  it("starts before the first step, with the breakpoints of the author", () => {
    expect(start([3])).toEqual({ stepIndex: BEFORE_FIRST_STEP, playing: false, speed: 1, breakpoints: [3] });
  });

  it("steps forward and back, and stays inside the steps", () => {
    expect(run(start(), "next").stepIndex).toBe(0);
    expect(run(start(), "next", "next", "previous").stepIndex).toBe(0);
    expect(run(start(), "next", "previous", "previous").stepIndex).toBe(BEFORE_FIRST_STEP);
    expect(run(start(), "next", "next", "next", "next", "next", "next").stepIndex).toBe(4);
  });

  it("continues to the next breakpoint, and to the end when there is none ahead", () => {
    const atFirst = run(start([2]), "continue");
    expect(atFirst.stepIndex).toBe(1);
    expect(run(atFirst, "continue").stepIndex).toBe(3);
    expect(run(atFirst, "continue", "continue").stepIndex).toBe(4);
    expect(run(start(), "continue").stepIndex).toBe(4);
  });

  it("goes straight to the last step, past the breakpoints, and stops playing", () => {
    expect(run(start([2, 3]), "end")).toMatchObject({ stepIndex: 4, playing: false });
    expect(run(start([2]), "play", "end")).toMatchObject({ stepIndex: 4, playing: false });
    expect(reduceDebugger(start(), { type: "end" }, { steps: [] }).stepIndex).toBe(BEFORE_FIRST_STEP);
  });

  it("restarts at the first step and stops before it", () => {
    expect(run(start(), "next", "next", "restart")).toMatchObject({ stepIndex: 0, playing: false });
    expect(run(start(), "next", "play", "stop")).toMatchObject({ stepIndex: BEFORE_FIRST_STEP, playing: false });
  });

  it("plays one step per tick, pausing on a breakpoint and at the end", () => {
    const playing = run(start([3]), "play");
    expect(playing).toMatchObject({ stepIndex: 0, playing: true });
    expect(run(playing, "tick")).toMatchObject({ stepIndex: 1, playing: true });
    expect(run(playing, "tick", "tick")).toMatchObject({ stepIndex: 2, playing: false });
    expect(run(playing, "tick", "tick", "play", "tick", "tick")).toMatchObject({ stepIndex: 4, playing: false });
    // From the end, play starts over.
    expect(run(start(), "continue", "play")).toMatchObject({ stepIndex: 0, playing: true });
    expect(run(start(), "tick").stepIndex).toBe(BEFORE_FIRST_STEP);
    expect(run(playing, "pause", "tick")).toMatchObject({ stepIndex: 0, playing: false });
  });

  it("does nothing for a program without steps", () => {
    const empty = { steps: [] };
    for (const type of ["next", "continue", "play", "restart"] as const) {
      expect(reduceDebugger(start(), { type }, empty)).toEqual(start());
    }
  });

  it("sets and clears a breakpoint, kept in line order, and changes the speed", () => {
    const toggled = [4, 2, 4].reduce((state, line) => reduceDebugger(state, { type: "toggleBreakpoint", line }, context), start([3]));
    expect(toggled.breakpoints).toEqual([2, 3]);
    expect(reduceDebugger(start(), { type: "speed", speed: 2 }, context).speed).toBe(2);
  });
});

describe("what a step shows", () => {
  it("joins what was printed up to the step", () => {
    expect(outputUntil(STEPS, BEFORE_FIRST_STEP)).toBe("");
    expect(outputUntil(STEPS, 1)).toBe("one\n");
    expect(outputUntil(STEPS, 4)).toBe("one\ntwo\n");
  });

  it("names the variables that are new or changed since the step before", () => {
    expect(changedVariables(STEPS, BEFORE_FIRST_STEP)).toEqual(new Set());
    expect(changedVariables(STEPS, 0)).toEqual(new Set(["a"]));
    expect(changedVariables(STEPS, 1)).toEqual(new Set(["b"]));
    expect(changedVariables(STEPS, 2)).toEqual(new Set(["a"]));
    expect(changedVariables(STEPS, 3)).toEqual(new Set());
  });
});
