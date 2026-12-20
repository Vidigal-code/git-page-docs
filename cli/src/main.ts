import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDefaultFactory } from "@gitpagedocs/tools/ai";
import { cliHomeDir } from "./config/location";
import { ConfigStore } from "./config/store";
import type { CliContext } from "./context";
import { RunLog, SecretRegistry } from "./logging/file-logger";
import { readPackageInfo } from "./package-info";
import { programsIn } from "./publish/programs";
import { runCli } from "./run";
import { writeTemplateSite } from "./site/template-site";
import { ConsoleOutput } from "./ui/output";
import { TerminalPrompter } from "./ui/prompter";
import { Progress, isTerminal } from "./ui/terminal";
import { processInput } from "./ui/terminal-input";

const PACKAGE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The CLI on this machine: the terminal, the files, git and the network as they are. */
async function machineContext(): Promise<CliContext> {
  const env = process.env;
  const cwd = process.cwd();
  const { version } = await readPackageInfo(PACKAGE_DIR);
  const homeDir = cliHomeDir({ env });
  const out = new ConsoleOutput();
  const secrets = new SecretRegistry();
  const now = (): Date => new Date();
  return {
    cwd,
    env,
    packageDir: PACKAGE_DIR,
    version,
    homeDir,
    out,
    prompter: new TerminalPrompter(),
    terminal: isTerminal(env),
    input: processInput,
    store: new ConfigStore({ env }),
    secrets,
    log: new RunLog({ homeDir, secrets, now, onFailure: (reason) => out.warn(reason) }),
    programs: programsIn(cwd),
    fetch: globalThis.fetch,
    now,
    progress: new Progress(),
    providers: createDefaultFactory(),
    generator: { writeTemplate: writeTemplateSite },
    mcp: {
      // Loaded when asked for: only this command needs the server.
      start: async (projectDir) => {
        const { startMcpServer } = await import("@gitpagedocs/mcp");
        await startMcpServer(projectDir);
      },
    },
  };
}

/** Runs the command line and gives the exit code of the process. */
export async function main(argv: readonly string[]): Promise<number> {
  return runCli(await machineContext(), argv);
}
