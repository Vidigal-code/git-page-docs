"use client";

import type { ReactNode } from "react";
import { FiFilePlus } from "@react-icons/all-files/fi/FiFilePlus";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiRotateCcw } from "@react-icons/all-files/fi/FiRotateCcw";
import { NativeSelect } from "@/shared/ui/native-select/native-select";
import {
  FLOW_DIRECTIONS,
  addEdge,
  addGroup,
  addNode,
  emptyFlowchart,
  serializeFlowchart,
  type FlowDirection,
  type Flowchart,
} from "../../model/mmd-flowchart";
import type { MmdLabels } from "../../model/mmd-labels";
import type { MmdDragEdit } from "../../model/use-mmd-drag-edit";
import { MmdDragPanel } from "./mmd-drag-panel";
import { BlockFields, ConnectionFields, GroupFields, type FlowchartEditProps } from "./mmd-editor-fields";
import styles from "./mmd-editor.module.css";

/** How a flowchart is edited: in lists of fields, or by dragging on the diagram itself. */
export const MMD_EDITOR_MODES = ["form", "drag"] as const;
export type MmdEditorMode = (typeof MMD_EDITOR_MODES)[number];

interface MmdEditorProps {
  /** Mermaid source being edited. */
  source: string;
  /** Source of the published diagram, to go back to. */
  original: string;
  labels: MmdLabels;
  mode: MmdEditorMode;
  onModeChange: (mode: MmdEditorMode) => void;
  /** Editing on the diagram: the flowchart read from the source and what is selected on it. */
  drag: MmdDragEdit;
  onChange: (source: string) => void;
}

const DIRECTION_LABELS: Readonly<Record<FlowDirection, keyof MmdLabels>> = {
  TD: "directionTD",
  LR: "directionLR",
  BT: "directionBT",
  RL: "directionRL",
};

const MODE_LABELS: Readonly<Record<MmdEditorMode, keyof MmdLabels>> = { form: "modeForm", drag: "modeDrag" };

/** The diagram a new flow starts from: one block, ready to be renamed and connected. */
export function newDiagramSource(labels: MmdLabels): string {
  return serializeFlowchart(addNode(emptyFlowchart(), labels.newBlock));
}

function Section({ title, addLabel, onAdd, children }: Readonly<{ title: string; addLabel: string; onAdd: () => void; children: ReactNode }>) {
  return (
    <fieldset className={styles.section}>
      <legend>{title}</legend>
      <ul className={styles.rows}>{children}</ul>
      <button type="button" className={styles.textButton} onClick={onAdd}><FiPlus aria-hidden />{addLabel}</button>
    </fieldset>
  );
}

/** The flowchart as lists of blocks, connections and groups. */
function FormPanel({ chart, labels, update }: Readonly<FlowchartEditProps>) {
  return (
    <div className={styles.sections}>
      <Section title={labels.blocks} addLabel={labels.addBlock} onAdd={() => update(addNode(chart, labels.newBlock))}>
        {chart.nodes.map((node) => (
          <li key={node.id} className={styles.row} data-row="block"><BlockFields chart={chart} labels={labels} update={update} node={node} /></li>
        ))}
      </Section>
      <Section title={labels.connections} addLabel={labels.addConnection} onAdd={() => update(addEdge(chart))}>
        {chart.edges.map((_edge, index) => (
          // Connections have no id of their own: their place in the list names them.
          <li key={index} className={styles.row} data-row="connection"><ConnectionFields chart={chart} labels={labels} update={update} index={index} /></li>
        ))}
      </Section>
      <Section title={labels.groups} addLabel={labels.addGroup} onAdd={() => update(addGroup(chart, labels.newGroup))}>
        {chart.groups.map((group) => (
          <li key={group.id} className={styles.row} data-row="group"><GroupFields chart={chart} labels={labels} update={update} group={group} /></li>
        ))}
      </Section>
    </div>
  );
}

function ModeSwitch({ mode, labels, onModeChange }: Readonly<Pick<MmdEditorProps, "mode" | "labels" | "onModeChange">>) {
  return (
    <fieldset className={styles.modes}>
      <legend className={styles.modesLegend}>{labels.editMode}</legend>
      {MMD_EDITOR_MODES.map((item) => (
        <button key={item} type="button" className={styles.textButton} aria-pressed={mode === item} onClick={() => onModeChange(item)}>{labels[MODE_LABELS[item]]}</button>
      ))}
    </fieldset>
  );
}

/**
 * Editor of a diagram: a visual one for flowcharts, in lists of fields or by
 * dragging on the diagram, over the Mermaid source, which stays editable as
 * text for everything else. Every change is published as source.
 */
export function MmdEditor({ source, original, labels, mode, onModeChange, drag, onChange }: Readonly<MmdEditorProps>) {
  const { chart } = drag;
  const update = (next: Flowchart) => onChange(serializeFlowchart(next));
  const panel = (flowchart: Flowchart) => (mode === "drag"
    ? <MmdDragPanel chart={flowchart} labels={labels} update={update} drag={drag} />
    : <FormPanel chart={flowchart} labels={labels} update={update} />);

  return (
    <section className={styles.editor} aria-label={labels.editor} data-testid="mmd-editor">
      <div className={styles.bar}>
        {chart && <ModeSwitch mode={mode} labels={labels} onModeChange={onModeChange} />}
        {chart && <label className={styles.direction}>
          <span>{labels.direction}</span>
          <NativeSelect value={chart.direction} onChange={(event) => update({ ...chart, direction: event.target.value as FlowDirection })}>
            {FLOW_DIRECTIONS.map((direction) => <option key={direction} value={direction}>{labels[DIRECTION_LABELS[direction]]}</option>)}
          </NativeSelect>
        </label>}
        <span className={styles.barActions}>
          <button type="button" className={styles.textButton} onClick={() => onChange(newDiagramSource(labels))}><FiFilePlus aria-hidden />{labels.newDiagram}</button>
          <button type="button" className={styles.textButton} onClick={() => onChange(original)} disabled={source === original}><FiRotateCcw aria-hidden />{labels.restoreOriginal}</button>
        </span>
      </div>
      {chart
        ? panel(chart)
        : <p className={styles.notice}>{labels.visualUnavailable}</p>}
      {/* While the diagram itself is edited, the shapes stay right above it: the source is left to the form. */}
      {!(chart && mode === "drag") && <label className={styles.sourceField}>
        <span>{labels.editorSource}</span>
        <textarea className={styles.sourceInput} value={source} spellCheck={false} rows={8} onChange={(event) => onChange(event.target.value)} />
      </label>}
    </section>
  );
}
