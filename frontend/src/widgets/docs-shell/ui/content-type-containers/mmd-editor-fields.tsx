"use client";

import type { Ref } from "react";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { ModalSelect } from "@/shared/ui/modal-select";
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
    <ModalSelect label={`${labels.shape}: ${node.id}`} closeLabel={labels.close} value={node.shape}
      onValueChange={(shape) => update(updateNode(chart, node.id, { shape: shape as FlowShape }))}
      options={FLOW_SHAPES.map((shape) => ({ id: shape, label: labels[SHAPE_LABELS[shape]] }))} />
    <ModalSelect label={`${labels.group}: ${node.id}`} closeLabel={labels.close} value={node.group ?? ""} disabled={chart.groups.length === 0}
      onValueChange={(group) => update(updateNode(chart, node.id, { group: group || undefined }))}
      options={[{ id: "", label: labels.noGroup }, ...chart.groups.map((group) => ({ id: group.id, label: group.title }))]} />
    <RemoveButton label={`${labels.remove}: ${node.label || node.id}`} onClick={() => update(removeNode(chart, node.id))} />
  </>;
}

/** Ends, line, text and removal of the connection at `index`: the cells of a connection row. */
export function ConnectionFields({ chart, labels, update, index }: Readonly<FlowchartEditProps & { index: number }>) {
  const edge = chart.edges[index];
  // Connections have no id of their own: their place in the list names them.
  const name = `${index + 1}`;
  const nodeOptions = chart.nodes.map((node) => ({ id: node.id, label: node.label || node.id }));
  return <>
    <ModalSelect label={`${labels.from}: ${name}`} closeLabel={labels.close} value={edge.from} options={nodeOptions} onValueChange={(from) => update(updateEdge(chart, index, { from }))} />
    <ModalSelect label={`${labels.to}: ${name}`} closeLabel={labels.close} value={edge.to} options={nodeOptions} onValueChange={(to) => update(updateEdge(chart, index, { to }))} />
    <ModalSelect label={`${labels.line}: ${name}`} closeLabel={labels.close} value={edge.line} onValueChange={(line) => update(updateEdge(chart, index, { line: line as FlowLine }))}
      options={FLOW_LINES.map((line) => ({ id: line, label: labels[LINE_LABELS[line]] }))} />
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
