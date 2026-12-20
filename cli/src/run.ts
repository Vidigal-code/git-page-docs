import { AppError, toErrorMessage } from "@gitpagedocs/tools/errors";
import { CommanderError } from "commander";
import type { GitPageDocsConfig } from "./config/model";
import { type CliContext, runLogger } from "./context";
import { CancelledError, UsageError, isSystemRefusal } from "./errors";
import { BIN_NAME, UPDATE_COMMAND, buildProgram } from "./program";
import { tellAboutNewVersion } from "./update/notice";

const EXIT_OK = 0;
const EXIT_FAILED = 1;
/** What a shell gives a program ended with Ctrl+C. */
const EXIT_CANCELLED = 130;

/**
 * Tells why a command ended early and gives its exit code. What the person
 * can put right is one line; a failure of the CLI itself keeps its stack, so
 * it can be reported. No message carries a secret of the run.
 */
function report(context: CliContext, error: unknown): number {
  // The help, the version and what the command line cannot mean were already written by the parser.
  if (error instanceof CommanderError) return error.exitCode;
  if (error instanceof CancelledError) {
    context.out.error(error.message);
    return EXIT_CANCELLED;
  }
  if (error instanceof UsageError || error instanceof AppError || isSystemRefusal(error)) {
    context.out.error(`Error: ${context.secrets.redact(error.message)}`);
    return EXIT_FAILED;
  }
  const stack = error instanceof Error ? error.stack : undefined;
  context.out.error(context.secrets.redact(stack ?? toErrorMessage(error)));
  return EXIT_FAILED;
}

/**
 * Notes in the log why a command ended early. Leaving a question and what the
 * parser refused are not failures of a command; a configuration that cannot
 * be read has no log to write to.
 */
async function noteFailure(context: CliContext, command: string, error: unknown): Promise<void> {
  if (error instanceof CommanderError || error instanceof CancelledError) return;
  let config: GitPageDocsConfig;
  try {
    config = await context.store.load();
  } catch {
    // The configuration says where the log is: without it the failure is told at the terminal only.
    return;
  }
  runLogger(context, config).error("command failed", { command, reason: context.secrets.redact(toErrorMessage(error)) });
}

/**
 * Runs one command line and gives the exit code of the process. Every command
 * ends here: its secrets are erased whatever happened.
 */
export async function runCli(context: CliContext, argv: readonly string[]): Promise<number> {
  const program = buildProgram(context);
  try {
    await program.parseAsync([...argv], { from: "user" });
    if (program.args[0] !== UPDATE_COMMAND) await tellAboutNewVersion(context);
    return EXIT_OK;
  } catch (error) {
    await noteFailure(context, program.args[0] ?? BIN_NAME, error);
    return report(context, error);
  } finally {
    context.secrets.destroyAll();
  }
}
