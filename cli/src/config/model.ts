/** The one file every setting of the CLI lives in. */
export const CONFIG_FILE_NAME = ".gitpagedocsconfig";

export const LOG_LEVELS = ["debug", "info", "warn", "error"] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

export const DOCUMENTATION_FORMATS = ["markdown"] as const;
export type DocumentationFormat = (typeof DOCUMENTATION_FORMATS)[number];

/** Languages the site ships, in the order a new configuration documents them: the first is the main one. */
export const DOCUMENTATION_LANGUAGES = ["pt", "en", "es"] as const;
export type LanguageCode = (typeof DOCUMENTATION_LANGUAGES)[number];

export const DEFAULT_CONTEXT_PROMPT = "Write clear technical documentation for this project.";
/** Documenting `.` documents the whole project. */
export const DEFAULT_SOURCE_PATHS: readonly string[] = ["."];

/**
 * What is documented and how. `global` holds the values every project starts
 * from; an entry of `projects` holds the ones of a single project.
 */
export interface DocumentationSettings {
  /** AI provider, by name ("Anthropic (Claude)", "OpenAI") or id ("anthropic"). */
  provider?: string;
  model?: string;
  /** Endpoint of a provider that is hosted somewhere else, such as Ollama or Azure. */
  baseUrl?: string;
  languages?: string[];
  /** Folders, files and addresses the documentation is written from. */
  paths?: string[];
  /** Folder of the site, or the path of its `config.json`. */
  outputDir?: string;
  contextPrompt?: string;
  layoutsDir?: string;
  /** Path the site is published under, as in `https://<owner>.github.io/<repo>/<publishPath>/`. */
  publishPath?: string;
}

export interface ProjectEntry extends DocumentationSettings {
  /** Name of the project: the name of its folder. */
  project: string;
}

export interface LoggingSettings {
  enabled: boolean;
  level: LogLevel;
  /** A full path, or a folder inside the folder of the CLI. */
  outputDir: string;
}

export interface DocumentationOptions {
  format: DocumentationFormat;
  includeExamples: boolean;
  includeDependencies: boolean;
  includeArchitecture: boolean;
  includeApiReference: boolean;
  /** The most pages a generated documentation has. */
  maxPages: number;
}

export interface AiRequestSettings {
  temperature: number;
  maxRetries: number;
  /** Milliseconds a provider may stay silent before the request is given up. */
  timeout: number;
  /** Characters of the sources sent to the model in one request. */
  contextChars: number;
  /** Requests sent to the provider at the same time. */
  concurrency: number;
}

/** How the CLI itself behaves, for every project. */
export interface CliBehavior {
  /** Ask in the terminal for what the command line leaves out. */
  interactive: boolean;
  /** Tell when a newer version of the CLI was published. */
  autoUpdate: boolean;
  /** Keep the earlier versions of a generated documentation next to the new one. */
  versionControl: boolean;
  /** Copy what a generation replaces before replacing it. */
  backup: boolean;
  /** Replace an existing documentation without asking. */
  overwrite: boolean;
  logging: LoggingSettings;
  documentation: DocumentationOptions;
  ai: AiRequestSettings;
}

export interface GitPageDocsConfig {
  global: DocumentationSettings;
  projects: ProjectEntry[];
  config: CliBehavior;
}

/** A new object each time: callers change what they are given. */
export function defaultConfig(): GitPageDocsConfig {
  return {
    global: {
      languages: [...DOCUMENTATION_LANGUAGES],
      contextPrompt: DEFAULT_CONTEXT_PROMPT,
    },
    projects: [],
    config: {
      interactive: true,
      autoUpdate: true,
      versionControl: true,
      backup: true,
      overwrite: false,
      logging: { enabled: true, level: "info", outputDir: "logs" },
      documentation: {
        format: "markdown",
        includeExamples: true,
        includeDependencies: true,
        includeArchitecture: true,
        includeApiReference: true,
        maxPages: 12,
      },
      ai: { temperature: 0.3, maxRetries: 3, timeout: 120_000, contextChars: 120_000, concurrency: 3 },
    },
  };
}
