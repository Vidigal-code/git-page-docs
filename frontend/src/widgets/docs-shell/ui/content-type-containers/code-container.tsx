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
import { useCodeRun } from "../../model/use-code-run";
import { useCopyFeedback } from "../../model/use-copy-feedback";
import { CodeDebugBar } from "./code-debug-bar";
import { CodeListing } from "./code-listing";
import { CodeDebugPanels, CodeInputPanel, CodeOutputPanel } from "./code-panels";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { MediaCard } from "./route-content-frame";
import styles from "./code-container.module.css";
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
  /** The route allows the reader to change the program. */
  editable: boolean;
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
  /** Opens or closes the editor; absent when the route does not allow changes. */
  onEditToggle?: () => void;
  editing: boolean;
  /** Brings the original program back; absent while it is unchanged. */
  onRestore?: () => void;
  frameActions?: ReactNode;
}

/** File name, language and the actions on the program. */
function CodeToolbar({ document, labels, source, onRunToggle, isRunning, onEditToggle, editing, onRestore, frameActions }: Readonly<CodeToolbarProps>) {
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
      <div className={styles.actions}>
        {onRunToggle && <button type="button" className={styles.runButton} onClick={onRunToggle} aria-label={runLabel} title={runLabel} data-running={isRunning ? "" : undefined} data-testid="code-run">
          {isRunning ? <FiSquare aria-hidden /> : <FiPlay aria-hidden />}
        </button>}
        {onEditToggle && <button type="button" className={shellStyles.fullscreenButton} onClick={onEditToggle} aria-pressed={editing} aria-label={editLabel} title={editLabel} data-testid="code-edit"><FiEdit2 aria-hidden /></button>}
        {onRestore && <button type="button" className={shellStyles.fullscreenButton} onClick={onRestore} aria-label={labels.restore} title={labels.restore} data-testid="code-restore"><FiRotateCcw aria-hidden /></button>}
        <button type="button" className={shellStyles.fullscreenButton} onClick={() => void copyFeedback.copy(source)} aria-label={copyLabel} title={copyLabel}>
          {copyFeedback.state === "copied" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
        </button>
        <button type="button" className={shellStyles.fullscreenButton} onClick={() => downloadTextFile(source, { name: document.fileName, mimeType: SOURCE_MIME_TYPE })} aria-label={labels.download} title={labels.download}><FiDownload aria-hidden /></button>
        {frameActions && <span className={styles.frameActions}>{frameActions}</span>}
      </div>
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

/** The program with its tools: run, follow step by step, change, copy and download. */
function CodeWorkbench({ document, labels, theme, editable, runnerConfig, runnerFactory, frameActions }: Readonly<CodeWorkbenchProps>) {
  const [source, setSource] = useState(document.source);
  const [input, setInput] = useState(document.input);
  const [editing, setEditing] = useState(false);
  const debug = useCodeDebugger(document);
  const plan = useMemo(() => resolveRunnerPlan(document.language, runnerConfig), [document.language, runnerConfig]);
  const runner = useMemo(() => runnerFactory(plan), [runnerFactory, plan]);
  const run = useCodeRun(runner);

  const edited = source !== document.source;
  const hasSteps = document.steps.length > 0;
  // The steps follow the program as it was written: a changed one is not stepped through.
  const stepping = hasSteps && !edited;
  const step = stepping ? document.steps[debug.state.stepIndex] : undefined;
  // The expected output belongs to the original program and input.
  const expected = !edited && input === document.input ? document.output : undefined;
  const isRunning = run.state.status === "running";

  const restore = () => {
    setSource(document.source);
    setEditing(false);
  };
  const startRun = () => {
    debug.dispatch({ type: "stop" });
    run.run({ language: document.language, source, input, fileName: document.fileName });
  };
  const runToggle = isRunning ? run.stop : startRun;

  return (
    <div className={styles.workbench} data-testid="code-workbench" data-language={document.language}>
      <CodeToolbar
        document={document}
        labels={labels}
        source={source}
        onRunToggle={runner ? runToggle : undefined}
        isRunning={isRunning}
        onEditToggle={editable ? () => setEditing((open) => !open) : undefined}
        editing={editing}
        onRestore={edited ? restore : undefined}
        frameActions={frameActions}
      />
      {hasSteps && <CodeDebugBar document={document} debug={debug} labels={labels} edited={edited} />}
      <div className={styles.body}>
        <div className={styles.editor}>
          {editing
            ? <textarea className={styles.source} value={source} onChange={(event) => setSource(event.target.value)} aria-label={labels.program} spellCheck={false} autoCapitalize="off" autoCorrect="off" data-testid="code-source" />
            : <CodeProgram document={document} source={source} labels={labels} theme={theme} debug={debug} stepping={stepping} />}
        </div>
        <div className={styles.side}>
          <CodeInputPanel value={input} labels={labels} readOnly={!runner} onChange={setInput} />
          {step
            ? <CodeDebugPanels step={step} output={outputUntil(document.steps, debug.state.stepIndex)} changed={changedVariables(document.steps, debug.state.stepIndex)} labels={labels} />
            : <CodeOutputPanel run={run.state} labels={labels} expected={expected} idleHint={idleHintOf(plan, labels)} />}
        </div>
      </div>
    </div>
  );
}

export function CodeContainer(props: Readonly<CodeContainerProps>) {
  const { document, language, config, isDarkMode = false, activeThemeId = "", runnerFactory = createRunner } = props;
  const labels = resolveCodeLabels(props.langmenu, language);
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
              editable={config?.editable === true}
              runnerConfig={config?.runner}
              runnerFactory={runnerFactory}
              frameActions={frameActions}
            />
          : <>{frameActions}<output>{labels.unavailable}</output></>}
      </>}
    </MediaCard>
  );
}
