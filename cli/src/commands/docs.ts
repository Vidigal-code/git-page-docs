import { CLI_COMMANDS, DocUpdater, FileService, cliCommandsSection, devWorkflowSection, providersSection, securityNoteSection } from "@gitpagedocs/tools";
import { type CliContext, runLogger } from "../context";

/** What happened to the managed region of one file. */
function describe(result: { changed: boolean; replaced: boolean }): string {
  if (!result.changed) return "already up to date";
  return result.replaced ? "managed region updated" : "managed region added";
}

/**
 * `gitpagedocs docs`: writes the managed regions of README, CONTRIBUTING and
 * SECURITY again. Only what is between the markers changes; what the person
 * wrote around them stays, and a missing file is created.
 */
export async function runDocs(context: CliContext): Promise<void> {
  const config = await context.store.load();
  const commands = cliCommandsSection(CLI_COMMANDS);
  const results = await new DocUpdater(new FileService(context.cwd)).updateManagedFiles([
    { path: "README.md", generated: `${providersSection()}\n\n${commands}` },
    { path: "CONTRIBUTING.md", generated: `${devWorkflowSection()}\n\n${commands}` },
    { path: "SECURITY.md", generated: securityNoteSection() },
  ]);
  const files = results.filter((result) => result.changed).map((result) => result.path);
  if (files.length > 0) runLogger(context, config).info("managed regions written", { files });
  context.out.line(["", ...results.map((result) => `  ${result.path}: ${describe(result)}.`), ""].join("\n"));
}
