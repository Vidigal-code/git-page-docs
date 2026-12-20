import type { ExecFileSyncOptions } from "node:child_process";
import type { LanguageBundleMap, LanguageSettings } from "@gitpagedocs/tools/i18n";

export { layoutsArtifactPaths } from "./contracts/layouts-paths.mjs";

/** A part of a generated configuration: plain JSON, read by key. */
export type JsonRecord = Record<string, unknown>;

/** `site.languages`: each language with whether it is shown and the file of its UI strings. */
export type LanguageEntries = Record<string, Required<LanguageSettings>>;

/** A text in each language the generator ships: `en`, `pt` and `es`. */
export type Localized = Record<string, string>;

export interface SiteOptions {
  /** Layouts are generated in the project instead of read from the official ones. */
  useLocalLayoutConfig?: boolean;
  githubOwner?: string;
  githubRepo?: string;
  /** Layouts folder, relative to the project. */
  layoutsDir?: string;
  root?: string;
  languageToggles?: LanguageEntries;
}

/** One documentation version as the site configuration lists it. */
export interface VersionEntry {
  id: string;
  projectLink: string;
  /** Always written with the standard folder: `gitpagedocs/docs/versions/<id>/config.json`. */
  path: string;
  previewProject: string;
  updateDate: string;
  branch: string;
  release: string;
  commit: string;
  sourceViewer: boolean;
  sourceViewerPath: string;
}

export interface RootConfig {
  site: JsonRecord;
  versionControl: { updateDateFormat?: Localized; versions: VersionEntry[] };
}

export interface LayoutDefinition {
  id: string;
  name: string;
  author: string;
  /** Template file inside the layouts folder. */
  file: string;
  mode: string;
  [key: string]: unknown;
}

export interface LayoutsConfig {
  layouts: readonly LayoutDefinition[];
  fallbackLayoutIds: string[];
}

/** The configuration of a site as it is stored: one that is made of several files may leave its versions to another. */
export interface StoredConfig {
  site: JsonRecord;
  versionControl?: JsonRecord;
}

/** Everything a site is written from. */
export interface SiteArtifacts {
  rootConfig: StoredConfig;
  languageBundles: LanguageBundleMap;
  layoutsConfig: LayoutsConfig;
  /** The configuration of each version, by version id. */
  versionConfigs: Record<string, JsonRecord>;
  /** Pages of the bundled documentation, by language and page key. */
  docs: JsonRecord;
  [key: string]: unknown;
}

export interface SiteOutput {
  /** The project folder. */
  root: string;
  /** The folder of the installed package: bundled media is copied from it. */
  pkgRoot: string;
  /** Documentation folder, relative to the project. */
  outputDir: string;
  layoutsDir: string;
  artifacts: SiteArtifacts;
  useLocalLayoutConfig: boolean;
  layouts: readonly LayoutDefinition[];
  createThemeTemplate: (layout: LayoutDefinition) => JsonRecord;
}

export interface MdRouteOptions {
  [key: string]: unknown;
}

/** Order of the content kinds on a page and in the menu. */
export type Hierarchy = Record<string, number>;

/** Folders of a project the workflow copies into the site build. */
export interface WorkflowStructure {
  docsDir?: string;
  layoutsDir?: string;
}

export declare const DEFAULT_RENDERING_URL: string;
/** The address GitHub Pages serves the site of a repository at; the one of the official site without a repository. */
export declare function resolveRenderingUrl(githubOwner?: string, githubRepo?: string): string;
export declare const PACKAGE_VERSION: string;
/** The versions of the bundled documentation, newest first. */
export declare const DOC_VERSIONS: readonly string[];
export declare const SUPPORTED_LANGUAGES: readonly string[];
export declare const LAYOUTS: readonly LayoutDefinition[];
export declare const FALLBACK_LAYOUTS: readonly LayoutDefinition[];
export declare const DEFAULT_HIERARCHY: Hierarchy;

/** The site of the bundled documentation: every version, page and example. */
export declare function buildConfigArtifacts(options?: SiteOptions): SiteArtifacts & { rootConfig: RootConfig };
export declare function buildRootConfig(options?: SiteOptions): RootConfig;
export declare function buildLanguageArtifacts(langsDir?: string): { languageToggles: LanguageEntries; languageBundles: LanguageBundleMap };
export declare function buildMdRoute(
  versionId: string,
  routeId: number,
  pathByLanguage: Localized,
  titles: Localized,
  descriptions: Localized,
  options?: MdRouteOptions,
): JsonRecord;
export declare function createThemeTemplate(layout: LayoutDefinition): JsonRecord;
export declare function versionDocPath(versionId: string, language: string, kind: "md", fileName: string): string;
/** Where a path of the configuration, written with the standard folder, is in the documentation folder in use. */
export declare function normalizeToOutputPath(outputDir: string, configPath: string): string;
export declare function writeConfigOnlyOutput(output: SiteOutput): Promise<void>;
export declare function ensureGitHubPagesWorkflow(
  getCurrentGitBranch: () => string,
  writeText: (relativePath: string, content: string) => Promise<void>,
  docsPath?: string,
  structure?: WorkflowStructure,
): Promise<void>;
/** Runs a program found on PATH with an argument list; throws when it fails. */
export declare function runExecutable(name: string, args?: readonly string[], options?: ExecFileSyncOptions): Buffer | string;
/** Runs a program and returns what it printed, trimmed. */
export declare function runExecutableCapture(name: string, args?: readonly string[], options?: ExecFileSyncOptions): string;
