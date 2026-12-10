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

/** GitHub repository that receives the generated documentation. */
export interface PublishTarget {
  owner: string;
  repo: string;
  /** Folder of the site the documentation is served from; absent or empty for its root. */
  path?: string;
}

/** What the guided flow already asked before handing over to the AI questions, which do not ask it again. */
export interface AiGuidedAnswers {
  /** Instructions for the documentation; empty keeps the ones saved or the default ones. */
  prompt: string;
  /** Where to publish; absent keeps the files local. */
  publish?: PublishTarget;
}

export interface AiCliRunPlan {
  config: AiCliConfig;
  /** Key for this run only, sealed in memory. */
  apiKey?: SessionSecret;
  saveConfig: boolean;
  runConfigScaffold: boolean;
  /** Where to publish once generation finishes; absent keeps the files local. */
  publish?: PublishTarget;
}

export interface AiCliRunSummary {
  scannedDirectories: string[];
  skippedDirectories: string[];
  scannedFilesCount: number;
  outputs: string[];
  /** Slugs of the gitpagedocs pages wired into the version config (if any). */
  pages?: string[];
  /** True when the sources exceeded the context and only the most relevant passages were sent. */
  contextLimited?: boolean;
}
