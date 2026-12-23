import type { SourceOrigin } from "./source-origin";

/** How a step marks the diagram elements it names. */
export const MERMAID_STEP_STATUSES = ["active", "success", "failure", "warning"] as const;
export type MermaidStepStatus = (typeof MERMAID_STEP_STATUSES)[number];

/** How a scenario ends. */
export const MERMAID_SCENARIO_OUTCOMES = ["success", "failure", "neutral"] as const;
export type MermaidScenarioOutcome = (typeof MERMAID_SCENARIO_OUTCOMES)[number];

export interface MermaidScenarioStep {
  title?: string;
  description?: string;
  /** Node ids as written in the diagram source. */
  nodes: string[];
  /** Connections written as `from->to`, with the node ids of the diagram source. */
  edges: string[];
  /** CSS selectors resolved inside the rendered diagram, for diagram types without node ids. */
  selectors: string[];
  status: MermaidStepStatus;
  /** Time this step stays on screen at speed 1; the playback default applies when absent. */
  durationMs?: number;
}

export interface MermaidScenario {
  id: string;
  title: string;
  description?: string;
  outcome: MermaidScenarioOutcome;
  steps: MermaidScenarioStep[];
}

/** What the reader is told about one node: opened from the mark the node gets in the diagram. */
export interface MermaidNodeDetail {
  /** Node id as written in the diagram source. */
  node: string;
  /** Heading of the panel; the id of the node when absent. */
  title?: string;
  /** The information itself; a blank line starts a new paragraph. */
  text: string;
}

export interface MermaidPlayback {
  stepDurationMs: number;
  speeds: number[];
  defaultSpeed: number;
  autoPlay: boolean;
  loop: boolean;
}

/** One diagram ready to render: its source and the scenarios that walk through it. */
export interface MermaidDocument {
  source: string;
  /** File the source came from, used as the download name. */
  fileName: string;
  /** Where the source is kept; absent for a diagram that is not shown. */
  origin?: SourceOrigin;
  title?: string;
  description?: string;
  playback: MermaidPlayback;
  scenarios: MermaidScenario[];
  /** Nodes with more to tell: each one gets a mark that opens its information. */
  details: MermaidNodeDetail[];
  /** Problems found while reading the files; shown to the reader instead of being dropped. */
  issues: string[];
}
