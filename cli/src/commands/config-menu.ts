import path from "node:path";
import { type ConfigKey, type KeyScope, findConfigKey, listConfigKeys, readConfigKey, writeConfigKey } from "../config/keys";
import { DOCUMENTATION_LANGUAGES } from "../config/model";
import { findProviderId, listProviderChoices, providerDisplayName } from "../config/providers";
import { checkSetting, readSettingText } from "../config/settings";
import { type CliContext, runLogger } from "../context";
import { openProject } from "../flows/project";
import { ensureSetup } from "../flows/setup";
import { printBanner } from "../ui/output";
import type { Choice, Prompter } from "../ui/prompter";
import { type ConfigOptions, NOT_SET, SETTING_CHANGED, configPath, formatValue, showConfig } from "./config";

/** What is typed for a setting of `global` or of a project to remove it. */
const REMOVE = "-";
const PROVIDER_SETTING = "provider";
const LANGUAGES_SETTING = "languages";
const BACK = "back";
const SECTION_LOCATION = "location";
const SECTION_SHOW = "show";
const SECTION_DONE = "done";

function providerChoices(): Choice<string>[] {
  return [{ value: "", label: NOT_SET }, ...listProviderChoices().map(({ id, label }) => ({ value: label, label, hint: id }))];
}

/** A typed value that removes the setting, where a setting can be removed. */
function removes(answer: string, { scope }: ConfigKey): boolean {
  const typed = answer.trim();
  return scope !== "config" && (typed === REMOVE || typed === "");
}

/** Asks the value of a setting in the way its kind is best answered, and gives it as it would be typed on the command line. */
async function askSetting(prompter: Prompter, configKey: ConfigKey, current: unknown): Promise<string> {
  const { key, scope, spec } = configKey;
  const message = `${key}: ${spec.description}`;
  if (spec.kind === "switch") return String(await prompter.confirm({ message, initialValue: current === true }));
  if (spec.kind === "choice") {
    return prompter.select({ message, choices: (spec.choices ?? []).map((value) => ({ value, label: value })), initialValue: typeof current === "string" ? current : undefined });
  }
  if (spec.path === PROVIDER_SETTING) {
    const stored = typeof current === "string" ? findProviderId(current) : undefined;
    return prompter.select({ message, choices: providerChoices(), initialValue: stored ? providerDisplayName(stored) : "" });
  }
  if (spec.path === LANGUAGES_SETTING) {
    const chosen = await prompter.multiselect<string>({
      message,
      choices: DOCUMENTATION_LANGUAGES.map((code) => ({ value: code, label: code })),
      initialValues: Array.isArray(current) ? (current as string[]) : [...DOCUMENTATION_LANGUAGES],
    });
    return chosen.join(",");
  }
  const answer = await prompter.text({
    message: scope === "config" ? message : `${message} ("${REMOVE}" removes it)`,
    defaultValue: current === undefined ? undefined : formatValue(current),
    validate: (value) => (removes(value, configKey) ? undefined : checkSetting(spec, readSettingText(spec, value))),
  });
  return removes(answer, configKey) ? "" : answer;
}

/** Lets the person change the settings of one section, one at a time, until they go back. */
async function editSection(context: CliContext, scope: KeyScope, project: string): Promise<void> {
  const keys = listConfigKeys().filter((known) => known.scope === scope);
  for (;;) {
    const config = await context.store.load();
    const chosen = await context.prompter.select({
      message: scope === "project" ? `Settings of ${project}:` : `Settings of ${scope}:`,
      choices: [...keys.map(({ key }) => ({ value: key, label: key, hint: formatValue(readConfigKey(config, key, project)) })), { value: BACK, label: "Back" }],
    });
    if (chosen === BACK) return;
    const text = await askSetting(context.prompter, findConfigKey(chosen), readConfigKey(config, chosen, project));
    const changed = writeConfigKey(config, { key: chosen, text }, project);
    await context.store.save(changed);
    runLogger(context, changed).info(SETTING_CHANGED, { key: chosen });
    context.out.line(`  ${chosen} = ${formatValue(readConfigKey(changed, chosen, project))}`);
  }
}

async function moveConfiguration(context: CliContext): Promise<void> {
  const current = await context.store.filePath();
  const folder = await context.prompter.text({ message: "Folder where .gitpagedocsconfig is saved:", defaultValue: path.dirname(current) });
  await configPath(context, folder.trim() || path.dirname(current));
}

function sectionChoices(project: string, filePath: string): Choice<string>[] {
  return [
    { value: "global", label: "Defaults of every project", hint: "global" },
    { value: "project", label: `This project (${project})`, hint: "projects" },
    { value: "config", label: "How the CLI behaves", hint: "config" },
    { value: SECTION_LOCATION, label: "Where the configuration is saved", hint: filePath },
    { value: SECTION_SHOW, label: "Show the configuration" },
    { value: SECTION_DONE, label: "Done" },
  ];
}

/**
 * `gitpagedocs config`: at a terminal, a menu that changes every setting and
 * where the file is kept; anywhere else, the configuration as `config show`
 * prints it.
 */
export async function runConfig(context: CliContext, options: ConfigOptions): Promise<void> {
  const run = await openProject(context, options);
  if (!run.canAsk) {
    await showConfig(context, options);
    return;
  }
  printBanner(context.out);
  await ensureSetup(context);
  const { project } = run.settings;
  for (;;) {
    const section = await context.prompter.select({ message: "What do you want to configure?", choices: sectionChoices(project, await context.store.filePath()) });
    if (section === SECTION_DONE) return;
    if (section === SECTION_LOCATION) await moveConfiguration(context);
    else if (section === SECTION_SHOW) await showConfig(context, options);
    else await editSection(context, section as KeyScope, project);
  }
}
