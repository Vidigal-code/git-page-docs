import { getLangMenuLabelFromMenu, type CodeLanguage, type LanguageCode, type SiteConfig } from "@/entities/docs";

/** Language-menu key and English fallback of every text the code container shows. */
const CODE_LABEL_SOURCES = {
  title: ["titleHeaderMenuCode", "Code"],
  run: ["codeRun", "Run"],
  stop: ["codeStop", "Stop"],
  runToEnd: ["codeRunToEnd", "Run to the end"],
  running: ["codeRunning", "Running..."],
  debugger: ["codeDebugger", "Debugger"],
  restart: ["codeRestart", "Restart at the first step"],
  previous: ["codePrevious", "Step back"],
  next: ["codeNext", "Step"],
  continue: ["codeContinue", "Continue to the next breakpoint"],
  play: ["codePlay", "Play the steps"],
  pause: ["codePause", "Pause"],
  stopDebug: ["codeStopDebug", "Stop debugging"],
  speed: ["codeSpeed", "Speed"],
  step: ["codeStep", "Step"],
  notStarted: ["codeNotStarted", "Press Step or Play to follow the program line by line. Click a line number to set a breakpoint."],
  editedNoDebug: ["codeEditedNoDebug", "The steps follow the original program and input. Restore them to debug."],
  edit: ["codeEdit", "Edit the code"],
  closeEditor: ["codeCloseEditor", "Finish editing"],
  restore: ["codeRestore", "Restore the original"],
  copy: ["codeCopy", "Copy the code"],
  copied: ["codeCopied", "Copied"],
  copyError: ["codeCopyError", "Could not copy"],
  download: ["codeDownload", "Download the file"],
  program: ["codeProgram", "Program"],
  breakpoint: ["codeBreakpoint", "Breakpoint on line"],
  currentLine: ["codeCurrentLine", "Current line"],
  input: ["codeInput", "Input"],
  output: ["codeOutput", "Output"],
  outputSoFar: ["codeOutputSoFar", "Output so far"],
  expectedOutput: ["codeExpectedOutput", "Expected output"],
  errors: ["codeErrors", "Errors"],
  noOutput: ["codeNoOutput", "The program printed nothing."],
  notRun: ["codeNotRun", "Run the program to see what it prints."],
  cannotRunChanged: ["codeCannotRunChanged", "The changed program cannot be run in this page: that needs a run service. Restore the original to see its result."],
  cannotRun: ["codeCannotRun", "This page shows the program and its steps. Running it needs a run service."],
  runnerInvalid: ["codeRunnerInvalid", "The run service of this page has an address that cannot be used."],
  runFailed: ["codeRunFailed", "The program could not be run. Try again in a moment."],
  timedOut: ["codeTimedOut", "The program took too long and was stopped."],
  exitCode: ["codeExitCode", "Exit code"],
  matches: ["codeMatches", "The output matches the expected one."],
  differs: ["codeDiffers", "The output differs from the expected one."],
  variables: ["codeVariables", "Variables"],
  noVariables: ["codeNoVariables", "No variables yet."],
  variableName: ["codeVariableName", "Name"],
  variableValue: ["codeVariableValue", "Value"],
  callStack: ["codeCallStack", "Call stack"],
  unavailable: ["codeUnavailable", "The program is unavailable."],
  issues: ["codeIssues", "Problems found in the program files"],
  close: ["menuClose", "Close"],
} as const satisfies Record<string, readonly [key: string, fallback: string]>;

export type CodeLabels = Record<keyof typeof CODE_LABEL_SOURCES, string>;

export function resolveCodeLabels(langmenu: SiteConfig["langmenu"] | undefined, language: LanguageCode): CodeLabels {
  const menu = langmenu ?? {};
  return Object.fromEntries(
    Object.entries(CODE_LABEL_SOURCES).map(([name, [key, fallback]]) => [name, getLangMenuLabelFromMenu(menu, language, key, fallback)]),
  ) as CodeLabels;
}

/** Keys the language bundles must provide for the code container. */
export const CODE_LABEL_KEYS: readonly string[] = Object.values(CODE_LABEL_SOURCES).map(([key]) => key);

/** How each programming language is written; the same in every language of the site. */
export const CODE_LANGUAGE_NAMES: Readonly<Record<CodeLanguage, string>> = {
  java: "Java",
  rust: "Rust",
  python: "Python",
  csharp: "C#",
  cpp: "C++",
  typescript: "TypeScript",
  javascript: "JavaScript",
  go: "Go",
  c: "C",
};
