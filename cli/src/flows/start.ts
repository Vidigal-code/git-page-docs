import type { CliContext } from "../context";
import { printBanner } from "../ui/output";
import { type ProjectOptions, type ProjectRun, openProject } from "./project";
import { ensureSetup } from "./setup";

/**
 * Opens the project for a command that talks to the person: shows who the
 * CLI is and, on the first run, asks where its configuration is kept.
 */
export async function startProject(context: CliContext, options: ProjectOptions): Promise<ProjectRun> {
  const run = await openProject(context, options);
  if (!run.canAsk) return run;
  printBanner(context.out);
  if (await context.store.exists()) return run;
  await ensureSetup(context);
  return openProject(context, options);
}
