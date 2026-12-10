"use client";

import { useId, type ReactNode } from "react";
import type { CodeDebugStep } from "@/entities/docs";
import type { CodeLabels } from "../../model/code-labels";
import type { CodeRunState } from "../../model/use-code-run";
import styles from "./code-container.module.css";

function Panel({ title, children, testId }: Readonly<{ title: string; children: ReactNode; testId: string }>) {
  const headingId = useId();
  return (
    <section className={styles.panel} aria-labelledby={headingId} data-testid={testId}>
      <h3 id={headingId} className={styles.panelTitle}>{title}</h3>
      {children}
    </section>
  );
}

interface InputPanelProps {
  value: string;
  labels: CodeLabels;
  /** Without a way to run the program, its input is only shown until the reader edits the example. */
  readOnly: boolean;
  onChange: (value: string) => void;
}

export function CodeInputPanel({ value, labels, readOnly, onChange }: Readonly<InputPanelProps>) {
  return (
    <Panel title={labels.input} testId="code-input-panel">
      <textarea className={styles.field} value={value} onChange={(event) => onChange(event.target.value)} readOnly={readOnly} aria-label={labels.input} spellCheck={false} rows={3} data-testid="code-input" />
    </Panel>
  );
}

/** Texts compare by their lines, without the spaces and line ends a terminal would not show. */
export function sameOutput(actual: string, expected: string): boolean {
  const lines = (text: string) => text.replaceAll("\r\n", "\n").split("\n").map((line) => line.trimEnd()).join("\n").trimEnd();
  return lines(actual) === lines(expected);
}

interface ExpectedOutputProps {
  labels: CodeLabels;
  /** What the program should print; absent when nothing is expected of it. */
  expected?: string;
  /** Lets the reader write what the program should print; absent while the example is not being edited. */
  onExpectedChange?: (value: string) => void;
}

/** What the program should print: a field while the example is edited, the text otherwise. */
function ExpectedOutput({ labels, expected, onExpectedChange }: Readonly<ExpectedOutputProps>) {
  if (!onExpectedChange && expected === undefined) return null;
  return <>
    <h4 className={styles.panelSubtitle}>{labels.expectedOutput}</h4>
    {onExpectedChange
      ? <textarea className={styles.field} value={expected ?? ""} onChange={(event) => onExpectedChange(event.target.value)} aria-label={labels.expectedOutput} spellCheck={false} rows={3} data-testid="code-expected-field" />
      : <pre className={styles.output} data-testid="code-expected">{expected}</pre>}
  </>;
}

/** Tells whether what was printed is what was expected; a difference is an error the reader is told about. */
function Verdict({ actual, expected, labels }: Readonly<{ actual: string; expected: string; labels: CodeLabels }>) {
  const matches = sameOutput(actual, expected);
  return <output className={styles.verdict} data-matches={matches} data-testid="code-verdict">{matches ? labels.matches : labels.differs}</output>;
}

interface OutputPanelProps extends ExpectedOutputProps {
  run: CodeRunState;
  /** What to tell before the first run. */
  idleHint: string;
  /** Why the program as it stands cannot be run here; shown as an error. */
  blocked?: string;
}

function RunResult({ run, labels, expected }: Readonly<Pick<OutputPanelProps, "run" | "labels" | "expected">>) {
  if (run.status !== "done") return null;
  const { stdout, stderr, exitCode, timedOut } = run.result;
  const compared = expected !== undefined && !timedOut && exitCode === 0;
  return <>
    {stdout ? <pre className={styles.output} data-testid="code-stdout">{stdout}</pre> : !stderr && <p className={styles.hint}>{labels.noOutput}</p>}
    {stderr && <pre className={styles.output} data-stream="stderr" aria-label={labels.errors} data-testid="code-stderr">{stderr}</pre>}
    <output className={styles.status}>
      {timedOut ? labels.timedOut : exitCode !== null && `${labels.exitCode}: ${exitCode}`}
    </output>
    {compared && <Verdict actual={stdout} expected={expected} labels={labels} />}
  </>;
}

export function CodeOutputPanel({ run, labels, expected, onExpectedChange, idleHint, blocked }: Readonly<OutputPanelProps>) {
  return (
    <Panel title={labels.output} testId="code-output-panel">
      {blocked && <p className={styles.status} role="alert" data-testid="code-blocked">{blocked}</p>}
      {!blocked && run.status === "idle" && expected === undefined && <p className={styles.hint}>{idleHint}</p>}
      {run.status === "running" && <output className={styles.hint}>{labels.running}</output>}
      {run.status === "failed" && <p className={styles.status} role="alert">{labels.runFailed}</p>}
      <RunResult run={run} labels={labels} expected={expected} />
      <ExpectedOutput labels={labels} expected={expected} onExpectedChange={onExpectedChange} />
    </Panel>
  );
}

interface DebugPanelsProps extends ExpectedOutputProps {
  step: CodeDebugStep;
  output: string;
  changed: ReadonlySet<string>;
  /** The program reached its last step: what it printed is compared with what was expected. */
  finished: boolean;
}

/** What the debugger shows at one step: what was printed so far, the variables and the functions being run. */
export function CodeDebugPanels({ step, output, changed, labels, finished, expected, onExpectedChange }: Readonly<DebugPanelsProps>) {
  return <>
    <Panel title={labels.outputSoFar} testId="code-output-panel">
      {output ? <pre className={styles.output} data-testid="code-stdout">{output}</pre> : <p className={styles.hint}>{labels.noOutput}</p>}
      {finished && expected !== undefined && <Verdict actual={output} expected={expected} labels={labels} />}
      <ExpectedOutput labels={labels} expected={expected} onExpectedChange={onExpectedChange} />
    </Panel>
    <Panel title={labels.variables} testId="code-variables">
      {step.variables.length === 0
        ? <p className={styles.hint}>{labels.noVariables}</p>
        : <table className={styles.variables}>
          <thead><tr><th scope="col">{labels.variableName}</th><th scope="col">{labels.variableValue}</th></tr></thead>
          <tbody>
            {step.variables.map((variable) => (
              <tr key={variable.name} data-changed={changed.has(variable.name) ? "" : undefined}>
                <th scope="row">{variable.name}</th>
                <td>{variable.value}</td>
              </tr>
            ))}
          </tbody>
        </table>}
    </Panel>
    {step.stack.length > 0 && <Panel title={labels.callStack} testId="code-stack">
      {/* The function being run comes first, as debuggers list them. */}
      <ol className={styles.stack}>{step.stack.toReversed().map((frame, depth) => <li key={`${depth}:${frame}`}>{frame}</li>)}</ol>
    </Panel>}
  </>;
}
