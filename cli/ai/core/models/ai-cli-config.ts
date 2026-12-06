import type { SessionSecret } from "@gitpagedocs/tools";
import type { AiProviderId } from "../../config";

export const AI_CLI_CONFIG_FILENAME = ".gitpagedocsconfig";

/** Key vault written by earlier versions; it is deleted whenever it is found. */
export const LEGACY_KEY_VAULT_FILENAME = ".gitpagedocsvault";

/** Persisted settings of the AI commands. It never carries an API key. */
export interface AiCliConfig {
  version: 1;
  ai: {
    provider: AiProviderId;
    model: string;
    baseUrl?: string;
    paths: string[];
    languages: Array<"pt" | "en" | "es">;
    outputDir: string;
    filePrefix: string;
    contextPrompt: string;
  };
}

export interface AiCliRunPlan {
  config: AiCliConfig;
  /** Key for this run only, sealed in memory. */
  apiKey?: SessionSecret;
  saveConfig: boolean;
  runConfigScaffold: boolean;
}

export interface AiCliRunSummary {
  scannedDirectories: string[];
  skippedDirectories: string[];
  scannedFilesCount: number;
  outputs: string[];
  /** Slugs of the gitpagedocs pages wired into the version config (if any). */
  pages?: string[];
}
