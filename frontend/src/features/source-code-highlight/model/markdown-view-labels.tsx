"use client";

import { createContext, useContext } from "react";
import { DEFAULT_DIAGRAM_CONTROL_LABELS, type DiagramControlLabels } from "@/shared/lib/mermaid/diagram-controls";
import { DEFAULT_MARKDOWN_ENHANCEMENT_LABELS, type MarkdownEnhancementLabels } from "@/shared/lib/markdown-enhancements";

/** Texts of the controls a rendered document gets: copy buttons and diagram controls. */
export interface MarkdownViewLabels extends MarkdownEnhancementLabels {
  diagram: DiagramControlLabels;
}

export const DEFAULT_MARKDOWN_VIEW_LABELS: MarkdownViewLabels = { ...DEFAULT_MARKDOWN_ENHANCEMENT_LABELS, diagram: DEFAULT_DIAGRAM_CONTROL_LABELS };

const MarkdownViewLabelsContext = createContext<MarkdownViewLabels>(DEFAULT_MARKDOWN_VIEW_LABELS);

/** Gives the documents below it their texts; pass a value that keeps its identity between renders. */
export const MarkdownViewLabelsProvider = MarkdownViewLabelsContext.Provider;

export function useMarkdownViewLabels(): MarkdownViewLabels {
  return useContext(MarkdownViewLabelsContext);
}
