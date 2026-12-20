import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { type CliBehavior, type DocumentationSettings, type GitPageDocsConfig, type ProjectEntry, defaultConfig } from "./model";
import {
  BEHAVIOR_SETTINGS,
  DOCUMENTATION_SETTINGS,
  type Section,
  type SettingSpec,
  checkProjectName,
  checkSetting,
  isSection,
  leafPaths,
  meantValue,
  valueAt,
  withValueAt,
} from "./settings";

/** What is said of a file that cannot be used: "config clear" works on it, a command that needs the settings stops at it. */
export const FIX_ADVICE = 'Fix the file, or run "gitpagedocs config clear" to start again.';

const SECTIONS = ["global", "projects", "config"] as const;
const PROJECT_NAME = "project";

/** Collects what is wrong with a file, each problem under the key it is about. */
class Problems {
  readonly found: string[] = [];

  add(key: string, problem: string): void {
    this.found.push(`${key}: ${problem}`);
  }
}

/** A part of the file whose settings are read: where it is and the settings it may hold. */
interface SettingsPlace {
  where: string;
  specs: readonly SettingSpec[];
}

/** The settings of a place that `written` holds, each one checked; a key no setting has is a problem. */
function readSettings(written: Section, { where, specs }: SettingsPlace, problems: Problems): Section {
  let settings: Section = {};
  for (const path of leafPaths(written)) {
    const spec = specs.find((candidate) => candidate.path === path);
    const key = `${where}.${path}`;
    if (!spec) {
      problems.add(key, "this setting does not exist");
      continue;
    }
    const value = meantValue(spec, valueAt(written, path));
    const problem = checkSetting(spec, value);
    if (problem) problems.add(key, problem);
    else settings = withValueAt(settings, path, value);
  }
  return settings;
}

function readGlobal(written: unknown, problems: Problems): DocumentationSettings {
  if (written === undefined) return defaultConfig().global;
  if (!isSection(written)) {
    problems.add("global", "expected an object");
    return {};
  }
  return readSettings(written, { where: "global", specs: DOCUMENTATION_SETTINGS }, problems);
}

function readProject(written: unknown, index: number, problems: Problems): ProjectEntry | undefined {
  const where = `projects[${index}]`;
  if (!isSection(written)) {
    problems.add(where, "expected an object");
    return undefined;
  }
  const { [PROJECT_NAME]: name = "", ...settings } = written;
  const problem = typeof name === "string" ? checkProjectName(name) : "expected text";
  if (typeof name !== "string" || problem) {
    problems.add(`${where}.${PROJECT_NAME}`, problem ?? "expected text");
    return undefined;
  }
  return { project: name.trim(), ...readSettings(settings, { where, specs: DOCUMENTATION_SETTINGS }, problems) };
}

function readProjects(written: unknown, problems: Problems): ProjectEntry[] {
  if (written === undefined) return [];
  if (!Array.isArray(written)) {
    problems.add("projects", "expected a list");
    return [];
  }
  const projects: ProjectEntry[] = [];
  for (const [index, entry] of written.entries()) {
    const project = readProject(entry, index, problems);
    if (!project) continue;
    if (projects.some((known) => known.project === project.project)) {
      problems.add(`projects[${index}].${PROJECT_NAME}`, `"${project.project}" is listed twice`);
    } else {
      projects.push(project);
    }
  }
  return projects;
}

/** The behavior a file sets over the default one: a setting it leaves out keeps its default. */
function readBehavior(written: unknown, problems: Problems): CliBehavior {
  const defaults = defaultConfig().config;
  if (written === undefined) return defaults;
  if (!isSection(written)) {
    problems.add("config", "expected an object");
    return defaults;
  }
  let behavior: Section = { ...defaults };
  const set = readSettings(written, { where: "config", specs: BEHAVIOR_SETTINGS }, problems);
  for (const path of leafPaths(set)) behavior = withValueAt(behavior, path, valueAt(set, path));
  return behavior as unknown as CliBehavior;
}

/**
 * The configuration a file holds. Every problem of the file is reported at
 * once, each under its key, so the file is fixed in one pass.
 */
export function parseConfig(written: unknown, filePath: string): GitPageDocsConfig {
  if (!isSection(written)) {
    throw new ConfigurationError(`${filePath} does not hold a configuration: expected an object with "global", "projects" and "config".`);
  }
  const problems = new Problems();
  for (const key of Object.keys(written)) {
    if (!(SECTIONS as readonly string[]).includes(key)) problems.add(key, `this section does not exist: the file has ${SECTIONS.join(", ")}`);
  }
  const config: GitPageDocsConfig = {
    global: readGlobal(written.global, problems),
    projects: readProjects(written.projects, problems),
    config: readBehavior(written.config, problems),
  };
  if (problems.found.length > 0) {
    const list = problems.found.map((problem) => `  - ${problem}`).join("\n");
    throw new ConfigurationError(`${filePath} cannot be used:\n${list}\n${FIX_ADVICE}`);
  }
  return config;
}
