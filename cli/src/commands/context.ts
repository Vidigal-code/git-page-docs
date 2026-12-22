import { type CliContext, runLogger } from "../context";
import { UsageError } from "../errors";
import { contextReportLines, publishedAddress } from "../flows/json-context";
import { type ProjectOptions, openProject, siteFolders } from "../flows/project";
import { type RepositoryOptions, knownRepository } from "../flows/publication";
import { writeSiteJsonContext } from "../site/json-context";

/**
 * `gitpagedocs context`: writes the JSON context of the site again, from its
 * files as they are: the whole documentation of each language in one file,
 * to be handed to a model. Writing the site does it too; this is for a
 * documentation that was changed by hand since.
 */
export async function runContext(context: CliContext, options: ProjectOptions & RepositoryOptions): Promise<void> {
  const run = await openProject(context, options);
  const folders = await siteFolders(context, run, options);
  const siteAddress = publishedAddress(knownRepository(context, options), run.settings.publishPath);
  const report = await writeSiteJsonContext(context.cwd, folders, siteAddress);
  if (report.skipped === "noSite") throw new UsageError(`${folders.docsFolder}/ holds no documentation yet: write the site first with "gitpagedocs".`);
  if (report.files.length > 0) runLogger(context, run.config).info("json context written", { project: run.settings.project, files: report.files });
  context.out.line(["", ...contextReportLines(report), ""].join("\n"));
}
