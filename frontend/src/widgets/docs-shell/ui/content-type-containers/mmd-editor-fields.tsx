"use client";

import type { Ref } from "react";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { NativeSelect } from "@/shared/ui/native-select/native-select";
import {
  FLOW_LINES,
  FLOW_SHAPES,
  removeEdge,
  removeGroup,
  removeNode,
  updateEdge,
  updateGroup,
  updateNode,
  type FlowGroup,
  type FlowLine,
  type FlowNode,
  type FlowShape,
  type Flowchart,
} from "../../model/mmd-flowchart";
import type { MmdLabels } from "../../model/mmd-labels";
import styles from "./mmd-editor.module.css";

/** What every part of the editor works on. */
export interface FlowchartEditProps {
  chart: Flowchart;
  labels: MmdLabels;
  /** Publishes the changed flowchart. */
  update: (chart: Flowchart) => void;
}

export const SHAPE_LABELS: Readonly<Record<FlowShape, keyof MmdLabels>> = {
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

export function RemoveButton({ label, onClick }: Readonly<{ label: string; onClick: () => void }>) {
  return <button type="button" className={styles.iconButton} onClick={onClick} aria-label={label} title={label}><FiTrash2 aria-hidden /></button>;
}

/** Text, shape, group and removal of one block: the cells of a block row. */
export function BlockFields({ chart, labels, update, node, textRef }: Readonly<FlowchartEditProps & { node: FlowNode; textRef?: Ref<HTMLInputElement> }>) {
  return <>
    <input ref={textRef} className={styles.input} type="text" value={node.label} aria-label={`${labels.text}: ${node.id}`}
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
  </>;
}

/** Ends, line, text and removal of the connection at `index`: the cells of a connection row. */
export function ConnectionFields({ chart, labels, update, index }: Readonly<FlowchartEditProps & { index: number }>) {
  const edge = chart.edges[index];
  // Connections have no id of their own: their place in the list names them.
  const name = `${index + 1}`;
  const nodeOptions = chart.nodes.map((node) => <option key={node.id} value={node.id}>{node.label || node.id}</option>);
  return <>
    <NativeSelect value={edge.from} aria-label={`${labels.from}: ${name}`} onChange={(event) => update(updateEdge(chart, index, { from: event.target.value }))}>{nodeOptions}</NativeSelect>
    <NativeSelect value={edge.to} aria-label={`${labels.to}: ${name}`} onChange={(event) => update(updateEdge(chart, index, { to: event.target.value }))}>{nodeOptions}</NativeSelect>
    <NativeSelect value={edge.line} aria-label={`${labels.line}: ${name}`} onChange={(event) => update(updateEdge(chart, index, { line: event.target.value as FlowLine }))}>
      {FLOW_LINES.map((line) => <option key={line} value={line}>{labels[LINE_LABELS[line]]}</option>)}
    </NativeSelect>
    <input className={styles.input} type="text" value={edge.label ?? ""} placeholder={labels.text} aria-label={`${labels.text}: ${name}`}
      onChange={(event) => update(updateEdge(chart, index, { label: event.target.value }))} />
    <RemoveButton label={`${labels.remove}: ${name}`} onClick={() => update(removeEdge(chart, index))} />
  </>;
}

/** Title and removal of one group: the cells of a group row. */
export function GroupFields({ chart, labels, update, group, textRef }: Readonly<FlowchartEditProps & { group: FlowGroup; textRef?: Ref<HTMLInputElement> }>) {
  return <>
    <input ref={textRef} className={styles.input} type="text" value={group.title} aria-label={`${labels.text}: ${group.id}`}
      onChange={(event) => update(updateGroup(chart, group.id, event.target.value))} />
    <RemoveButton label={`${labels.remove}: ${group.title || group.id}`} onClick={() => update(removeGroup(chart, group.id))} />
  </>;
}
