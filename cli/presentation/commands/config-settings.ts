import { ValidationError, getLanguageBundlePath, type LanguageEntries } from "@gitpagedocs/tools";
import { PROJECT_SETTINGS_FILENAME, type ProjectSettings } from "../../settings/project-settings";
import { ProjectSettingsStore, type SettingsScope } from "../../settings/project-settings-store";
import { SETTING_DESCRIPTIONS, SETTING_KEYS, getSetting, isSettingKey, setSetting } from "../../settings/setting-keys";
import { SiteConfigRepository, type SiteConfigFile } from "../../settings/site-config-file";
import { addLanguage, removeLanguage, setLanguageEnabled, setLanguagePath, type SiteLanguage } from "../../settings/site-languages";
import type { CommandContext } from "./run-command";

const USER_SCOPE_FLAG = "--user";
const PROJECT_SCOPE_FLAG = "--project";
const NOT_SET = "(not set)";

export type ConfigOutput = (text: string) => void;

export interface ConfigCommandServices {
  store: ProjectSettingsStore;
  /** The site configuration of the docs folder the settings name. */
  siteConfig: (settings: ProjectSettings) => SiteConfigRepository;
  print: ConfigOutput;
}

export function createConfigServices(ctx: CommandContext, print: ConfigOutput): ConfigCommandServices {
  return {
    store: new ProjectSettingsStore({ projectDir: ctx.cwd }),
    siteConfig: (settings) => new SiteConfigRepository(ctx.cwd, settings.structure.docsDir),
    print,
  };
}

function requestedScope(args: readonly string[]): SettingsScope | undefined {
  if (args.includes(USER_SCOPE_FLAG)) return "user";
  return args.includes(PROJECT_SCOPE_FLAG) ? "project" : undefined;
}

function positional(args: readonly string[]): string[] {
  return args.filter((arg) => !arg.startsWith("--"));
}

export function formatSettings(settings: ProjectSettings): string {
  return SETTING_KEYS.map((key) => `    ${key.padEnd(22)}: ${getSetting(settings, key) || NOT_SET}`).join("\n");
}

export function formatLanguages(languages: readonly SiteLanguage[]): string {
  if (languages.length === 0) return "    (no language registered)";
  const width = Math.max(...languages.map((language) => language.code.length));
  return languages.map(({ code, enabled, path: file }) => `    ${code.padEnd(width)}  ${enabled ? "on " : "off"}  ${file}`).join("\n");
}

/** `config path`: where the settings file is, or where it will be created. */
export async function showSettingsPath({ store, print }: ConfigCommandServices): Promise<void> {
  const location = await store.locate();
  print(location
    ? `\n  Settings file (${location.scope}): ${location.path}\n`
    : `\n  No settings file yet. It will be created at: ${store.pathFor("project")}\n`);
}

/** `config show`: the settings in use and where they come from. */
export async function showSettings({ store, print }: ConfigCommandServices): Promise<void> {
  const location = await store.locate();
  const source = location ? `${location.path} (${location.scope})` : `defaults (no ${PROJECT_SETTINGS_FILENAME} yet)`;
  if (!(await store.isReadable())) print(`\n  ${location?.path} cannot be read as settings: the defaults are used until it is fixed.`);
  print(`\n  Settings: ${source}\n${formatSettings(await store.read())}\n`);
}

/** `config get <key>` */
export async function getSettingValue({ store, print }: ConfigCommandServices, key: string | undefined): Promise<void> {
  if (!key || !isSettingKey(key)) throw new ValidationError(`Unknown setting "${key ?? ""}". Known settings: ${SETTING_KEYS.join(", ")}.`);
  print(getSetting(await store.read(), key));
}

/** `config set <key> <value> [--user|--project]` */
export async function setSettingValue(services: ConfigCommandServices, args: readonly string[]): Promise<void> {
  const [key, ...valueParts] = positional(args);
  if (!key || !isSettingKey(key)) throw new ValidationError(`Unknown setting "${key ?? ""}". Known settings: ${SETTING_KEYS.join(", ")}.`);
  if (valueParts.length === 0) throw new ValidationError(`Give a value: gitpagedocs config set ${key} <value>  (${SETTING_DESCRIPTIONS[key]}).`);
  const updated = setSetting(await services.store.read(), key, valueParts.join(" "));
  const location = await services.store.write(updated, requestedScope(args));
  services.print(`\n  ${key} = ${getSetting(updated, key) || NOT_SET}\n  Saved to ${location.path}\n`);
}

async function requireSiteConfig(services: ConfigCommandServices): Promise<{ repository: SiteConfigRepository; file: SiteConfigFile }> {
  const settings = await services.store.read();
  const repository = services.siteConfig(settings);
  const file = await repository.read();
  if (!file) {
    throw new ValidationError(`${settings.structure.docsDir}/config.json was not found. Run \`gitpagedocs\` to generate it, then manage its languages.`);
  }
  return { repository, file };
}

/** `config languages` */
export async function listLanguages(services: ConfigCommandServices): Promise<void> {
  const { file } = await requireSiteConfig(services);
  services.print(`\n  Languages of ${file.relativePath} (default: ${String(file.site.defaultLanguage ?? NOT_SET)})\n${formatLanguages(file.languages)}\n`);
}

type LanguageAction = "on" | "off" | "path" | "add" | "remove";
const LANGUAGE_ACTIONS: readonly LanguageAction[] = ["on", "off", "path", "add", "remove"];
const LANGUAGE_USAGE = `gitpagedocs config language <name> ${LANGUAGE_ACTIONS.join("|")} [file]`;



function applyLanguageAction(file: SiteConfigFile, code: string, action: LanguageAction, value: string | undefined): LanguageEntries {
  switch (action) {
    case "on": return setLanguageEnabled(file.languages, code, true);
    case "off": return setLanguageEnabled(file.languages, code, false);
    case "add": return addLanguage(file.languages, code, value ?? getLanguageBundlePath(code));
    case "remove": return removeLanguage(file.languages, code, typeof file.site.defaultLanguage === "string" ? file.site.defaultLanguage : undefined);
    case "path": {
      if (!value) throw new ValidationError(`Give the file: gitpagedocs config language ${code} path <file>.`);
      return setLanguagePath(file.languages, code, value);
    }
  }
}

/** Changes one language of the site configuration and, for a new one, creates its file from the default language. */
export async function changeLanguage(services: ConfigCommandServices, code: string, action: LanguageAction, value?: string): Promise<void> {
  const { repository, file } = await requireSiteConfig(services);
  const entries = applyLanguageAction(file, code, action, value);
  await repository.writeLanguages(file, entries);
  const updated = await repository.read();
  const language = updated?.languages.find((item) => item.code === code);
  if (action === "add" && language) {
    const source = file.languages.find((item) => item.code === file.site.defaultLanguage) ?? file.languages[0];
    const created = await repository.createLanguageFile(language, source);
    services.print(created
      ? `\n  Created ${language.path} from ${source?.path ?? "an empty file"}: translate its texts.`
      : `\n  ${language.path} was not created: write it with the same keys as the other language files.`);
  }
  services.print(`\n  Languages of ${file.relativePath}\n${formatLanguages(updated?.languages ?? [])}\n`);
}

/** `config language <name> <action> [file]` */
export async function runLanguageCommand(services: ConfigCommandServices, args: readonly string[]): Promise<void> {
  const [code, action, value] = positional(args);
  if (!code || !LANGUAGE_ACTIONS.includes(action as LanguageAction)) throw new ValidationError(`Usage: ${LANGUAGE_USAGE}`);
  await changeLanguage(services, code, action as LanguageAction, value);
}

/** `config keys`: every key with what it holds. */
export function showKeys({ print }: ConfigCommandServices): void {
  const lines = SETTING_KEYS.map((key) => `    ${key.padEnd(22)} ${SETTING_DESCRIPTIONS[key]}`);
  print(`\n  Settings keys\n${lines.join("\n")}\n`);
}
