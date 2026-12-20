import path from "node:path";
import { DEFAULT_CONTEXT_PROMPT, DOCUMENTATION_LANGUAGES, type GitPageDocsConfig, type LanguageCode } from "../config/model";
import { findProviderId, listProviderChoices } from "../config/providers";
import { type CliContext, runLogger } from "../context";
import type { Choice } from "../ui/prompter";
import { providerChange } from "./provider";

const NO_PROVIDER = "none";
const NOW = "now";
const LATER = "later";

const LANGUAGE_LABELS: Readonly<Record<LanguageCode, string>> = { pt: "Portuguese (pt)", en: "English (en)", es: "Spanish (es)" };

export function providerChoices(): Choice<string>[] {
  return [{ value: NO_PROVIDER, label: "None for now" }, ...listProviderChoices().map(({ id, label }) => ({ value: id, label }))];
}

export function languageChoices(): Choice<LanguageCode>[] {
  return DOCUMENTATION_LANGUAGES.map((code) => ({ value: code, label: LANGUAGE_LABELS[code] }));
}

/** The defaults every project starts from, asked one by one. The key of a provider is never one of them. */
async function askDefaults(context: CliContext, config: GitPageDocsConfig): Promise<GitPageDocsConfig> {
  const { prompter } = context;
  const saved = config.global.provider === undefined ? undefined : findProviderId(config.global.provider);
  const provider = await prompter.select({
    message: "AI provider that writes the documentation:",
    choices: providerChoices(),
    initialValue: saved ?? NO_PROVIDER,
  });
  const languages = await prompter.multiselect({
    message: "Languages to document (the first is the main one):",
    choices: languageChoices(),
    initialValues: (config.global.languages ?? [...DOCUMENTATION_LANGUAGES]) as LanguageCode[],
  });
  const contextPrompt = await prompter.text({
    message: "What the AI should know about the documentation you want:",
    defaultValue: config.global.contextPrompt ?? DEFAULT_CONTEXT_PROMPT,
  });
  return { ...config, global: { ...config.global, ...providerChange(findProviderId(provider), saved), languages, contextPrompt } };
}

/**
 * The questions of the first run: where the configuration file is kept, and
 * the defaults of every project, now or later. Everything it asks can be
 * changed afterwards with `gitpagedocs config`.
 */
export async function runSetup(context: CliContext): Promise<GitPageDocsConfig> {
  const { prompter, store, out } = context;
  const current = await store.filePath();
  prompter.note('Every answer can be changed later with "gitpagedocs config".\nThe key of an AI provider is never saved: it is asked each time it is needed.', "First run");
  const folder = await prompter.text({ message: "Folder where .gitpagedocsconfig is saved:", defaultValue: path.dirname(current) });
  const filePath = await store.moveTo(folder.trim() || path.dirname(current), context.cwd);
  let config = await store.load();
  const when = await prompter.select({
    message: "Set the defaults of the AI documentation:",
    choices: [
      { value: NOW, label: "Now" },
      { value: LATER, label: "Later", hint: "gitpagedocs config" },
    ],
    initialValue: NOW,
  });
  if (when === NOW) config = await askDefaults(context, config);
  await store.save(config);
  runLogger(context, config).info("configuration saved", { file: filePath });
  out.line(`  Configuration saved to ${filePath}`);
  return config;
}

/** Runs the questions of the first run when there is no configuration yet. For a command that may ask the person. */
export async function ensureSetup(context: CliContext): Promise<void> {
  if (await context.store.exists()) return;
  await runSetup(context);
}
