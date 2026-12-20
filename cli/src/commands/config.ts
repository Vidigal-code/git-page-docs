import { ConfigurationError } from "@gitpagedocs/tools/errors";
import { describeConfigKeys, readConfigKey, writeConfigKey } from "../config/keys";
import { providerDisplayName } from "../config/providers";
import { findProject } from "../config/resolve";
import { BEHAVIOR_SETTINGS, DOCUMENTATION_SETTINGS, type Section, type SettingSpec, valueAt } from "../config/settings";
import { type CliContext, mayAsk, runLogger } from "../context";
import { CancelledError } from "../errors";
import { type ProjectOptions, type ProjectRun, openProject } from "../flows/project";

export interface ConfigOptions extends ProjectOptions {
  json?: boolean;
}

export const NOT_SET = "(not set)";
/** What the log says when a setting was saved. */
export const SETTING_CHANGED = "setting changed";

export function formatValue(value: unknown): string {
  if (value === undefined || value === "") return NOT_SET;
  if (Array.isArray(value)) return value.join(", ");
  return typeof value === "string" ? value : JSON.stringify(value);
}

function settingLines(section: Section, specs: readonly SettingSpec[]): string[] {
  const width = Math.max(...specs.map((spec) => spec.path.length));
  return specs.map((spec) => `    ${spec.path.padEnd(width)}  ${formatValue(valueAt(section, spec.path))}`);
}

/** What a run in this folder uses, once `global`, the entry of the project and the defaults are joined. */
function inUseLines({ settings }: ProjectRun): string[] {
  const values: [string, unknown][] = [
    ["provider", settings.providerId && providerDisplayName(settings.providerId)],
    ["model", settings.model],
    ["languages", settings.languages],
    ["paths", settings.paths],
    ["site folder", settings.outputFolder],
    ["publish path", settings.publishPath],
  ];
  const width = Math.max(...values.map(([name]) => name.length));
  return values.map(([name, value]) => `    ${name.padEnd(width)}  ${formatValue(value)}`);
}

/** `gitpagedocs config show`: the configuration as the file holds it, and what a run in this folder uses. */
export async function showConfig(context: CliContext, options: ConfigOptions): Promise<void> {
  const run = await openProject(context, options);
  const filePath = await context.store.filePath();
  const exists = await context.store.exists();
  if (options.json) {
    context.out.line(JSON.stringify({ file: filePath, exists, config: run.config }, null, 2));
    return;
  }
  const { project } = run.settings;
  const entry = findProject(run.config, project);
  context.out.line(
    [
      "",
      `  Config: ${filePath}${exists ? "" : "  (not created yet: the defaults are shown)"}`,
      "",
      "  global",
      ...settingLines(run.config.global as Section, DOCUMENTATION_SETTINGS),
      "",
      `  project ${project}`,
      ...(entry ? settingLines(entry as unknown as Section, DOCUMENTATION_SETTINGS) : ["    (no settings of its own: the ones of global are used)"]),
      "",
      "  config",
      ...settingLines(run.config.config as unknown as Section, BEHAVIOR_SETTINGS),
      "",
      `  In use for ${project}`,
      ...inUseLines(run),
      "",
    ].join("\n"),
  );
}

/** `gitpagedocs config path [folder]`: where the configuration file is; with a folder, keeps it there from now on. */
export async function configPath(context: CliContext, location: string | undefined): Promise<void> {
  if (location === undefined) {
    context.out.line(await context.store.filePath());
    return;
  }
  const from = await context.store.filePath();
  const to = await context.store.moveTo(location, context.cwd);
  if (to !== from) runLogger(context, await context.store.load()).info("configuration moved", { to });
  context.out.line(to === from ? `\n  The configuration is already in ${to}\n` : `\n  The configuration is now in ${to}\n`);
}

/** `gitpagedocs config keys`: every key with what it holds. */
export function showKeys(context: CliContext): void {
  const lines = describeConfigKeys().map((line) => `    ${line}`);
  context.out.line(["", "  Settings (global.* for every project, project.* for this one, config.* for the CLI)", "", ...lines, ""].join("\n"));
}

/** `gitpagedocs config get <key>` */
export async function getKey(context: CliContext, key: string, options: ConfigOptions): Promise<void> {
  const run = await openProject(context, options);
  context.out.line(formatValue(readConfigKey(run.config, key, run.settings.project)));
}

/** `gitpagedocs config set <key> <value>`: an empty value removes a setting of `global` or of a project. */
export async function setKey(context: CliContext, entry: { key: string; text: string }, options: ConfigOptions): Promise<void> {
  const run = await openProject(context, options);
  const config = writeConfigKey(run.config, entry, run.settings.project);
  const filePath = await context.store.save(config);
  runLogger(context, config).info(SETTING_CHANGED, { key: entry.key });
  context.out.line(`\n  ${entry.key} = ${formatValue(readConfigKey(config, entry.key, run.settings.project))}\n  Saved to ${filePath}\n`);
}

/** The run as the configuration sets it; nothing when the file cannot be read, since clearing is how a broken one is started again. */
async function openBeforeClearing(context: CliContext, options: ConfigOptions): Promise<ProjectRun | undefined> {
  try {
    return await openProject(context, options);
  } catch (error) {
    if (error instanceof ConfigurationError) return undefined;
    throw error;
  }
}

/** `gitpagedocs config clear`: removes the configuration file. */
export async function clearConfig(context: CliContext, options: ConfigOptions): Promise<void> {
  const filePath = await context.store.filePath();
  if (!(await context.store.exists())) {
    context.out.line("\n  There is no configuration file: nothing to clear.\n");
    return;
  }
  const run = await openBeforeClearing(context, options);
  const canAsk = run?.canAsk ?? mayAsk(context, options, { interactive: true });
  if (canAsk && !(await context.prompter.confirm({ message: `Remove ${filePath}?`, initialValue: false }))) throw new CancelledError();
  await context.store.clear();
  if (run) runLogger(context, run.config).info("configuration removed", { file: filePath });
  context.out.line(`\n  Configuration removed: ${filePath}\n`);
}
