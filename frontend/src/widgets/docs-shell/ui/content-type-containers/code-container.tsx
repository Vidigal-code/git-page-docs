"use client";

import { useMemo, useState, type ReactNode } from "react";
import { FiCheck } from "@react-icons/all-files/fi/FiCheck";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import { FiDownload } from "@react-icons/all-files/fi/FiDownload";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiPlay } from "@react-icons/all-files/fi/FiPlay";
import { FiRotateCcw } from "@react-icons/all-files/fi/FiRotateCcw";
import { FiSquare } from "@react-icons/all-files/fi/FiSquare";
import type { CodeDocument, CodeRunnerConfig, LanguageCode, SiteConfig } from "@/entities/docs";
import { downloadTextFile } from "@/shared/lib/text-file-actions";
import { changedVariables, outputUntil } from "../../model/code-debugger";
import { CODE_LANGUAGE_NAMES, resolveCodeLabels, type CodeLabels } from "../../model/code-labels";
import { createRunner, resolveRunnerPlan, type CodeRunner, type RunnerPlan } from "../../model/code-runner";
import { useCodeDebugger } from "../../model/use-code-debugger";
import { useCodeExample, type CodeExample } from "../../model/use-code-example";
import { useCodeRun, type CodeRunState } from "../../model/use-code-run";
import { useCopyFeedback } from "../../model/use-copy-feedback";
import { useKeptSource, useSourceKeeper, type SourceKeeper } from "../../model/use-kept-source";
import { CodeDebugBar } from "./code-debug-bar";
import { CodeListing } from "./code-listing";
import { CodeDebugPanels, CodeInputPanel, CodeOutputPanel } from "./code-panels";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { MediaCard } from "./route-content-frame";
import styles from "./code-container.module.css";
import { ActionBar, ActionButton } from "@/shared/ui/action-bar";
import shellStyles from "../../docs-shell.module.css";

const SOURCE_MIME_TYPE = "text/plain;charset=utf-8";

/** Makes the runner of a plan; replaced in tests, where no program is really run. */
export type RunnerFactory = (plan: RunnerPlan) => CodeRunner | undefined;

interface CodeContainerProps extends RouteContainerFrameProps {
  document: CodeDocument | undefined;
  language: LanguageCode;
  isDarkMode?: boolean;
  /** Active layout id: the code takes its colors. */
  activeThemeId?: string;
  langmenu?: SiteConfig["langmenu"];
  runnerFactory?: RunnerFactory;
}

interface CodeWorkbenchProps {
  document: CodeDocument;
  labels: CodeLabels;
  theme: { id: string; isDark: boolean };
  /** The reader may change the program: the route allows it, or what hosts the documentation keeps what is written. */
  editable: boolean;
  /** Takes the program as its editor left it, where something keeps it. */
  keepSource?: SourceKeeper;
  runnerConfig?: CodeRunnerConfig;
  runnerFactory: RunnerFactory;
  /** Actions of the frame (open on its own, fullscreen), placed at the end of the toolbar. */
  frameActions?: ReactNode;
}

function IssueList({ issues, labels }: Readonly<{ issues: string[]; labels: CodeLabels }>) {
  if (issues.length === 0) return null;
  return (
    <div className={styles.issues} role="alert">
      <p>{labels.issues}</p>
      <ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>
    </div>
  );
}

function idleHintOf(plan: RunnerPlan, labels: CodeLabels): string {
  if (plan.kind === "invalid") return labels.runnerInvalid;
  return plan.kind === "none" ? labels.cannotRun : labels.notRun;
}

interface CodeToolbarProps {
  document: CodeDocument;
  labels: CodeLabels;
  source: string;
  /** Starts or stops the program; absent when it cannot be run here. */
  onRunToggle?: () => void;
  isRunning: boolean;
  /** Takes the steps of the program to their end; present when it cannot be run here. */
  onRunToEnd?: () => void;
  /** The steps can be followed: the program has them and is the original one. */
  canRunToEnd: boolean;
  /** Opens or closes the editor; absent when the route does not allow changes. */
  onEditToggle?: () => void;
  editing: boolean;
  /** Brings the original program back; absent while it is unchanged. */
  onRestore?: () => void;
  frameActions?: ReactNode;
}

/** File name, language and the actions on the program. */
function CodeToolbar({ document, labels, source, onRunToggle, isRunning, onRunToEnd, canRunToEnd, onEditToggle, editing, onRestore, frameActions }: Readonly<CodeToolbarProps>) {
  const copyFeedback = useCopyFeedback();
  const copyLabel = { idle: labels.copy, copied: labels.copied, error: labels.copyError }[copyFeedback.state];
  const editLabel = editing ? labels.closeEditor : labels.edit;
  const runLabel = isRunning ? labels.stop : labels.run;
  return (
    <div className={styles.toolbar} data-testid="code-toolbar">
      <p className={styles.file}>
        <span className={styles.fileName}>{document.fileName}</span>
        <span className={styles.language}>{CODE_LANGUAGE_NAMES[document.language]}</span>
      </p>
      <ActionBar>
        {onRunToggle && <ActionButton label={runLabel} onClick={onRunToggle} data-running={isRunning ? "" : undefined} data-testid="code-run">
          {isRunning ? <FiSquare aria-hidden /> : <FiPlay aria-hidden />}
        </ActionButton>}
        {onRunToEnd && <ActionButton label={labels.runToEnd} onClick={onRunToEnd} disabled={!canRunToEnd} data-testid="code-run-to-end">
          <FiPlay aria-hidden />
        </ActionButton>}
        {onEditToggle && <ActionButton label={editLabel} onClick={onEditToggle} aria-pressed={editing} data-testid="code-edit"><FiEdit2 aria-hidden /></ActionButton>}
        {onRestore && <ActionButton label={labels.restore} onClick={onRestore} data-testid="code-restore"><FiRotateCcw aria-hidden /></ActionButton>}
        <ActionButton label={copyLabel} onClick={() => void copyFeedback.copy(source)}>
          {copyFeedback.state === "copied" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
        </ActionButton>
        <ActionButton label={labels.download} onClick={() => downloadTextFile(source, { name: document.fileName, mimeType: SOURCE_MIME_TYPE })}><FiDownload aria-hidden /></ActionButton>
        {frameActions}
      </ActionBar>
      <output className={shellStyles.visuallyHidden} aria-live="polite">{copyFeedback.state === "idle" ? "" : copyLabel}</output>
    </div>
  );
}

interface CodeProgramProps {
  document: CodeDocument;
  source: string;
  labels: CodeLabels;
  theme: { id: string; isDark: boolean };
  debug: ReturnType<typeof useCodeDebugger>;
  /** The steps of the program can be followed: it has steps and was not changed. */
  stepping: boolean;
}

/** The listing of the program, with the current line and the breakpoints while it is followed step by step. */
function CodeProgram({ document, source, labels, theme, debug, stepping }: Readonly<CodeProgramProps>) {
  if (!stepping) return <CodeListing source={source} fileName={document.fileName} labels={labels} theme={theme} breakpoints={[]} />;
  return (
    <CodeListing
      source={source}
      fileName={document.fileName}
      labels={labels}
      theme={theme}
      currentLine={document.steps[debug.state.stepIndex]?.line}
      breakpoints={debug.state.breakpoints}
      onToggleBreakpoint={(line) => debug.dispatch({ type: "toggleBreakpoint", line })}
    />
  );
}

interface CodeSideProps {
  document: CodeDocument;
  labels: CodeLabels;
  example: CodeExample;
  debug: ReturnType<typeof useCodeDebugger>;
  run: CodeRunState;
  /** The steps of the program can be followed. */
  stepping: boolean;
  /** The example is open for writing: its input and its expected output too. */
  editing: boolean;
  /** The program can be run in this page. */
  canRun: boolean;
  idleHint: string;
}

/** Beside the program: its input, and what it printed, at the current step or after a run. */
function CodeSide({ document, labels, example, debug, run, stepping, editing, canRun, idleHint }: Readonly<CodeSideProps>) {
  const { stepIndex } = debug.state;
  const step = stepping ? document.steps[stepIndex] : undefined;
  const onExpectedChange = editing ? example.setExpected : undefined;
  // A changed program or input has no steps, and nothing here can run it.
  const blocked = !canRun && example.programChanged ? labels.cannotRunChanged : undefined;
  return (
    <div className={styles.side}>
      <CodeInputPanel value={example.input} labels={labels} readOnly={!canRun && !editing} onChange={example.setInput} />
      {step
        ? <CodeDebugPanels step={step} output={outputUntil(document.steps, stepIndex)} changed={changedVariables(document.steps, stepIndex)} labels={labels}
          finished={stepIndex === document.steps.length - 1} expected={example.expected} onExpectedChange={onExpectedChange} />
        : <CodeOutputPanel run={run} labels={labels} expected={example.expected} onExpectedChange={onExpectedChange} idleHint={idleHint} blocked={blocked} />}
    </div>
  );
}

/** The program with its tools: run, follow step by step, change, copy and download. */
function CodeWorkbench({ document, labels, theme, editable, keepSource, runnerConfig, runnerFactory, frameActions }: Readonly<CodeWorkbenchProps>) {
  const example = useCodeExample(document);
  const { source, input } = example;
  const [editing, setEditing] = useState(false);
  useKeptSource({ original: document.source, source, isEditing: editing, keep: keepSource });
  const debug = useCodeDebugger(document);
  const plan = useMemo(() => resolveRunnerPlan(document.language, runnerConfig), [document.language, runnerConfig]);
  const runner = useMemo(() => runnerFactory(plan), [runnerFactory, plan]);
  const run = useCodeRun(runner);

  const hasSteps = document.steps.length > 0;
  // The steps were written for the original program and input: changed ones are not stepped through.
  const stepping = hasSteps && !example.programChanged;
  const isRunning = run.state.status === "running";

  const restore = () => {
    example.restore();
    setEditing(false);
  };
  const startRun = () => {
    debug.dispatch({ type: "stop" });
    run.run({ language: document.language, source, input, fileName: document.fileName });
  };
  const runToggle = isRunning ? run.stop : startRun;
  // Without a way to run it here, the play button shows how the program ends: the last of its steps.
  const runToEnd = () => debug.dispatch({ type: "end" });

  return (
    <div className={styles.workbench} data-testid="code-workbench" data-language={document.language}>
      <CodeToolbar
        document={document}
        labels={labels}
        source={source}
        onRunToggle={runner ? runToggle : undefined}
        isRunning={isRunning}
        onRunToEnd={runner ? undefined : runToEnd}
        canRunToEnd={stepping}
        onEditToggle={editable ? () => setEditing((open) => !open) : undefined}
        editing={editing}
        onRestore={example.edited ? restore : undefined}
        frameActions={frameActions}
      />
      {hasSteps && <CodeDebugBar document={document} debug={debug} labels={labels} edited={example.programChanged} />}
      <div className={styles.body}>
        <div className={styles.editor}>
          {editing
            ? <textarea className={styles.source} value={source} onChange={(event) => example.setSource(event.target.value)} aria-label={labels.program} spellCheck={false} autoCapitalize="off" autoCorrect="off" data-testid="code-source" />
            : <CodeProgram document={document} source={source} labels={labels} theme={theme} debug={debug} stepping={stepping} />}
        </div>
        <CodeSide document={document} labels={labels} example={example} debug={debug} run={run.state} stepping={stepping} editing={editing} canRun={Boolean(runner)} idleHint={idleHintOf(plan, labels)} />
      </div>
    </div>
  );
}

export function CodeContainer(props: Readonly<CodeContainerProps>) {
  const { document, language, config, isDarkMode = false, activeThemeId = "", runnerFactory = createRunner } = props;
  const labels = resolveCodeLabels(props.langmenu, language);
  const keepSource = useSourceKeeper("code", config?.id, document?.origin);
  const routeHeader = resolveContentHeaderText(config, language, isDarkMode);
  // The route text wins; the configuration file fills in what the route leaves out.
  const title = routeHeader.title ?? document?.title;
  const description = routeHeader.description ?? document?.description;
  const header = {
    ...routeHeader,
    title,
    description,
    showTitle: Boolean(config?.titleIsVisible && title),
    showDescription: Boolean(config?.descriptionIsVisible && description),
  };
  return (
    <MediaCard frame={props} header={header}>
      {(frameActions) => <>
        <IssueList issues={document?.issues ?? []} labels={labels} />
        {document?.source
          ? <CodeWorkbench
              key={document.source}
              document={document}
              labels={labels}
              theme={{ id: activeThemeId, isDark: isDarkMode }}
              editable={config?.editable === true || keepSource !== undefined}
              keepSource={keepSource}
              runnerConfig={config?.runner}
              runnerFactory={runnerFactory}
              frameActions={frameActions}
            />
          : <>{frameActions && <ActionBar>{frameActions}</ActionBar>}<output>{labels.unavailable}</output></>}
      </>}
    </MediaCard>
  );
}
