import {
  MERMAID_SCENARIO_OUTCOMES,
  MERMAID_STEP_STATUSES,
  type MermaidNodeDetail,
  type MermaidPlayback,
  type MermaidScenario,
  type MermaidScenarioOutcome,
  type MermaidScenarioStep,
  type MermaidStepStatus,
} from "../../model/types/mermaid";

export const DEFAULT_MERMAID_PLAYBACK: MermaidPlayback = {
  stepDurationMs: 1600,
  speeds: [0.5, 1, 1.5, 2],
  defaultSpeed: 1,
  autoPlay: false,
  loop: false,
};

const MIN_SPEED = 0.1;
const MAX_SPEED = 8;
const MIN_STEP_DURATION_MS = 100;
const MAX_STEP_DURATION_MS = 60_000;
const MAX_SCENARIOS = 50;
const MAX_STEPS = 500;
const MAX_TARGETS = 200;
const MAX_DETAILS = 200;
const MAX_DETAIL_CHARACTERS = 5000;
const EDGE = /^\s*[^\s>-][^>]*->\s*\S.*$/;

export interface ParsedMermaidConfig {
  /** Path of the diagram file, relative to the configuration file. */
  diagram?: string;
  /** Diagram source written inside the configuration file. */
  source?: string;
  title?: string;
  description?: string;
  playback: MermaidPlayback;
  scenarios: MermaidScenario[];
  details: MermaidNodeDetail[];
  issues: string[];
}

type ConfigRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ConfigRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function inRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

/** Collects the problems of one configuration so every one of them reaches the reader. */
class IssueLog {
  readonly issues: string[] = [];

  add(message: string): void {
    this.issues.push(message);
  }

  /** A list of non-empty texts; anything else is reported and left out. */
  texts(value: unknown, label: string): string[] {
    if (value === undefined) return [];
    if (!Array.isArray(value)) {
      this.add(`${label} must be a list of texts`);
      return [];
    }
    const texts = value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    if (texts.length !== value.length) this.add(`${label} must contain only non-empty texts`);
    return texts.slice(0, MAX_TARGETS);
  }

  /** One of the allowed words; an unknown word is reported and replaced by the fallback. */
  choice<T extends string>(value: unknown, allowed: readonly T[], selection: { label: string; fallback: T }): T {
    if (value === undefined) return selection.fallback;
    if ((allowed as readonly unknown[]).includes(value)) return value as T;
    this.add(`${selection.label} must be one of: ${allowed.join(", ")}`);
    return selection.fallback;
  }
}

interface NumberRule {
  label: string;
  min: number;
  max: number;
  fallback: number;
}

/** The number when it is inside the range; otherwise the fallback, reporting a value that was given. */
function numberBetween(value: unknown, { label, min, max, fallback }: NumberRule, log: IssueLog): number {
  if (value === undefined) return fallback;
  if (inRange(value, min, max)) return value;
  log.add(`${label} must be between ${min} and ${max}`);
  return fallback;
}

/** The speeds in ascending order without repetition; a list with any invalid speed is reported and replaced by the defaults. */
function parseSpeeds(value: unknown, log: IssueLog): number[] {
  if (value === undefined) return DEFAULT_MERMAID_PLAYBACK.speeds;
  const speeds = Array.isArray(value) ? value.filter((speed) => inRange(speed, MIN_SPEED, MAX_SPEED)) : [];
  if (Array.isArray(value) && speeds.length > 0 && speeds.length === value.length) {
    return Array.from(new Set(speeds)).sort((left, right) => left - right);
  }
  log.add(`playback.speeds must be a list of numbers between ${MIN_SPEED} and ${MAX_SPEED}`);
  return DEFAULT_MERMAID_PLAYBACK.speeds;
}

function parsePlayback(value: unknown, log: IssueLog): MermaidPlayback {
  if (value === undefined) return DEFAULT_MERMAID_PLAYBACK;
  if (!isRecord(value)) {
    log.add("playback must be an object");
    return DEFAULT_MERMAID_PLAYBACK;
  }
  const playback = {
    ...DEFAULT_MERMAID_PLAYBACK,
    stepDurationMs: numberBetween(value.stepDurationMs, { label: "playback.stepDurationMs", min: MIN_STEP_DURATION_MS, max: MAX_STEP_DURATION_MS, fallback: DEFAULT_MERMAID_PLAYBACK.stepDurationMs }, log),
    speeds: parseSpeeds(value.speeds, log),
    defaultSpeed: numberBetween(value.defaultSpeed, { label: "playback.defaultSpeed", min: MIN_SPEED, max: MAX_SPEED, fallback: DEFAULT_MERMAID_PLAYBACK.defaultSpeed }, log),
  };
  if (!playback.speeds.includes(playback.defaultSpeed)) {
    playback.speeds = [...playback.speeds, playback.defaultSpeed].sort((left, right) => left - right);
  }
  for (const key of ["autoPlay", "loop"] as const) {
    const flag = value[key];
    if (typeof flag === "boolean") playback[key] = flag;
    else if (flag !== undefined) log.add(`playback.${key} must be true or false`);
  }
  return playback;
}

function parseStep(value: unknown, label: string, log: IssueLog): MermaidScenarioStep | undefined {
  if (!isRecord(value)) {
    log.add(`${label} must be an object`);
    return undefined;
  }
  const nodes = log.texts(value.nodes, `${label}.nodes`);
  const edges = log.texts(value.edges, `${label}.edges`).filter((edge) => {
    if (EDGE.test(edge)) return true;
    log.add(`${label}.edges: "${edge}" must be written as "from->to"`);
    return false;
  });
  const selectors = log.texts(value.selectors, `${label}.selectors`);
  const step: MermaidScenarioStep = {
    nodes,
    edges,
    selectors,
    status: log.choice<MermaidStepStatus>(value.status, MERMAID_STEP_STATUSES, { label: `${label}.status`, fallback: "active" }),
  };
  const title = optionalText(value.title);
  const description = optionalText(value.description);
  if (title) step.title = title;
  if (description) step.description = description;
  if (value.durationMs !== undefined) {
    if (inRange(value.durationMs, MIN_STEP_DURATION_MS, MAX_STEP_DURATION_MS)) step.durationMs = value.durationMs;
    else log.add(`${label}.durationMs must be between ${MIN_STEP_DURATION_MS} and ${MAX_STEP_DURATION_MS}`);
  }
  if (!nodes.length && !edges.length && !selectors.length && !title && !description) {
    log.add(`${label} names no node, edge, selector or text`);
    return undefined;
  }
  return step;
}

function parseScenario(value: unknown, index: number, log: IssueLog): MermaidScenario | undefined {
  const label = `scenarios[${index}]`;
  if (!isRecord(value)) {
    log.add(`${label} must be an object`);
    return undefined;
  }
  if (!Array.isArray(value.steps) || value.steps.length === 0) {
    log.add(`${label}.steps must be a list with at least one step`);
    return undefined;
  }
  if (value.steps.length > MAX_STEPS) log.add(`${label}.steps keeps only the first ${MAX_STEPS} steps`);
  const steps = value.steps.slice(0, MAX_STEPS).flatMap((step, stepIndex) => parseStep(step, `${label}.steps[${stepIndex}]`, log) ?? []);
  if (steps.length === 0) return undefined;
  const id = optionalText(value.id) ?? `scenario-${index + 1}`;
  const scenario: MermaidScenario = {
    id,
    title: optionalText(value.title) ?? id,
    outcome: log.choice<MermaidScenarioOutcome>(value.outcome, MERMAID_SCENARIO_OUTCOMES, { label: `${label}.outcome`, fallback: "neutral" }),
    steps,
  };
  const description = optionalText(value.description);
  if (description) scenario.description = description;
  return scenario;
}

function parseScenarios(value: unknown, log: IssueLog): MermaidScenario[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    log.add("scenarios must be a list");
    return [];
  }
  if (value.length > MAX_SCENARIOS) log.add(`only the first ${MAX_SCENARIOS} scenarios are kept`);
  const seen = new Set<string>();
  return value.slice(0, MAX_SCENARIOS).flatMap((item, index) => {
    const scenario = parseScenario(item, index, log);
    if (!scenario) return [];
    if (seen.has(scenario.id)) {
      log.add(`scenarios[${index}].id "${scenario.id}" is repeated`);
      return [];
    }
    seen.add(scenario.id);
    return [scenario];
  });
}

function parseDetail(node: string, value: unknown, log: IssueLog): MermaidNodeDetail | undefined {
  const label = `details.${node}`;
  // The text alone is enough: "stock": "Checked against the warehouse."
  const record = typeof value === "string" ? { text: value } : value;
  const text = isRecord(record) ? optionalText(record.text) : undefined;
  if (!isRecord(record) || !text) {
    log.add(`${label} needs a "text"`);
    return undefined;
  }
  if (text.length > MAX_DETAIL_CHARACTERS) log.add(`${label}.text keeps its first ${MAX_DETAIL_CHARACTERS} characters`);
  const detail: MermaidNodeDetail = { node, text: text.slice(0, MAX_DETAIL_CHARACTERS).trim() };
  const title = optionalText(record.title);
  if (title) detail.title = title.trim();
  return detail;
}

/** The information of the nodes: an object of node ids, each with a `text` and an optional `title`. */
function parseDetails(value: unknown, log: IssueLog): MermaidNodeDetail[] {
  if (value === undefined) return [];
  if (!isRecord(value)) {
    log.add("details must be an object of node ids");
    return [];
  }
  const entries = Object.entries(value);
  if (entries.length > MAX_DETAILS) log.add(`only the first ${MAX_DETAILS} details are kept`);
  return entries.slice(0, MAX_DETAILS).flatMap(([node, detail]) => parseDetail(node, detail, log) ?? []);
}

/** Validates a diagram configuration; whatever is invalid is reported in `issues` and left out. */
export function parseMermaidConfig(raw: unknown): ParsedMermaidConfig {
  const log = new IssueLog();
  if (!isRecord(raw)) {
    return { playback: DEFAULT_MERMAID_PLAYBACK, scenarios: [], details: [], issues: ["the configuration must be an object"] };
  }
  const diagram = optionalText(raw.diagram);
  const source = optionalText(raw.source);
  if (!diagram && !source) log.add('the configuration needs "diagram" (a file path) or "source" (the diagram text)');
  if (diagram && source) log.add('"diagram" and "source" are both set; "source" is used');
  const parsed: ParsedMermaidConfig = {
    playback: parsePlayback(raw.playback, log),
    scenarios: parseScenarios(raw.scenarios, log),
    details: parseDetails(raw.details, log),
    issues: log.issues,
  };
  if (source) parsed.source = source;
  else if (diagram) parsed.diagram = diagram;
  const title = optionalText(raw.title);
  const description = optionalText(raw.description);
  if (title) parsed.title = title;
  if (description) parsed.description = description;
  return parsed;
}
