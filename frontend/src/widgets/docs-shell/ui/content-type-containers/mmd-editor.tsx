"use client";

import { useMemo, type ReactNode } from "react";
import { FiFilePlus } from "@react-icons/all-files/fi/FiFilePlus";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiRotateCcw } from "@react-icons/all-files/fi/FiRotateCcw";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { NativeSelect } from "@/shared/ui/native-select/native-select";
import {
  FLOW_DIRECTIONS,
  FLOW_LINES,
  FLOW_SHAPES,
  addEdge,
  addGroup,
  addNode,
  emptyFlowchart,
  parseFlowchart,
  removeEdge,
  removeGroup,
  removeNode,
  serializeFlowchart,
  updateEdge,
  updateGroup,
  updateNode,
  type FlowDirection,
  type FlowLine,
  type FlowShape,
  type Flowchart,
} from "../../model/mmd-flowchart";
import type { MmdLabels } from "../../model/mmd-labels";
import styles from "./mmd-editor.module.css";

interface MmdEditorProps {
  /** Mermaid source being edited. */
  source: string;
  /** Source of the published diagram, to go back to. */
  original: string;
  labels: MmdLabels;
  onChange: (source: string) => void;
}

interface SectionProps {
  chart: Flowchart;
  labels: MmdLabels;
  /** Publishes the changed flowchart. */
  update: (chart: Flowchart) => void;
}

const DIRECTION_LABELS: Readonly<Record<FlowDirection, keyof MmdLabels>> = {
  TD: "directionTD",
  LR: "directionLR",
  BT: "directionBT",
  RL: "directionRL",
};

const SHAPE_LABELS: Readonly<Record<FlowShape, keyof MmdLabels>> = {
  rectangle: "shapeRectangle",
  rounded: "shapeRounded",
  stadium: "shapeStadium",
  decision: "shapeDecision",
  circle: "shapeCircle",
  database: "shapeDatabase",
  subroutine: "shapeSubroutine",
  hexagon: "shapeHexagon",
  parallelogram: "shapeParallelogram",
};

const LINE_LABELS: Readonly<Record<FlowLine, keyof MmdLabels>> = {
  arrow: "lineArrow",
  open: "lineOpen",
  dotted: "lineDotted",
  thick: "lineThick",
};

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

function RemoveButton({ label, onClick }: Readonly<{ label: string; onClick: () => void }>) {
  return <button type="button" className={styles.iconButton} onClick={onClick} aria-label={label} title={label}><FiTrash2 aria-hidden /></button>;
}

function BlockRows({ chart, labels, update }: Readonly<SectionProps>) {
  return (
    <Section title={labels.blocks} addLabel={labels.addBlock} onAdd={() => update(addNode(chart, labels.newBlock))}>
      {chart.nodes.map((node) => (
        <li key={node.id} className={styles.row} data-row="block">
          <input className={styles.input} type="text" value={node.label} aria-label={`${labels.text}: ${node.id}`}
            onChange={(event) => update(updateNode(chart, node.id, { label: event.target.value }))} />
          <NativeSelect value={node.shape} aria-label={`${labels.shape}: ${node.id}`}
            onChange={(event) => update(updateNode(chart, node.id, { shape: event.target.value as FlowShape }))}>
            {FLOW_SHAPES.map((shape) => <option key={shape} value={shape}>{labels[SHAPE_LABELS[shape]]}</option>)}
          </NativeSelect>
          <NativeSelect value={node.group ?? ""} aria-label={`${labels.group}: ${node.id}`} disabled={chart.groups.length === 0}
            onChange={(event) => update(updateNode(chart, node.id, { group: event.target.value || undefined }))}>
            <option value="">{labels.noGroup}</option>
            {chart.groups.map((group) => <option key={group.id} value={group.id}>{group.title}</option>)}
          </NativeSelect>
          <RemoveButton label={`${labels.remove}: ${node.label || node.id}`} onClick={() => update(removeNode(chart, node.id))} />
        </li>
      ))}
    </Section>
  );
}

function ConnectionRows({ chart, labels, update }: Readonly<SectionProps>) {
  const nodeOptions = chart.nodes.map((node) => <option key={node.id} value={node.id}>{node.label || node.id}</option>);
  return (
    <Section title={labels.connections} addLabel={labels.addConnection} onAdd={() => update(addEdge(chart))}>
      {chart.edges.map((edge, index) => {
        const name = `${index + 1}`;
        return (
          // Connections have no id of their own: their place in the list names them.
          <li key={index} className={styles.row} data-row="connection">
            <NativeSelect value={edge.from} aria-label={`${labels.from}: ${name}`} onChange={(event) => update(updateEdge(chart, index, { from: event.target.value }))}>{nodeOptions}</NativeSelect>
            <NativeSelect value={edge.to} aria-label={`${labels.to}: ${name}`} onChange={(event) => update(updateEdge(chart, index, { to: event.target.value }))}>{nodeOptions}</NativeSelect>
            <NativeSelect value={edge.line} aria-label={`${labels.line}: ${name}`} onChange={(event) => update(updateEdge(chart, index, { line: event.target.value as FlowLine }))}>
              {FLOW_LINES.map((line) => <option key={line} value={line}>{labels[LINE_LABELS[line]]}</option>)}
            </NativeSelect>
            <input className={styles.input} type="text" value={edge.label ?? ""} placeholder={labels.text} aria-label={`${labels.text}: ${name}`}
              onChange={(event) => update(updateEdge(chart, index, { label: event.target.value }))} />
            <RemoveButton label={`${labels.remove}: ${name}`} onClick={() => update(removeEdge(chart, index))} />
          </li>
        );
      })}
    </Section>
  );
}

function GroupRows({ chart, labels, update }: Readonly<SectionProps>) {
  return (
    <Section title={labels.groups} addLabel={labels.addGroup} onAdd={() => update(addGroup(chart, labels.newGroup))}>
      {chart.groups.map((group) => (
        <li key={group.id} className={styles.row} data-row="group">
          <input className={styles.input} type="text" value={group.title} aria-label={`${labels.text}: ${group.id}`}
            onChange={(event) => update(updateGroup(chart, group.id, event.target.value))} />
          <RemoveButton label={`${labels.remove}: ${group.title || group.id}`} onClick={() => update(removeGroup(chart, group.id))} />
        </li>
      ))}
    </Section>
  );
}

/**
 * Editor of a diagram: a visual one for flowcharts (direction, blocks,
 * connections and groups) over the Mermaid source, which stays editable as
 * text for everything else. Every change is published as source.
 */
export function MmdEditor({ source, original, labels, onChange }: Readonly<MmdEditorProps>) {
  const chart = useMemo(() => parseFlowchart(source), [source]);
  const update = (next: Flowchart) => onChange(serializeFlowchart(next));

  return (
    <section className={styles.editor} aria-label={labels.editor} data-testid="mmd-editor">
      <div className={styles.bar}>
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
        ? <div className={styles.sections}>
            <BlockRows chart={chart} labels={labels} update={update} />
            <ConnectionRows chart={chart} labels={labels} update={update} />
            <GroupRows chart={chart} labels={labels} update={update} />
          </div>
        : <p className={styles.notice}>{labels.visualUnavailable}</p>}
      <label className={styles.sourceField}>
        <span>{labels.editorSource}</span>
        <textarea className={styles.sourceInput} value={source} spellCheck={false} rows={8} onChange={(event) => onChange(event.target.value)} />
      </label>
    </section>
  );
}
