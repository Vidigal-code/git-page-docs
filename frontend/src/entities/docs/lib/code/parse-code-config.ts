import { CODE_LANGUAGES, type CodeDebugStep, type CodeLanguage, type CodePlayback, type CodeVariable } from "../../model/types/code";

export const DEFAULT_CODE_PLAYBACK: CodePlayback = { stepDurationMs: 1200, speeds: [0.5, 1, 2, 4], defaultSpeed: 1 };

const MIN_STEP_DURATION_MS = 100;
const MAX_STEP_DURATION_MS = 60_000;
const MAX_STEPS = 2000;
const MAX_VARIABLES = 100;
const MAX_STACK = 100;

export interface ParsedCodeConfig {
  language?: CodeLanguage;
  /** Path of the source file, relative to the configuration file. */
  file?: string;
  /** Program written inside the configuration file. */
  source?: string;
  title?: string;
  description?: string;
  input: string;
  output?: string;
  steps: CodeDebugStep[];
  breakpoints: number[];
  playback: CodePlayback;
  issues: string[];
}

type ConfigRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ConfigRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLine(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 1;
}

function isLanguage(value: unknown): value is CodeLanguage {
  return CODE_LANGUAGES.includes(value as CodeLanguage);
}

/** Reads the values of one configuration and collects what is wrong with them. */
class ConfigReader {
  readonly issues: string[] = [];

  /** Text under `key`, or undefined when it is absent; anything else is a problem. */
  text(record: ConfigRecord, key: string, name = key): string | undefined {
    const value = record[key];
    if (value === undefined) return undefined;
    if (typeof value === "string") return value;
    this.issues.push(`"${name}" must be text`);
    return undefined;
  }

  language(record: ConfigRecord): CodeLanguage | undefined {
    const value = record.language;
    if (value === undefined || isLanguage(value)) return value;
    this.issues.push(`"language" must be one of ${CODE_LANGUAGES.join(", ")}`);
    return undefined;
  }

  stepDuration(debug: ConfigRecord): number {
    const value = debug.stepDurationMs;
    if (value === undefined) return DEFAULT_CODE_PLAYBACK.stepDurationMs;
    if (typeof value === "number" && value >= MIN_STEP_DURATION_MS && value <= MAX_STEP_DURATION_MS) return value;
    this.issues.push(`"debug.stepDurationMs" must be a number from ${MIN_STEP_DURATION_MS} to ${MAX_STEP_DURATION_MS}`);
    return DEFAULT_CODE_PLAYBACK.stepDurationMs;
  }

  breakpoints(debug: ConfigRecord): number[] {
    const value = debug.breakpoints;
    if (value === undefined) return [];
    const lines = Array.isArray(value) ? value.filter(isLine) : [];
    if (!Array.isArray(value) || lines.length !== value.length) this.issues.push('"debug.breakpoints" must list line numbers, counted from 1');
    return [...new Set(lines)].sort((a, b) => a - b);
  }

  private variables(step: ConfigRecord, name: string): CodeVariable[] {
    const value = step.variables;
    if (value === undefined) return [];
    if (!isRecord(value)) {
      this.issues.push(`"${name}.variables" must be an object of names and values`);
      return [];
    }
    // Text keeps its quotes, so "5" and 5 read differently, as they do in a debugger.
    return Object.entries(value).slice(0, MAX_VARIABLES).map(([variable, content]) => ({ name: variable, value: JSON.stringify(content) ?? "undefined" }));
  }

  private stack(step: ConfigRecord, name: string): string[] {
    const value = step.stack;
    if (value === undefined) return [];
    if (Array.isArray(value) && value.every((frame) => typeof frame === "string")) return value.slice(0, MAX_STACK);
    this.issues.push(`"${name}.stack" must be a list of names`);
    return [];
  }

  private step(value: unknown, name: string): CodeDebugStep | undefined {
    if (!isRecord(value)) {
      this.issues.push(`"${name}" must be an object`);
      return undefined;
    }
    if (!isLine(value.line)) {
      this.issues.push(`"${name}.line" must be a line number, counted from 1`);
      return undefined;
    }
    const step: CodeDebugStep = {
      line: value.line,
      variables: this.variables(value, name),
      stack: this.stack(value, name),
      output: this.text(value, "output", `${name}.output`) ?? "",
    };
    const note = this.text(value, "note", `${name}.note`);
    if (note) step.note = note;
    return step;
  }

  steps(debug: ConfigRecord): CodeDebugStep[] {
    const value = debug.steps;
    if (value === undefined) return [];
    if (!Array.isArray(value)) {
      this.issues.push('"debug.steps" must be a list');
      return [];
    }
    if (value.length > MAX_STEPS) this.issues.push(`"debug.steps" keeps its first ${MAX_STEPS} steps`);
    return value.slice(0, MAX_STEPS).flatMap((step, index) => this.step(step, `debug.steps[${index}]`) ?? []);
  }

  debug(record: ConfigRecord): ConfigRecord {
    const value = record.debug;
    if (value === undefined || isRecord(value)) return value ?? {};
    this.issues.push('"debug" must be an object');
    return {};
  }
}

const EMPTY: Omit<ParsedCodeConfig, "issues"> = { input: "", steps: [], breakpoints: [], playback: DEFAULT_CODE_PLAYBACK };

/** Reads a code configuration. Every problem is reported and what is valid is kept. */
export function parseCodeConfig(raw: unknown): ParsedCodeConfig {
  if (!isRecord(raw)) return { ...EMPTY, issues: ["the configuration must be an object"] };
  const reader = new ConfigReader();
  const language = reader.language(raw);
  const input = reader.text(raw, "input") ?? "";
  const debug = reader.debug(raw);
  // Read in the order the keys are documented, so the problems come out in that order.
  const stepDurationMs = reader.stepDuration(debug);
  const breakpoints = reader.breakpoints(debug);
  const steps = reader.steps(debug);
  const config: ParsedCodeConfig = { input, steps, breakpoints, playback: { ...DEFAULT_CODE_PLAYBACK, stepDurationMs }, issues: reader.issues };
  const optional = {
    language,
    file: reader.text(raw, "file")?.trim() || undefined,
    source: reader.text(raw, "source") || undefined,
    title: reader.text(raw, "title")?.trim() || undefined,
    description: reader.text(raw, "description")?.trim() || undefined,
    output: reader.text(raw, "output"),
  };
  for (const [key, value] of Object.entries(optional)) if (value !== undefined) Object.assign(config, { [key]: value });
  return config;
}
