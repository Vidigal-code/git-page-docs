"use client";

import type { ReactNode } from "react";
import type { IconType } from "@react-icons/all-files";
import { FiCornerUpLeft } from "@react-icons/all-files/fi/FiCornerUpLeft";
import { FiCornerUpRight } from "@react-icons/all-files/fi/FiCornerUpRight";
import { FiFilePlus } from "@react-icons/all-files/fi/FiFilePlus";
import { FiList } from "@react-icons/all-files/fi/FiList";
import { FiMove } from "@react-icons/all-files/fi/FiMove";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiRotateCcw } from "@react-icons/all-files/fi/FiRotateCcw";
import { ModalSelect } from "@/shared/ui/modal-select";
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
import { TYPED, type ChangeOptions, type MmdHistory } from "../../model/use-mmd-history";
import { MmdDragPanel } from "./mmd-drag-panel";
import { BlockFields, ConnectionFields, GroupFields, type FlowchartEditProps } from "./mmd-editor-fields";
import styles from "./mmd-editor.module.css";

/** How a flowchart is edited: in lists of fields, or by dragging on the diagram itself. */
export const MMD_EDITOR_MODES = ["form", "drag"] as const;
export type MmdEditorMode = (typeof MMD_EDITOR_MODES)[number];

interface MmdEditorProps {
  /** Mermaid source being edited, with the steps it went through. */
  history: MmdHistory;
  /** Source of the published diagram, to go back to. */
  original: string;
  labels: MmdLabels;
  mode: MmdEditorMode;
  onModeChange: (mode: MmdEditorMode) => void;
  /** Editing on the diagram: the flowchart read from the source and what is selected on it. */
  drag: MmdDragEdit;
}

const DIRECTION_LABELS: Readonly<Record<FlowDirection, keyof MmdLabels>> = {
  TD: "directionTD",
  LR: "directionLR",
  BT: "directionBT",
  RL: "directionRL",
};

const MODE_LABELS: Readonly<Record<MmdEditorMode, keyof MmdLabels>> = { form: "modeForm", drag: "modeDrag" };
const MODE_ICONS: Readonly<Record<MmdEditorMode, IconType>> = { form: FiList, drag: FiMove };

/** The diagram a new flow starts from: one block, ready to be renamed and connected. */
export function newDiagramSource(labels: MmdLabels): string {
  return serializeFlowchart(addNode(emptyFlowchart(), labels.newBlock));
}

function Section({ title, addLabel, onAdd, children }: Readonly<{ title: string; addLabel: string; onAdd: () => void; children: ReactNode }>) {
  return (
    <fieldset className={styles.section}>
      <legend>{title}</legend>
      <ul className={styles.rows}>{children}</ul>
      <button type="button" className={styles.textButton} onClick={onAdd}><FiPlus aria-hidden /><span>{addLabel}</span></button>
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
        {Array.from(chart.edges.keys(), (place) => (
          // Connections have no id of their own: their place in the list names them.
          <li key={place} className={styles.row} data-row="connection"><ConnectionFields chart={chart} labels={labels} update={update} index={place} /></li>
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
      {MMD_EDITOR_MODES.map((item) => {
        const Icon = MODE_ICONS[item];
        return <button key={item} type="button" className={styles.textButton} aria-pressed={mode === item} onClick={() => onModeChange(item)}><Icon aria-hidden /><span>{labels[MODE_LABELS[item]]}</span></button>;
      })}
    </fieldset>
  );
}

/**
 * Editor of a diagram: a visual one for flowcharts, in lists of fields or by
 * dragging on the diagram, over the Mermaid source, which stays editable as
 * text for everything else. Every change is published as source.
 */
export function MmdEditor({ history, original, labels, mode, onModeChange, drag }: Readonly<MmdEditorProps>) {
  const { chart } = drag;
  const { source, change: onChange } = history;
  const update = (next: Flowchart, options?: ChangeOptions) => onChange(serializeFlowchart(next), options);
  const panel = (flowchart: Flowchart) => (mode === "drag"
    ? <MmdDragPanel chart={flowchart} labels={labels} update={update} drag={drag} />
    : <FormPanel chart={flowchart} labels={labels} update={update} />);

  return (
    <section className={styles.editor} aria-label={labels.editor} data-testid="mmd-editor">
      <div className={styles.bar}>
        {chart && <ModeSwitch mode={mode} labels={labels} onModeChange={onModeChange} />}
        {chart && <label className={styles.direction}>
          <span>{labels.direction}</span>
          <ModalSelect label={labels.direction} closeLabel={labels.close} value={chart.direction} onValueChange={(direction) => update({ ...chart, direction: direction as FlowDirection })}
            options={FLOW_DIRECTIONS.map((direction) => ({ id: direction, label: labels[DIRECTION_LABELS[direction]] }))} />
        </label>}
        <span className={styles.barActions}>
          <button type="button" className={styles.textButton} onClick={history.undo} disabled={!history.canUndo}><FiCornerUpLeft aria-hidden /><span>{labels.undo}</span></button>
          <button type="button" className={styles.textButton} onClick={history.redo} disabled={!history.canRedo}><FiCornerUpRight aria-hidden /><span>{labels.redo}</span></button>
          <button type="button" className={styles.textButton} onClick={() => onChange(newDiagramSource(labels))}><FiFilePlus aria-hidden /><span>{labels.newDiagram}</span></button>
          <button type="button" className={styles.textButton} onClick={() => onChange(original)} disabled={source === original}><FiRotateCcw aria-hidden /><span>{labels.restoreOriginal}</span></button>
        </span>
      </div>
      {chart
        ? panel(chart)
        : <p className={styles.notice}>{labels.visualUnavailable}</p>}
      {/* While the diagram itself is edited, the shapes stay right above it: the source is left to the form. */}
      {!(chart && mode === "drag") && <label className={styles.sourceField}>
        <span>{labels.editorSource}</span>
        <textarea className={styles.sourceInput} value={source} spellCheck={false} rows={8} onChange={(event) => onChange(event.target.value, TYPED)} />
      </label>}
    </section>
  );
}
