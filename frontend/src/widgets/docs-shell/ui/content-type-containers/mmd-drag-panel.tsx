"use client";

import { useEffect, useRef } from "react";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FLOW_SHAPES, addGroup } from "../../model/mmd-flowchart";
import type { MmdDragEdit } from "../../model/use-mmd-drag-edit";
import { BlockFields, ConnectionFields, GroupFields, SHAPE_LABELS, type FlowchartEditProps } from "./mmd-editor-fields";
import styles from "./mmd-editor.module.css";

type DragPanelProps = Readonly<FlowchartEditProps & { drag: MmdDragEdit }>;

/** The shapes a block can be created from, by a click or by dragging one onto the diagram, and the button that adds a group. */
function Palette({ chart, labels, update, drag }: DragPanelProps) {
  const createGroup = () => {
    const next = addGroup(chart, labels.newGroup);
    update(next);
    const created = next.groups.at(-1);
    if (created) drag.select({ kind: "group", id: created.id, rename: true });
  };
  return (
    <fieldset className={styles.section}>
      <legend>{labels.shapes}</legend>
      <div className={styles.palette}>
        {FLOW_SHAPES.map((shape) => {
          const name = labels[SHAPE_LABELS[shape]];
          return (
            <button key={shape} type="button" className={styles.textButton} data-shape={shape}
              onClick={(event) => drag.addShape(shape, event.detail > 0)}
              onPointerDown={(event) => {
                if (event.button === 0) drag.startShapeDrag(shape, name, { x: event.clientX, y: event.clientY });
              }}>
              <FiPlus aria-hidden /><span>{name}</span>
            </button>
          );
        })}
        <button type="button" className={styles.textButton} onClick={createGroup}><FiPlus aria-hidden /><span>{labels.addGroup}</span></button>
      </div>
    </fieldset>
  );
}

/** Fields of the block, group or connection selected on the diagram; a block also lists the connections that leave it. */
function Selection({ chart, labels, update, drag }: DragPanelProps) {
  const { selection } = drag;
  const textRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (!selection?.rename) return;
    textRef.current?.focus();
    textRef.current?.select();
  }, [selection]);

  const node = selection?.kind === "node" ? chart.nodes.find((item) => item.id === selection.id) : undefined;
  const group = selection?.kind === "group" ? chart.groups.find((item) => item.id === selection.id) : undefined;
  if (group) {
    return (
      <fieldset className={styles.section} data-testid="mmd-selection">
        <legend>{labels.selectedGroup}</legend>
        <div className={styles.row} data-row="group"><GroupFields chart={chart} labels={labels} update={update} group={group} textRef={textRef} /></div>
      </fieldset>
    );
  }
  if (selection?.kind === "edge") {
    return (
      <fieldset className={styles.section} data-testid="mmd-selection">
        <legend>{labels.selectedConnection}</legend>
        <div className={styles.row} data-row="connection"><ConnectionFields chart={chart} labels={labels} update={update} index={selection.index} /></div>
      </fieldset>
    );
  }
  if (!node) return null;
  const outgoing = chart.edges.flatMap((edge, index) => (edge.from === node.id ? [index] : []));
  return (
    <fieldset className={styles.section} data-testid="mmd-selection">
      <legend>{labels.selectedBlock}</legend>
      <ul className={styles.rows}>
        <li className={styles.row} data-row="block"><BlockFields chart={chart} labels={labels} update={update} node={node} textRef={textRef} onDuplicate={drag.duplicateSelection} /></li>
        {outgoing.map((index) => (
          <li key={index} className={styles.row} data-row="connection"><ConnectionFields chart={chart} labels={labels} update={update} index={index} /></li>
        ))}
      </ul>
    </fieldset>
  );
}

/** The editor in its drag mode: the diagram itself is edited, and this panel holds what is dragged onto it and the fields of what is selected. */
export function MmdDragPanel(props: DragPanelProps) {
  return (
    <div className={styles.sections}>
      <p className={styles.notice}>{props.labels.dragHint}</p>
      <Palette {...props} />
      <Selection {...props} />
    </div>
  );
}
