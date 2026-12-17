import { STANDARD_DOCS_DIR, STANDARD_LAYOUTS_DIR, isRepositoryFolder } from "@gitpagedocs/tools";
import type { AiCliConfig } from "../ai/core/models/ai-cli-config";
import { parseAiCliConfig } from "../ai/core/models/parse-ai-cli-config";

/** File that holds the settings of a project: folder structure and AI options. It never carries an API key. */
export const PROJECT_SETTINGS_FILENAME = ".gitpagedocsconfig";
export const PROJECT_SETTINGS_VERSION = 1;

/** Folders of a project, relative to its root. */
export interface ProjectStructure {
  /** Holds `config.json`, `langs/`, `docs/` and the icon. */
  docsDir: string;
  /** Holds the layouts configuration and its templates when the project ships its own. */
  layoutsDir: string;
}

export interface ProjectSettings {
  version: typeof PROJECT_SETTINGS_VERSION;
  structure: ProjectStructure;
  /** Absent until an AI provider is chosen. */
  ai?: AiCliConfig["ai"];
}

/** The structure the official site renders from any repository without a declaration. */
export const DEFAULT_PROJECT_STRUCTURE: Readonly<ProjectStructure> = Object.freeze({
  docsDir: STANDARD_DOCS_DIR,
  layoutsDir: STANDARD_LAYOUTS_DIR,
});

/** Folder of the generated pages inside the docs folder; the default AI output. */
const DOCS_SUBFOLDER = "docs";

export function defaultAiOutputDir(docsDir: string): string {
  return `${docsDir}/${DOCS_SUBFOLDER}`;
}

export function createDefaultProjectSettings(): ProjectSettings {
  return { version: PROJECT_SETTINGS_VERSION, structure: { ...DEFAULT_PROJECT_STRUCTURE } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseStructure(raw: unknown): ProjectStructure {
  const structure = isRecord(raw) ? raw : {};
  return {
    docsDir: isRepositoryFolder(structure.docsDir) ? structure.docsDir : DEFAULT_PROJECT_STRUCTURE.docsDir,
    layoutsDir: isRepositoryFolder(structure.layoutsDir) ? structure.layoutsDir : DEFAULT_PROJECT_STRUCTURE.layoutsDir,
  };
}

/**
 * Validates an untrusted settings payload and keeps only what is known. A
 * folder that would leave the project is replaced by the standard one, and an
 * AI section without a supported provider is left out. Returns null when the
 * payload is not a version-1 settings object.
 */
export function parseProjectSettings(raw: unknown): ProjectSettings | null {
  if (!isRecord(raw) || raw.version !== PROJECT_SETTINGS_VERSION) return null;
  const ai = parseAiCliConfig({ version: PROJECT_SETTINGS_VERSION, ai: raw.ai })?.ai;
  return { version: PROJECT_SETTINGS_VERSION, structure: parseStructure(raw.structure), ...(ai ? { ai } : {}) };
}
