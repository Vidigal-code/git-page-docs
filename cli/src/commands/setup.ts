import type { CliContext } from "../context";
import { UsageError } from "../errors";
import { runSetup } from "../flows/setup";
import { printBanner } from "../ui/output";

export interface SetupOptions {
  /** Ask only when there is no configuration yet: how the install asks, without asking twice. */
  firstRun?: boolean;
}

/**
 * `gitpagedocs setup`: the questions of the first run, asked again: where the
 * configuration is kept and the defaults of every project.
 */
export async function runSetupCommand(context: CliContext, options: SetupOptions = {}): Promise<void> {
  if (options.firstRun && (await context.store.exists())) return;
  if (!context.terminal) {
    throw new UsageError('"gitpagedocs setup" asks its questions, so it needs a terminal. Where nobody can answer, use "gitpagedocs config set <key> <value>".');
  }
  printBanner(context.out);
  await runSetup(context);
}
