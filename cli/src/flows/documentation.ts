import type { AiConnection } from "../ai/client";
import { createClient, describeConnection } from "../ai/connect";
import { type GeneratedDocumentation, type Interruption, generateDocumentation } from "../ai/documentation/generate";
import { collectSources } from "../ai/sources/collect";
import { type CliContext, runLogger } from "../context";
import { CancelledError, UsageError } from "../errors";
import { readExistingSite } from "../site/existing-site";
import { documentationLoss, keptVersions, writeProjectSite } from "../site/project-site";
import type { SiteTarget } from "../site/template-site";
import { type ProjectRun, localProject } from "./project";
import { projectVersion } from "./project-version";
import { agreeOnSite, reportSite, writeSite } from "./site-writing";

const DATE_LENGTH = "yyyy-mm-dd".length;

/** What a documentation is written from and by. */
interface DocumentationWork {
  target: SiteTarget;
  connection: AiConnection;
}

/** The pages a model wrote, with what the person should know about them. */
interface ProjectPages extends GeneratedDocumentation {
  notices: string[];
}

/** Reads the sources of the project and has the model write the pages. Nothing of the project is changed. */
async function writePages(context: CliContext, { settings, config }: ProjectRun, { target, connection }: DocumentationWork): Promise<ProjectPages> {
  const { projectDir, folders } = target;
  const notices: string[] = [];
  try {
    context.progress.start("Reading the sources");
    const sources = await collectSources(settings.paths, { ...localProject(projectDir, folders), fetch: context.fetch, env: context.env });
    notices.push(...sources.notices);
    const generated = await generateDocumentation(
      { project: settings.project, contextPrompt: settings.contextPrompt, languages: settings.languages, files: sources.files, options: config.config.documentation, limits: config.config.ai },
      createClient(context, config, connection),
      { progress: (label) => context.progress.start(label), notice: (text) => notices.push(text) },
    );
    return { ...generated, notices };
  } finally {
    context.progress.stop();
  }
}

/**
 * Asks whether a documentation the provider did not let end is written all
 * the same. Where nobody can be asked it is not: it would take the place of a
 * complete one.
 */
async function agreeOnIncomplete({ out, prompter }: CliContext, { canAsk }: ProjectRun, { reason, missing }: Interruption): Promise<void> {
  const stopped = `The provider stopped answering before the documentation was complete: ${reason}`;
  const lacking = missing.map((line) => `  - ${line}`).join("\n");
  if (!canAsk) throw new UsageError(`${stopped}\nNothing was written. This is missing:\n${lacking}`);
  out.warn(`  ${stopped}\n  This is missing:\n${lacking}`);
  if (!(await prompter.confirm({ message: "Write the documentation without it?", initialValue: false }))) throw new CancelledError();
}

/** How much was written, and what an interrupted documentation lacks: "2 pages in en, pt (not written: Usage)". */
function describePages({ pages, interruption }: GeneratedDocumentation, languages: readonly string[]): string {
  const amount = `${pages.length} ${pages.length === 1 ? "page" : "pages"} in ${languages.join(", ")}`;
  return interruption ? `${amount} (${interruption.missing.join("; ")})` : amount;
}

/**
 * Writes the documentation of the project with a model and saves it as a
 * site: agrees on what an existing documentation loses, has the pages written
 * and puts them in place with the configuration around them.
 */
export async function documentProject(context: CliContext, run: ProjectRun, work: DocumentationWork): Promise<void> {
  const { target, connection } = work;
  const { settings, config } = run;
  const { docsFolder } = target.folders;
  const version = await projectVersion(target.projectDir);
  const existing = await readExistingSite(target.projectDir, docsFolder);
  const kept = config.config.versionControl ? keptVersions(existing, version) : [];
  const plan = { target, existing, loss: documentationLoss(existing, version, kept) };
  const replacement = await agreeOnSite(context, run, plan);

  context.out.line(`  Documenting ${settings.project} with ${describeConnection(connection)}.`);
  const { notices, ...generated } = await writePages(context, run, work);
  const { pages, interruption } = generated;
  if (interruption) await agreeOnIncomplete(context, run, interruption);

  const { languages } = settings;
  const updateDate = context.now().toISOString().slice(0, DATE_LENGTH);
  const written = await writeSite(context, plan, replacement, () => writeProjectSite(target, { name: settings.project, languages, version, updateDate, pages }, { existing, kept }));
  const { providerId: provider, model } = connection;
  runLogger(context, config).info("documentation written", { project: settings.project, provider, model, version, pages: pages.length, languages, folder: docsFolder, complete: !interruption });
  for (const notice of notices) context.out.warn(`  Note: ${notice}`);
  reportSite(context, written, `Documentation ${version} written to ${docsFolder}/: ${describePages(generated, languages)}.`);
}
