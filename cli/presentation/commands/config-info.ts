import path from "node:path";
import { defaultConfigLoader, getEnabledLanguages, isAppError, parseLanguageToggles } from "@gitpagedocs/tools";
import { promptingEnabled } from "../ui/tty";
import {
  createConfigServices,
  getSettingValue,
  listLanguages,
  runLanguageCommand,
  setSettingValue,
  showKeys,
  showSettings,
  showSettingsPath,
  type ConfigCommandServices,
} from "./config-settings";
import { runConfigWizard } from "./config-wizard";
import type { CommandContext } from "./run-command";

const UNKNOWN = "—";

interface LanguageSummary {
  enabled: string[];
  disabled: string[];
}

/** `site.languages` toggles from config.json, else the resolved `supportedLanguages` list. */
function summarizeLanguages(site: Record<string, unknown>): LanguageSummary {
  const toggles = parseLanguageToggles(site.languages);
  if (toggles) {
    const enabled = getEnabledLanguages(toggles);
    return { enabled, disabled: Object.keys(toggles).filter((language) => !enabled.includes(language)) };
  }
  if (Array.isArray(site.supportedLanguages)) {
    return { enabled: site.supportedLanguages as string[], disabled: [] };
  }
  return { enabled: [], disabled: [] };
}

function formatList(languages: string[]): string {
  return languages.length > 0 ? languages.join(", ") : UNKNOWN;
}

/** Scalars print as-is; anything else (missing, object) prints as unknown instead of "[object Object]". */
function formatScalar(value: unknown): string {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? String(value) : UNKNOWN;
}

/** Resolve and summarize the active site configuration. */
async function showSiteConfig(ctx: CommandContext): Promise<void> {
  try {
    const { config, sourcePath, extension } = await defaultConfigLoader.loadGitPageDocsConfig(ctx.cwd);
    const site = (config as { site?: Record<string, unknown> }).site ?? {};
    const languages = summarizeLanguages(site);
    // eslint-disable-next-line no-console
    console.log(
      `\n  Config: ${path.relative(ctx.cwd, sourcePath)} (${extension})\n` +
        `    site name        : ${formatScalar(site.name)}\n` +
        `    default language : ${formatScalar(site.defaultLanguage)}\n` +
        `    languages        : ${formatList(languages.enabled)}\n` +
        `    disabled         : ${formatList(languages.disabled)}\n`,
    );
  } catch (error) {
    const message = isAppError(error) ? error.message : String(error);
    // eslint-disable-next-line no-console
    console.log(`\n  No usable config found: ${message}\n  Run \`gitpagedocs init\` to generate one.\n`);
  }
}

type Subcommand = (services: ConfigCommandServices, args: string[], ctx: CommandContext) => Promise<void> | void;

async function showAll(services: ConfigCommandServices, _args: string[], ctx: CommandContext): Promise<void> {
  await showSiteConfig(ctx);
  await showSettings(services);
}

const SUBCOMMANDS: Readonly<Record<string, Subcommand>> = {
  show: showAll,
  path: (services) => showSettingsPath(services),
  keys: (services) => showKeys(services),
  get: (services, args) => getSettingValue(services, args[0]),
  set: (services, args) => setSettingValue(services, args),
  languages: (services) => listLanguages(services),
  language: (services, args) => runLanguageCommand(services, args),
};

/**
 * `gitpagedocs config`: in a terminal, every setting step by step; otherwise
 * (or with `show`) a summary. `get`, `set`, `path`, `keys`, `languages` and
 * `language` do one thing each, for scripts.
 */
export async function runConfig(ctx: CommandContext): Promise<void> {
  // eslint-disable-next-line no-console
  const services = createConfigServices(ctx, (text) => console.log(text));
  const [, name, ...rest] = ctx.args;
  const subcommand = name === undefined || name.startsWith("--") ? undefined : SUBCOMMANDS[name];
  try {
    if (subcommand) await subcommand(services, rest, ctx);
    else if (name !== undefined && !name.startsWith("--")) {
      services.print(`
  Unknown config command "${name}". Use: ${Object.keys(SUBCOMMANDS).join(", ")}, clear.
`);
      process.exitCode = 1;
    } else if (promptingEnabled(ctx.args)) await runConfigWizard(services);
    else await showAll(services, rest, ctx);
  } catch (error) {
    if (!isAppError(error)) throw error;
    services.print(`
  ${error.message}
`);
    process.exitCode = 1;
  }
}
