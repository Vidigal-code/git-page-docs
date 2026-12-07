import { ValidationError } from "@gitpagedocs/tools";
import { AI_MODEL_DEFAULTS, type AiProviderId } from "../ai/config";
import type { AiCliConfig } from "../ai/core/models/ai-cli-config";
import { defaultAiOutputDir, isProjectRelativeDir, type ProjectSettings } from "./project-settings";

type AiSettings = AiCliConfig["ai"];
type AiLanguage = AiSettings["languages"][number];

export const AI_PROVIDER_IDS = Object.keys(AI_MODEL_DEFAULTS) as AiProviderId[];
export const AI_LANGUAGES: readonly AiLanguage[] = ["pt", "en", "es"];
const DEFAULT_AI_LANGUAGES: readonly AiLanguage[] = ["en", "pt", "es"];
const DEFAULT_FILE_PREFIX = "ai-generated";
const LIST_SEPARATOR = ",";
const HTTP_URL = /^https?:\/\/\S+$/;

export const SETTING_KEYS = [
  "structure.docsDir", "structure.layoutsDir",
  "ai.provider", "ai.model", "ai.baseUrl", "ai.paths", "ai.languages", "ai.outputDir", "ai.filePrefix", "ai.contextPrompt",
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

/** One line per key for help texts and prompts. */
export const SETTING_DESCRIPTIONS: Readonly<Record<SettingKey, string>> = {
  "structure.docsDir": "Folder with config.json, langs/ and the documentation pages",
  "structure.layoutsDir": "Folder with the layouts configuration and templates",
  "ai.provider": `AI provider (${AI_PROVIDER_IDS.join(", ")})`,
  "ai.model": "Model name, exactly as the provider names it",
  "ai.baseUrl": "Address of the provider API, for a local or self-hosted one (empty for the default)",
  "ai.paths": "Folders the AI reads, separated by commas",
  "ai.languages": `Languages of the generated pages (${AI_LANGUAGES.join(", ")}), separated by commas`,
  "ai.outputDir": "Folder that receives the generated pages",
  "ai.filePrefix": "Prefix of the generated files",
  "ai.contextPrompt": "Extra instructions sent to the AI",
};

export function isSettingKey(value: string): value is SettingKey {
  return (SETTING_KEYS as readonly string[]).includes(value);
}

function parseList(value: string): string[] {
  return value.split(LIST_SEPARATOR).map((item) => item.trim()).filter(Boolean);
}

function requireText(key: SettingKey, value: string): string {
  const text = value.trim();
  if (!text) throw new ValidationError(`${key} cannot be empty.`);
  return text;
}

function requireProjectDir(key: SettingKey, value: string): string {
  const dir = value.trim();
  if (!isProjectRelativeDir(dir)) {
    throw new ValidationError(`${key} must be a folder inside the project, such as "docs" or "site/docs" (got "${value}").`);
  }
  return dir;
}

function requireProvider(value: string): AiProviderId {
  const provider = value.trim();
  if (!(AI_PROVIDER_IDS as string[]).includes(provider)) {
    throw new ValidationError(`ai.provider must be one of: ${AI_PROVIDER_IDS.join(", ")} (got "${value}").`);
  }
  return provider as AiProviderId;
}

function requireLanguages(value: string): AiLanguage[] {
  const languages = parseList(value);
  const unknown = languages.filter((language) => !(AI_LANGUAGES as readonly string[]).includes(language));
  if (languages.length === 0 || unknown.length > 0) {
    throw new ValidationError(`ai.languages takes one or more of: ${AI_LANGUAGES.join(", ")} (got "${value}").`);
  }
  return languages as AiLanguage[];
}

function createAiSettings(provider: AiProviderId, docsDir: string): AiSettings {
  return {
    provider,
    model: AI_MODEL_DEFAULTS[provider],
    paths: [],
    languages: [...DEFAULT_AI_LANGUAGES],
    outputDir: defaultAiOutputDir(docsDir),
    filePrefix: DEFAULT_FILE_PREFIX,
    contextPrompt: "",
  };
}

function withBaseUrl(ai: AiSettings, value: string): AiSettings {
  const baseUrl = value.trim();
  if (!baseUrl) {
    const { baseUrl: _removed, ...rest } = ai;
    return rest;
  }
  if (!HTTP_URL.test(baseUrl)) throw new ValidationError(`ai.baseUrl must start with http:// or https:// (got "${value}").`);
  return { ...ai, baseUrl };
}

function setAiValue(ai: AiSettings, key: SettingKey, value: string): AiSettings {
  switch (key) {
    case "ai.model": return { ...ai, model: requireText(key, value) };
    case "ai.baseUrl": return withBaseUrl(ai, value);
    case "ai.paths": return { ...ai, paths: parseList(value) };
    case "ai.languages": return { ...ai, languages: requireLanguages(value) };
    case "ai.outputDir": return { ...ai, outputDir: requireText(key, value) };
    case "ai.filePrefix": return { ...ai, filePrefix: requireText(key, value) };
    case "ai.contextPrompt": return { ...ai, contextPrompt: value.trim() };
    default: throw new ValidationError(`Unknown setting "${key}".`);
  }
}

/** Changing the provider keeps the other AI values and takes the default model of the new provider. */
function setProvider(settings: ProjectSettings, value: string): ProjectSettings {
  const provider = requireProvider(value);
  const ai = settings.ai
    ? { ...settings.ai, provider, model: AI_MODEL_DEFAULTS[provider] }
    : createAiSettings(provider, settings.structure.docsDir);
  return { ...settings, ai };
}

/** The AI output follows the docs folder while it is still the default one. */
function setDocsDir(settings: ProjectSettings, value: string): ProjectSettings {
  const docsDir = requireProjectDir("structure.docsDir", value);
  const followsDocs = settings.ai?.outputDir === defaultAiOutputDir(settings.structure.docsDir);
  const ai = settings.ai && followsDocs ? { ...settings.ai, outputDir: defaultAiOutputDir(docsDir) } : settings.ai;
  return { ...settings, structure: { ...settings.structure, docsDir }, ...(ai ? { ai } : {}) };
}

/** The value of a key as the text a person types for it; empty when it is not set. */
export function getSetting(settings: ProjectSettings, key: SettingKey): string {
  const [section, field] = key.split(".") as ["structure" | "ai", string];
  const value = (settings[section] as Record<string, unknown> | undefined)?.[field];
  if (Array.isArray(value)) return value.join(LIST_SEPARATOR);
  return typeof value === "string" ? value : "";
}

/** A copy of the settings with one key changed; throws a ValidationError that says what the key accepts. */
export function setSetting(settings: ProjectSettings, key: SettingKey, value: string): ProjectSettings {
  if (!isSettingKey(key)) throw new ValidationError(`Unknown setting "${String(key)}". Known settings: ${SETTING_KEYS.join(", ")}.`);
  if (key === "structure.docsDir") return setDocsDir(settings, value);
  if (key === "structure.layoutsDir") {
    return { ...settings, structure: { ...settings.structure, layoutsDir: requireProjectDir(key, value) } };
  }
  if (key === "ai.provider") return setProvider(settings, value);
  if (!settings.ai) throw new ValidationError(`Set ai.provider first: ${key} belongs to an AI provider.`);
  return { ...settings, ai: setAiValue(settings.ai, key, value) };
}
