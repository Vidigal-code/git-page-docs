"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FiCheck } from "@react-icons/all-files/fi/FiCheck";
import { FiCode } from "@react-icons/all-files/fi/FiCode";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import { FiDownload } from "@react-icons/all-files/fi/FiDownload";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiImage } from "@react-icons/all-files/fi/FiImage";
import { FiMaximize } from "@react-icons/all-files/fi/FiMaximize";
import { FiZoomIn } from "@react-icons/all-files/fi/FiZoomIn";
import { FiZoomOut } from "@react-icons/all-files/fi/FiZoomOut";
import type { LanguageCode, MermaidDocument, SiteConfig } from "@/entities/docs";
import { copyText, downloadTextFile } from "@/shared/lib/text-file-actions";
import { editShortcutFor, type EditShortcut } from "../../model/mmd-edit-shortcuts";
import { resolveMmdLabels, type MmdLabels } from "../../model/mmd-labels";
import { usePanZoom } from "../../model/mmd-pan-zoom";
import { useMmdDiagram } from "../../model/use-mmd-diagram";
import { useMmdDragEdit } from "../../model/use-mmd-drag-edit";
import { useMmdHistory } from "../../model/use-mmd-history";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { MmdEditor, type MmdEditorMode } from "./mmd-editor";
import { MmdScenarioControls } from "./mmd-scenario-controls";
import { MediaCard } from "./route-content-frame";
import styles from "./mmd-container.module.css";
import shellStyles from "../../docs-shell.module.css";

const COPY_FEEDBACK_MS = 2000;
/** Pause in typing after which the edited diagram is drawn again. */
const DRAW_DELAY_MS = 300;
const SOURCE_MIME_TYPE = "text/vnd.mermaid;charset=utf-8";
const SVG_MIME_TYPE = "image/svg+xml;charset=utf-8";

interface MmdContainerProps extends RouteContainerFrameProps {
  document: MermaidDocument | undefined;
  language: LanguageCode;
  isDarkMode?: boolean;
  /** Active layout id: the diagram is drawn again when it changes. */
  activeThemeId?: string;
  langmenu?: SiteConfig["langmenu"];
}

interface MmdDiagramProps {
  document: MermaidDocument;
  title: string;
  labels: MmdLabels;
  isDarkMode: boolean;
  themeKey: string;
  /** The route allows the reader to edit the diagram and build a new one. */
  editable: boolean;
  /** Actions of the frame (open on its own, fullscreen), placed at the end of the toolbar. */
  frameActions?: ReactNode;
}

function IssueList({ issues, labels }: Readonly<{ issues: string[]; labels: MmdLabels }>) {
  if (issues.length === 0) return null;
  return (
    <div className={styles.issues} role="alert">
      <p>{labels.issues}</p>
      <ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>
    </div>
  );
}

/** Copy state that returns to idle shortly after the feedback is shown. */
function useCopyFeedback(): { state: "idle" | "copied" | "error"; copy: (text: string) => Promise<void> } {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const copy = async (text: string) => {
    setState(await copyText(text) ? "copied" : "error");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), COPY_FEEDBACK_MS);
  };
  return { state, copy };
}

/** `value`, once it has stopped changing for `delayMs`. */
function useSettledValue<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

function MmdDiagram({ document, title, labels, isDarkMode, themeKey, editable, frameActions }: Readonly<MmdDiagramProps>) {
  /** What the reader sees and downloads: the published diagram until it is edited. */
  const history = useMmdHistory(document.source);
  const { source, change: setSource } = history;
  const [editing, setEditing] = useState(false);
  const [editorMode, setEditorMode] = useState<MmdEditorMode>("form");
  const diagram = useMmdDiagram(useSettledValue(source, DRAW_DELAY_MS), { isDarkMode, themeKey });
  const panZoom = usePanZoom();
  const drag = useMmdDragEdit({
    active: editing && editorMode === "drag",
    source,
    svg: diagram.svg,
    viewportRef: panZoom.viewportRef,
    newBlockLabel: labels.newBlock,
    onChange: setSource,
  });
  /** The diagram itself is being edited: presses and drags on it change the flowchart. */
  const dragEditing = editing && editorMode === "drag" && drag.chart !== null;
  const viewportHint = dragEditing ? labels.dragHint : labels.viewportHint;
  const hintId = useId();
  const copyFeedback = useCopyFeedback();
  const [sourceVisible, setSourceVisible] = useState(false);
  const [scenarioId, setScenarioId] = useState(document.scenarios[0]?.id);
  const scenario = document.scenarios.find((item) => item.id === scenarioId) ?? document.scenarios[0];
  const { scale } = panZoom;
  const canvasSize = diagram.size ? { width: diagram.size.width * scale, height: diagram.size.height * scale } : undefined;
  const copyLabel = { idle: labels.copySource, copied: labels.copied, error: labels.copyError }[copyFeedback.state];
  const sourceLabel = sourceVisible ? labels.hideSource : labels.showSource;
  const editLabel = editing ? labels.closeEditor : labels.edit;
  const svgFileName = document.fileName.replace(/\.[^.]+$/, "") + ".svg";

  const downloadSvg = () => {
    if (diagram.svg) downloadTextFile(new XMLSerializer().serializeToString(diagram.svg), { name: svgFileName, mimeType: SVG_MIME_TYPE });
  };

  const clearSelection = () => {
    if (!drag.selection) return false;
    drag.select(null);
    return true;
  };
  /** What each shortcut does; true when the key was used, so it is kept from the viewport and from the page. */
  const shortcuts: Readonly<Record<EditShortcut, () => boolean>> = {
    undo: () => {
      history.undo();
      return true;
    },
    redo: () => {
      history.redo();
      return true;
    },
    // Kept from the browser, which has a command of its own on these keys, even with nothing to duplicate.
    duplicate: () => {
      if (dragEditing) drag.duplicateSelection();
      return true;
    },
    remove: () => dragEditing && drag.removeSelection(),
    deselect: () => dragEditing && clearSelection(),
  };

  const onViewportKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const shortcut = editing ? editShortcutFor(event) : undefined;
    if (shortcut && shortcuts[shortcut]()) {
      event.preventDefault();
      return;
    }
    panZoom.handlers.onKeyDown(event);
  };

  return <>
    <div className={styles.toolbarFrame}>
    <div className={styles.toolbar} data-testid="mmd-toolbar">
      <div className={styles.group}>
        {editable && <button type="button" className={shellStyles.fullscreenButton} onClick={() => setEditing((open) => !open)} aria-pressed={editing} aria-label={editLabel} title={editLabel} data-testid="mmd-edit"><FiEdit2 aria-hidden /></button>}
        <button type="button" className={shellStyles.fullscreenButton} onClick={() => setSourceVisible((visible) => !visible)} aria-pressed={sourceVisible} aria-label={sourceLabel} title={sourceLabel}><FiCode aria-hidden /></button>
        <button type="button" className={shellStyles.fullscreenButton} onClick={() => void copyFeedback.copy(source)} aria-label={copyLabel} title={copyLabel}>
          {copyFeedback.state === "copied" ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
        </button>
        <button type="button" className={shellStyles.fullscreenButton} onClick={() => downloadTextFile(source, { name: document.fileName, mimeType: SOURCE_MIME_TYPE })} aria-label={labels.downloadSource} title={labels.downloadSource}><FiDownload aria-hidden /></button>
        <button type="button" className={shellStyles.fullscreenButton} onClick={downloadSvg} disabled={!diagram.svg} aria-label={labels.downloadSvg} title={labels.downloadSvg}><FiImage aria-hidden /></button>
        {frameActions && <span className={styles.frameActions}>{frameActions}</span>}
      </div>
      <output className={shellStyles.visuallyHidden} aria-live="polite">{copyFeedback.state === "idle" ? "" : copyLabel}</output>
    </div>
    </div>
    {editing && <MmdEditor history={history} original={document.source} labels={labels} mode={editorMode} onModeChange={setEditorMode} drag={drag} />}
    {scenario && <MmdScenarioControls
      key={scenario.id}
      scenarios={document.scenarios}
      scenario={scenario}
      playback={document.playback}
      svg={diagram.svg}
      viewportRef={panZoom.viewportRef}
      labels={labels}
      onScenarioChange={setScenarioId}
    />}
    {/* The viewport is an application region: it scrolls in both directions and takes the pointer and keyboard to move and zoom the diagram. */}
    <div className={styles.stage}>
    <div
      ref={panZoom.viewportRef}
      className={styles.viewport}
      role="application"
      aria-label={title}
      aria-describedby={hintId}
      title={viewportHint}
      tabIndex={0}
      data-testid="mmd-viewport"
      data-status={diagram.status}
      data-editing={dragEditing ? "" : undefined}
      {...panZoom.handlers}
      onKeyDown={onViewportKeyDown}
    >
      <div ref={diagram.canvasRef} className={styles.canvas} style={canvasSize} />
      <span id={hintId} className={shellStyles.visuallyHidden}>{viewportHint}</span>
      {diagram.status === "loading" && <output className={styles.status}>{labels.loading}</output>}
      {diagram.status === "error" && <p className={styles.status} role="alert">{labels.renderError}</p>}
    </div>
    {/* What a drag shows over the diagram: the line from a block to the pointer, and the name of a shape being brought in. */}
    <svg className={styles.connector} aria-hidden><line ref={drag.connectorRef} /></svg>
    <div ref={drag.ghostRef} className={styles.ghost} aria-hidden />
    {/* Zoom stays over the corner of the viewport, outside what scrolls. */}
    <div className={styles.zoomBar} data-testid="mmd-zoom">
      <button type="button" className={shellStyles.fullscreenButton} onClick={panZoom.zoomOut} aria-label={labels.zoomOut} title={labels.zoomOut}><FiZoomOut aria-hidden /></button>
      <output className={styles.zoomLevel} aria-live="off">{Math.round(scale * 100)}%</output>
      <button type="button" className={shellStyles.fullscreenButton} onClick={panZoom.zoomIn} aria-label={labels.zoomIn} title={labels.zoomIn}><FiZoomIn aria-hidden /></button>
      <button type="button" className={shellStyles.fullscreenButton} onClick={panZoom.reset} aria-label={labels.resetView} title={labels.resetView}><FiMaximize aria-hidden /></button>
    </div>
    </div>
    {(sourceVisible || (diagram.status === "error" && !editing)) && <pre className={styles.source}><code>{source}</code></pre>}
  </>;
}

export function MmdContainer(props: Readonly<MmdContainerProps>) {
  const { document, language, config, isDarkMode = false, activeThemeId = "" } = props;
  const labels = resolveMmdLabels(props.langmenu, language);
  const routeHeader = resolveContentHeaderText(config, language, isDarkMode);
  // The route text wins; the scenario file fills in what the route leaves out.
  const title = routeHeader.title ?? document?.title;
  const description = routeHeader.description ?? document?.description;
  const header = {
    ...routeHeader,
    title,
    description,
    showTitle: Boolean(config?.titleIsVisible && title),
    showDescription: Boolean(config?.descriptionIsVisible && description),
  };
  const issues = document?.issues ?? [];
  return (
    <MediaCard frame={props} header={header}>
      {(frameActions) => <>
      <IssueList issues={issues} labels={labels} />
      {document?.source
        ? <MmdDiagram
            frameActions={frameActions}
            key={document.source}
            document={document}
            title={header.title?.trim() || labels.title}
            labels={labels}
            isDarkMode={isDarkMode}
            themeKey={`${activeThemeId}:${isDarkMode ? "dark" : "light"}`}
            editable={config?.editable === true}
          />
        : <>{frameActions}<output>{labels.unavailable}</output></>}
      </>}
    </MediaCard>
  );
}
