import type { SourceOrigin } from "./source-origin";

/** Languages the code container knows how to show, name and run. */
export const CODE_LANGUAGES = ["java", "rust", "python", "csharp", "cpp", "typescript", "javascript", "go", "c"] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

/** One variable as the debugger shows it: its name and its value already written out. */
export interface CodeVariable {
  name: string;
  value: string;
}

/** One stop of the program while it is followed line by line. */
export interface CodeDebugStep {
  /** Line the program is about to run, counted from 1. */
  line: number;
  variables: CodeVariable[];
  /** Functions being run, the outermost first. */
  stack: string[];
  /** What the program printed on reaching this step, added to what earlier steps printed. */
  output: string;
  /** What happens here, in the words of the author. */
  note?: string;
}

export interface CodePlayback {
  /** Time one step stays on screen while the steps play on their own, at speed 1. */
  stepDurationMs: number;
  speeds: number[];
  defaultSpeed: number;
}

/** One program ready for the container: its source, what it reads and prints, and its steps. */
export interface CodeDocument {
  language: CodeLanguage;
  source: string;
  /** File the source came from, used as the tab and download name. */
  fileName: string;
  /** Where the source is kept; absent for a program that is not shown. */
  origin?: SourceOrigin;
  title?: string;
  description?: string;
  /** What the program reads from standard input. */
  input: string;
  /** What the program is expected to print; absent when the author did not say. */
  output?: string;
  steps: CodeDebugStep[];
  /** Lines the debugger stops at from the start. */
  breakpoints: number[];
  playback: CodePlayback;
  /** Problems found while reading the files; shown to the reader instead of being dropped. */
  issues: string[];
}
