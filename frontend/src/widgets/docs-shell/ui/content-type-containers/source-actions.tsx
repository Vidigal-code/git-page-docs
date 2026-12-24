"use client";

import { SHIPPED_CONTAINER_ACTIONS, type ContainerActionsSettings } from "@/entities/docs";
import { downloadTextFile } from "@/shared/lib/text-file-actions";
import { ActionButton } from "@/shared/ui/action-bar";
import { useCopyFeedback } from "../../model/use-copy-feedback";
import { ContainerActionIcon } from "./container-action-icon";
import styles from "../../docs-shell.module.css";

export interface SourceActionLabels {
  copy: string;
  copied: string;
  copyError: string;
  download: string;
}

/** What a text is saved as, by the type of the container that shows it. */
const MIME_TYPES = {
  md: "text/markdown;charset=utf-8",
  mmd: "text/vnd.mermaid;charset=utf-8",
  code: "text/plain;charset=utf-8",
} as const;

interface SourceActionsProps {
  /** The type of the container the text is of. */
  type: keyof typeof MIME_TYPES;
  /** The text as it is written in its file, not as it is drawn. */
  source: string;
  fileName: string;
  labels: SourceActionLabels;
  /** Which of the two are offered, and their icons; what every site starts with when absent. */
  actions?: ContainerActionsSettings;
}

/** Copies the text a container shows, or downloads its file: two buttons for the bar above it. */
export function SourceActions({ type, source, fileName, labels, actions = SHIPPED_CONTAINER_ACTIONS }: Readonly<SourceActionsProps>) {
  const { state, copy } = useCopyFeedback();
  const copyLabel = { idle: labels.copy, copied: labels.copied, error: labels.copyError }[state];
  return (
    <>
      {actions.controls.copy && <ActionButton label={copyLabel} data-testid={`${type}-copy`} data-part="actions" data-name="copy"
        data-done={state === "copied" ? "" : undefined} onClick={() => void copy(source)}>
        <ContainerActionIcon name={state === "copied" ? "copied" : "copy"} actions={actions} />
      </ActionButton>}
      {actions.controls.download && <ActionButton label={labels.download} data-testid={`${type}-download`} data-part="actions" data-name="download"
        onClick={() => downloadTextFile(source, { name: fileName, mimeType: MIME_TYPES[type] })}>
        <ContainerActionIcon name="download" actions={actions} />
      </ActionButton>}
      <output className={styles.visuallyHidden} aria-live="polite">{state === "idle" ? "" : copyLabel}</output>
    </>
  );
}
