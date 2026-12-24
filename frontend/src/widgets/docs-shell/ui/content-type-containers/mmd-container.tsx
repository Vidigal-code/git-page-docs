"use client";

import { useCallback, useEffect, useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { FiCode } from "@react-icons/all-files/fi/FiCode";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiImage } from "@react-icons/all-files/fi/FiImage";
import { SHIPPED_CONTAINER_ACTIONS, type ContainerActionsSettings, type LanguageCode, type MermaidDocument, type SiteConfig } from "@/entities/docs";
import { downloadTextFile } from "@/shared/lib/text-file-actions";
import { mountNodeDetailMarks, serializeDiagram, type OpenNodeDetail } from "../../model/mmd-details";
import { editShortcutFor, type EditShortcut } from "../../model/mmd-edit-shortcuts";
import { resolveMmdLabels, type MmdLabels } from "../../model/mmd-labels";
import { usePanZoom } from "../../model/mmd-pan-zoom";
import { useMmdDiagram } from "../../model/use-mmd-diagram";
import { useMmdDragEdit } from "../../model/use-mmd-drag-edit";
import { useKeptSource, useSourceKeeper, type SourceKeeper } from "../../model/use-kept-source";
import { useMmdHistory } from "../../model/use-mmd-history";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { MmdDetailDialog } from "./mmd-detail-dialog";
import { MmdEditor, type MmdEditorMode } from "./mmd-editor";
import { MmdScenarioControls } from "./mmd-scenario-controls";
import { MmdZoomBar } from "./mmd-zoom-bar";
import { MediaCard } from "./route-content-frame";
import { SourceActions } from "./source-actions";
import styles from "./mmd-container.module.css";
import { ActionBar, ActionButton } from "@/shared/ui/action-bar";
import shellStyles from "../../docs-shell.module.css";

/** Pause in typing after which the edited diagram is drawn again. */
const DRAW_DELAY_MS = 300;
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
  /** The reader may edit the diagram and build a new one: the route allows it, or what hosts the documentation keeps what is written. */
  editable: boolean;
  /** Takes the diagram as its editor left it, where something keeps it. */
  keepSource?: SourceKeeper;
  /** What the bar of every container offers, and its icons. */
  actions: ContainerActionsSettings;
  /** Actions of the frame (open on its own, fullscreen), placed at the end of the toolbar. */
  frameActions?: ReactNode;
  /** The editor of the diagram is open. */
  editing: boolean;
  onEditing: (editing: boolean) => void;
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

/** `value`, once it has stopped changing for `delayMs`. */
function useSettledValue<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

function MmdDiagram({ document, title, labels, isDarkMode, themeKey, editable, keepSource, actions, frameActions, editing, onEditing }: Readonly<MmdDiagramProps>) {
  /** What the reader sees and downloads: the published diagram until it is edited. */
  const history = useMmdHistory(document.source);
  const { source, change: setSource } = history;
  useKeptSource({ original: document.source, source, isEditing: editing, keep: keepSource });
  const [editorMode, setEditorMode] = useState<MmdEditorMode>("form");
  const diagram = useMmdDiagram(useSettledValue(source, DRAW_DELAY_MS), { isDarkMode, themeKey });
  const panZoom = usePanZoom(diagram.size);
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
  const [sourceVisible, setSourceVisible] = useState(false);
  const [scenarioId, setScenarioId] = useState(document.scenarios[0]?.id);
  const scenario = document.scenarios.find((item) => item.id === scenarioId) ?? document.scenarios[0];
  const { scale } = panZoom;
  const canvasSize = diagram.size ? { width: diagram.size.width * scale, height: diagram.size.height * scale } : undefined;
  const sourceActionLabels = { copy: labels.copySource, copied: labels.copied, copyError: labels.copyError, download: labels.downloadSource };
  const sourceLabel = sourceVisible ? labels.hideSource : labels.showSource;
  const editLabel = editing ? labels.closeEditor : labels.edit;
  const svgFileName = document.fileName.replace(/\.[^.]+$/, "") + ".svg";
  const [openDetail, setOpenDetail] = useState<OpenNodeDetail | null>(null);
  const closeDetail = useCallback(() => setOpenDetail(null), []);
  const { svg } = diagram;
  const { details } = document;
  const openLabel = labels.detailOpen;

  // The marks are for reading: while the diagram is edited its blocks are pressed and dragged instead.
  useEffect(() => {
    if (!svg || editing) return;
    return mountNodeDetailMarks(svg, details, { openLabel, onOpen: setOpenDetail });
  }, [svg, details, editing, openLabel]);

  const downloadSvg = () => {
    if (diagram.svg) downloadTextFile(serializeDiagram(diagram.svg), { name: svgFileName, mimeType: SVG_MIME_TYPE });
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
    <ActionBar data-testid="mmd-toolbar">
      {editable && <ActionButton label={editLabel} onClick={() => onEditing(!editing)} aria-pressed={editing} data-testid="mmd-edit"><FiEdit2 aria-hidden /></ActionButton>}
      <ActionButton label={sourceLabel} onClick={() => setSourceVisible((visible) => !visible)} aria-pressed={sourceVisible}><FiCode aria-hidden /></ActionButton>
      <SourceActions type="mmd" source={source} fileName={document.fileName} labels={sourceActionLabels} actions={actions} />
      {actions.controls.download && <ActionButton label={labels.downloadSvg} onClick={downloadSvg} disabled={!diagram.svg}><FiImage aria-hidden /></ActionButton>}
      {frameActions}
    </ActionBar>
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
      {diagram.status === "loading" && <output className={styles.status} aria-busy="true">{labels.loading}</output>}
      {diagram.status === "error" && <p className={styles.status} role="alert">{labels.renderError}</p>}
    </div>
    {/* What a drag shows over the diagram: the line from a block to the pointer, and the name of a shape being brought in. */}
    <svg className={styles.connector} aria-hidden><line ref={drag.connectorRef} /></svg>
    <div ref={drag.ghostRef} className={styles.ghost} aria-hidden />
    {/* Zoom stays over the corner of the viewport, outside what scrolls. */}
    <MmdZoomBar panZoom={panZoom} labels={labels} />
    </div>
    {(sourceVisible || (diagram.status === "error" && !editing)) && <pre className={styles.source}><code>{source}</code></pre>}
    {openDetail && <MmdDetailDialog key={openDetail.node} detail={openDetail} closeLabel={labels.close} onClose={closeDetail} />}
  </>;
}

/** The diagram of a page. It starts anew when the documentation gives it another text, and its editor stays open on that one. */
function PageDiagram(props: Readonly<Omit<MmdDiagramProps, "editing" | "onEditing">>) {
  const [editing, setEditing] = useState(false);
  return <MmdDiagram key={props.document.source} {...props} editing={editing} onEditing={setEditing} />;
}

export function MmdContainer(props: Readonly<MmdContainerProps>) {
  const { document, language, config, isDarkMode = false, activeThemeId = "", actions = SHIPPED_CONTAINER_ACTIONS } = props;
  const labels = resolveMmdLabels(props.langmenu, language);
  const keepSource = useSourceKeeper("mmd", config?.id, document?.origin);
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
        ? <PageDiagram
            frameActions={frameActions}
            key={config?.id}
            document={document}
            title={header.title?.trim() || labels.title}
            labels={labels}
            isDarkMode={isDarkMode}
            themeKey={`${activeThemeId}:${isDarkMode ? "dark" : "light"}`}
            editable={config?.editable === true || keepSource !== undefined}
            keepSource={keepSource}
            actions={actions}
          />
        : <>{frameActions && <ActionBar>{frameActions}</ActionBar>}<output>{labels.unavailable}</output></>}
      </>}
    </MediaCard>
  );
}
