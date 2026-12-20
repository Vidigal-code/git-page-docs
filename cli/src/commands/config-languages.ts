import { getLanguageBundlePath } from "@gitpagedocs/tools/i18n";
import type { LanguageEntries } from "../../generator.mjs";
import { type CliContext, runLogger } from "../context";
import { UsageError } from "../errors";
import { type ProjectRun, openProject, siteFolders } from "../flows/project";
import { SiteConfig, type SiteConfigFile } from "../site/site-config";
import { type SiteLanguage, addLanguage, disableLanguage, enableLanguage, removeLanguage, setLanguagePath } from "../site/site-languages";
import { type ConfigOptions, formatValue } from "./config";

function languageLines(languages: readonly SiteLanguage[]): string[] {
  if (languages.length === 0) return ["    (no language registered)"];
  const width = Math.max(...languages.map((language) => language.code.length));
  return languages.map(({ code, enabled, path: file }) => `    ${code.padEnd(width)}  ${enabled ? "on " : "off"}  ${file}`);
}

interface OpenedSite {
  site: SiteConfig;
  file: SiteConfigFile;
  run: ProjectRun;
}

async function openSite(context: CliContext, options: ConfigOptions): Promise<OpenedSite> {
  const run = await openProject(context, options);
  const { docsFolder } = await siteFolders(context, run, options);
  const site = new SiteConfig(context.cwd, docsFolder);
  const file = await site.read();
  if (!file) throw new UsageError(`${docsFolder}/config.json was not found: run "gitpagedocs" to write the site, then manage its languages.`);
  return { site, file, run };
}

function printLanguages(context: CliContext, file: SiteConfigFile): void {
  context.out.line(["", `  Languages of ${file.relativePath} (default: ${formatValue(file.site.defaultLanguage)})`, ...languageLines(file.languages), ""].join("\n"));
}

/** `gitpagedocs config languages`: the languages the site registers. */
export async function listLanguages(context: CliContext, options: ConfigOptions): Promise<void> {
  printLanguages(context, (await openSite(context, options)).file);
}

export const LANGUAGE_ACTIONS = ["on", "off", "path", "add", "remove"] as const;
export type LanguageAction = (typeof LANGUAGE_ACTIONS)[number];
export const LANGUAGE_USAGE = `gitpagedocs config language [name] <${LANGUAGE_ACTIONS.join("|")}> [file]`;

export function isLanguageAction(written: string | undefined): written is LanguageAction {
  return (LANGUAGE_ACTIONS as readonly string[]).includes(written ?? "");
}

export interface LanguageChange {
  /** Asked for at a terminal when the command line leaves it out. */
  name?: string;
  action: LanguageAction;
  file?: string;
}

/** How the language of each action is asked for when the command line does not name it. */
const LANGUAGE_QUESTIONS: Readonly<Record<Exclude<LanguageAction, "add">, string>> = {
  on: "Language to turn on:",
  off: "Language to turn off:",
  path: "Language to point to another file:",
  remove: "Language to remove:",
};

type NamedLanguageChange = LanguageChange & { name: string };

function changedLanguages(file: SiteConfigFile, change: NamedLanguageChange): LanguageEntries {
  const { name, action } = change;
  const defaultLanguage = typeof file.site.defaultLanguage === "string" ? file.site.defaultLanguage : undefined;
  if (action === "on") return enableLanguage(file.languages, name);
  if (action === "off") return disableLanguage(file.languages, name);
  if (action === "add") return addLanguage(file.languages, name, change.file ?? getLanguageBundlePath(name));
  if (action === "remove") return removeLanguage(file.languages, name, defaultLanguage);
  if (!change.file) throw new UsageError(`Give the file: gitpagedocs config language ${name} path <file>.`);
  return setLanguagePath(file.languages, name, change.file);
}

async function languageName(context: CliContext, change: LanguageChange, opened: OpenedSite): Promise<string> {
  if (change.name) return change.name;
  if (!opened.run.canAsk) throw new UsageError(`Name the language: ${LANGUAGE_USAGE}`);
  if (change.action === "add") {
    const written = await context.prompter.text({
      message: "Name of the language to add (for example de, pt-BR, Deutsch):",
      validate: (value) => (value.trim() === "" ? "A name is needed." : undefined),
    });
    return written.trim();
  }
  return context.prompter.select({
    message: LANGUAGE_QUESTIONS[change.action],
    choices: opened.file.languages.map((language) => ({ value: language.code, label: language.code, hint: language.enabled ? "on" : "off" })),
  });
}

/** Creates the file of a language that was just added, from the one of the default language. */
async function createAddedLanguageFile(context: CliContext, opened: OpenedSite, added: SiteLanguage): Promise<void> {
  const { site, file } = opened;
  const source = file.languages.find((language) => language.code === file.site.defaultLanguage) ?? file.languages[0];
  const created = await site.createLanguageFile(added, source);
  if (!created) {
    context.out.line(`\n  ${added.path} was left as it is: it needs the same keys as the other language files.`);
    return;
  }
  const origin = source ? ` from ${source.path}` : "";
  context.out.line(`\n  Created ${added.path}${origin}: translate its texts.`);
}

/** `gitpagedocs config language [name] <action> [file]`: changes one language of the site. */
export async function changeLanguage(context: CliContext, change: LanguageChange, options: ConfigOptions): Promise<void> {
  const opened = await openSite(context, options);
  const { site, file, run } = opened;
  const name = await languageName(context, change, opened);
  await site.writeLanguages(file, changedLanguages(file, { ...change, name }));
  runLogger(context, run.config).info("site language changed", { project: run.settings.project, language: name, action: change.action });
  const updated = (await site.read()) ?? file;
  const added = change.action === "add" ? updated.languages.find((language) => language.code === name) : undefined;
  if (added) await createAddedLanguageFile(context, opened, added);
  printLanguages(context, updated);
}
