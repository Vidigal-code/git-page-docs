import type { AIProvider, AiProviderId, Logger } from "@gitpagedocs/tools/ports";
import type { CliBehavior, GitPageDocsConfig } from "./config/model";
import type { ConfigStore } from "./config/store";
import { type SecretRegistry, createCliLogger } from "./logging/file-logger";
import type { ProgramRunner } from "./publish/programs";
import type { ExistingSite } from "./site/existing-site";
import type { SiteTarget } from "./site/template-site";
import type { Output } from "./ui/output";
import type { Prompter } from "./ui/prompter";
import type { TerminalInput } from "./ui/terminal-input";

/** Shows that a step is running, and for how long. */
export interface ProgressDisplay {
  start(label: string): void;
  stop(): void;
}

/** Gives the adapter that talks to a provider. */
export interface ProviderFactory {
  create(id: AiProviderId): AIProvider;
}

/** Writes the bundled documentation into a project as its starting site: thousands of files, so a test replaces it. */
export interface SiteGenerator {
  /** `existing` is what the folder of the site held before. */
  writeTemplate(target: SiteTarget, existing: ExistingSite | undefined): Promise<void>;
}

/** Starts the MCP server of a project over the standard input and output, and serves until it is stopped. */
export interface McpServer {
  start(projectDir: string): Promise<void>;
}

/**
 * Everything a command touches outside its own code: the project, the person
 * at the terminal, the machine and the network. Commands receive it, so each
 * part can be replaced in a test.
 */
export interface CliContext {
  /** The folder the command runs in: the project. */
  cwd: string;
  env: NodeJS.ProcessEnv;
  /** The folder of the installed package. */
  packageDir: string;
  /** The version of the installed package. */
  version: string;
  /** The folder of the CLI in the home of the user. */
  homeDir: string;
  out: Output;
  prompter: Prompter;
  /** A person is at the terminal and can answer questions. */
  terminal: boolean;
  /** What is piped into the command, and the lines of a conversation. */
  input: TerminalInput;
  store: ConfigStore;
  /** The secrets of this run, erased when it ends. */
  secrets: SecretRegistry;
  /** git and the GitHub CLI, run in the project. */
  programs: ProgramRunner;
  fetch: typeof fetch;
  now: () => Date;
  progress: ProgressDisplay;
  providers: ProviderFactory;
  generator: SiteGenerator;
  mcp: McpServer;
}

/** What the command line says about questions: `--interactive`, `--no-interactive` and `--yes`. */
export interface AskingOptions {
  interactive?: boolean;
  yes?: boolean;
}

/**
 * Whether a run may ask the person: someone is at the terminal, and neither
 * the command line nor the configuration turned the questions off.
 * `--interactive` turns them on whatever the configuration says.
 */
export function mayAsk(context: CliContext, options: AskingOptions, behavior: Pick<CliBehavior, "interactive">): boolean {
  if (!context.terminal) return false;
  if (options.interactive === true) return true;
  if (options.interactive === false || options.yes === true) return false;
  return behavior.interactive;
}

/** The log of a run, written where the configuration says. */
export function runLogger(context: CliContext, config: GitPageDocsConfig): Logger {
  return createCliLogger({
    settings: config.config.logging,
    homeDir: context.homeDir,
    secrets: context.secrets,
    now: context.now,
    onFailure: (reason) => context.out.warn(reason),
  });
}
