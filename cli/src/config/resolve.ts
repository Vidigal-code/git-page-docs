import path from "node:path";
import { STANDARD_DOCS_DIR, STANDARD_LAYOUTS_DIR } from "@gitpagedocs/tools/config-format";
import type { AiProviderId } from "@gitpagedocs/tools/ports";
import { trimTrailingSlashes } from "../../contracts/path-segments.mjs";
import { SITE_CONFIG_FILE } from "../site/site-config";
import {
  DEFAULT_CONTEXT_PROMPT,
  DEFAULT_SOURCE_PATHS,
  DOCUMENTATION_LANGUAGES,
  type DocumentationSettings,
  type GitPageDocsConfig,
  type LanguageCode,
  type ProjectEntry,
} from "./model";
import { findProviderId } from "./providers";

/** What a run documents and where, once `global` and the entry of the project are joined. */
export interface ProjectSettings {
  project: string;
  providerId?: AiProviderId;
  model?: string;
  baseUrl?: string;
  languages: LanguageCode[];
  paths: string[];
  /** Folder of the site, relative to the project. */
  outputFolder: string;
  contextPrompt: string;
  layoutsFolder: string;
  publishPath: string;
}

/** A project is named after its folder. */
export function projectNameOf(projectDir: string): string {
  return path.basename(path.resolve(projectDir));
}

function withForwardSlashes(value: string): string {
  return trimTrailingSlashes(value.replaceAll("\\", "/"));
}

/** The folder a written `outputDir` means: the path of a `config.json` names the folder it is in. */
export function outputFolderOf(outputDir: string): string {
  const written = withForwardSlashes(outputDir.trim());
  if (written === SITE_CONFIG_FILE) return ".";
  return written.endsWith(`/${SITE_CONFIG_FILE}`) ? written.slice(0, -SITE_CONFIG_FILE.length - 1) : written;
}

/** How the folder of a site is written in the file: as the path of its `config.json`. */
export function outputDirOf(folder: string): string {
  return `${withForwardSlashes(folder)}/${SITE_CONFIG_FILE}`;
}

export function findProject(config: GitPageDocsConfig, project: string): ProjectEntry | undefined {
  return config.projects.find((entry) => entry.project === project);
}

/** Whether two sections mean the same provider. One that names none goes with any. */
function isSameProvider(first: DocumentationSettings, second: DocumentationSettings): boolean {
  if (!first.provider || !second.provider) return true;
  return findProviderId(first.provider) === findProviderId(second.provider);
}

/**
 * What the file sets for a project: its own entry over `global`. A model and
 * an endpoint belong to the provider they were saved with, so a project that
 * names another one takes neither from `global`: its key would be sent there.
 */
export function joinedSettings({ global, projects }: GitPageDocsConfig, project: string): DocumentationSettings {
  const entry: DocumentationSettings = projects.find((known) => known.project === project) ?? {};
  const { model, baseUrl, ...shared } = global;
  return { ...shared, ...(isSameProvider(global, entry) ? { model, baseUrl } : {}), ...entry };
}

/** The settings of a project: what the file sets for it, over the defaults. */
export function resolveProjectSettings(config: GitPageDocsConfig, project: string): ProjectSettings {
  const joined = joinedSettings(config, project);
  return {
    project,
    providerId: joined.provider ? findProviderId(joined.provider) : undefined,
    model: joined.model,
    baseUrl: joined.baseUrl,
    languages: (joined.languages ?? [...DOCUMENTATION_LANGUAGES]) as LanguageCode[],
    paths: joined.paths ?? [...DEFAULT_SOURCE_PATHS],
    outputFolder: outputFolderOf(joined.outputDir ?? STANDARD_DOCS_DIR),
    contextPrompt: joined.contextPrompt ?? DEFAULT_CONTEXT_PROMPT,
    layoutsFolder: joined.layoutsDir ?? STANDARD_LAYOUTS_DIR,
    publishPath: joined.publishPath ?? "",
  };
}

/** A copy of the configuration with the entry of a project changed, or added when it had none. A change to `undefined` removes the setting. */
export function withProject(config: GitPageDocsConfig, project: string, changes: DocumentationSettings): GitPageDocsConfig {
  const current = findProject(config, project);
  const joined = Object.entries({ ...current, ...changes }).filter(([, value]) => value !== undefined);
  const entry = { ...Object.fromEntries(joined), project } as ProjectEntry;
  const projects = current ? config.projects.map((known) => (known === current ? entry : known)) : [...config.projects, entry];
  return { ...config, projects };
}
