import { type CliContext, runLogger } from "../context";
import { readExistingSite, showsDocumentation } from "../site/existing-site";
import { type SiteTarget, templateLoss } from "../site/template-site";
import type { ProjectRun } from "./project";
import { agreeOnSite, reportSite, writeSite } from "./site-writing";

/**
 * Writes the starting site into the project: the configuration, the UI
 * strings, the icon and the bundled documentation. A documentation the site
 * can show stays in its place, and only the settings of the run reach it.
 */
export async function writeStartingSite(context: CliContext, run: ProjectRun, target: SiteTarget): Promise<void> {
  const { docsFolder } = target.folders;
  const existing = await readExistingSite(target.projectDir, docsFolder);
  const plan = { target, existing, loss: templateLoss(existing) };
  const replacement = await agreeOnSite(context, run, plan);
  const written = await writeSite(context, plan, replacement, () => context.generator.writeTemplate(target, existing));
  runLogger(context, run.config).info("site written", { project: run.settings.project, folder: docsFolder });
  const summary = showsDocumentation(existing)
    ? `${docsFolder}/ already holds documentation: its pages were left as they are.`
    : `Site written to ${docsFolder}/ (config.json, langs/, docs/, icon.svg).`;
  reportSite(context, written, summary);
}
