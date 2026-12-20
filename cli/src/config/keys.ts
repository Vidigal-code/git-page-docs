import { UsageError } from "../errors";
import type { DocumentationSettings, GitPageDocsConfig } from "./model";
import { findProject, withProject } from "./resolve";
import {
  BEHAVIOR_SETTINGS,
  DOCUMENTATION_SETTINGS,
  type Section,
  type SettingSpec,
  checkSetting,
  readSettingText,
  valueAt,
  withValueAt,
} from "./settings";

/** `project` names the entry of one project: the one of the current folder unless another is named. */
export type KeyScope = "global" | "project" | "config";

export interface ConfigKey {
  /** The key as it is typed: `global.provider`, `project.paths`, `config.ai.timeout`. */
  key: string;
  scope: KeyScope;
  spec: SettingSpec;
}

function keysOf(scope: KeyScope, specs: readonly SettingSpec[]): ConfigKey[] {
  return specs.map((spec) => ({ key: `${scope}.${spec.path}`, scope, spec }));
}

/** Every key `gitpagedocs config get` and `set` take. */
export function listConfigKeys(): ConfigKey[] {
  return [...keysOf("global", DOCUMENTATION_SETTINGS), ...keysOf("project", DOCUMENTATION_SETTINGS), ...keysOf("config", BEHAVIOR_SETTINGS)];
}

/** One line for each key: the key and what it holds. */
export function describeConfigKeys(): string[] {
  const keys = listConfigKeys();
  const width = Math.max(...keys.map(({ key }) => key.length));
  return keys.map(({ key, spec }) => `${key.padEnd(width)}  ${spec.description}`);
}

export function findConfigKey(key: string): ConfigKey {
  const found = listConfigKeys().find((known) => known.key === key);
  if (!found) throw new UsageError(`Unknown setting "${key}". Run "gitpagedocs config keys" to list them.`);
  return found;
}

function sectionOf(config: GitPageDocsConfig, scope: KeyScope, project: string): Section {
  if (scope === "global") return config.global as Section;
  if (scope === "config") return config.config as unknown as Section;
  return (findProject(config, project) ?? {}) as Section;
}

/** The value a key holds in the file; `undefined` when the file does not set it. */
export function readConfigKey(config: GitPageDocsConfig, key: string, project: string): unknown {
  const { scope, spec } = findConfigKey(key);
  return valueAt(sectionOf(config, scope, project), spec.path);
}

/** A setting of `global` or of a project is removed by an empty value; the ones of `config` always hold one. */
function valueToStore({ key, scope, spec }: ConfigKey, text: string): unknown {
  if (text.trim() === "" && scope !== "config") return undefined;
  const value = readSettingText(spec, text);
  const problem = checkSetting(spec, value);
  if (problem) throw new UsageError(`${key}: ${problem} (got "${text}").`);
  return value;
}

/** A copy of the configuration with a key set from what was typed for it. */
export function writeConfigKey(config: GitPageDocsConfig, entry: { key: string; text: string }, project: string): GitPageDocsConfig {
  const configKey = findConfigKey(entry.key);
  const value = valueToStore(configKey, entry.text);
  if (configKey.scope === "project") return withProject(config, project, { [configKey.spec.path]: value });
  const changed = withValueAt(sectionOf(config, configKey.scope, project), configKey.spec.path, value);
  if (configKey.scope === "global") return { ...config, global: changed as DocumentationSettings };
  return { ...config, config: changed as unknown as GitPageDocsConfig["config"] };
}
