import type { AiConnection } from "../ai/client";
import { connect } from "../ai/connect";
import { findProviderId, listProviderChoices, providerNeedsKey } from "../config/providers";
import type { CliContext } from "../context";
import { documentProject } from "../flows/documentation";
import { type ProjectOptions, type ProjectRun, rememberForProject, siteFolders, siteTarget } from "../flows/project";
import { type ModelOptions, modelFor, providerChange, providerOption } from "../flows/provider";
import { type PublishOptions, choosePublication, findRepository, publishProject } from "../flows/publication";
import { startProject } from "../flows/start";
import { writeStartingSite } from "../flows/starting-site";
import { readExistingSite } from "../site/existing-site";
import { type SiteFolders, projectFolder } from "../site/folders";
import { type LayoutSource, layoutSourceOf } from "../site/kept-settings";

/** What the command line says to the command that writes a site. */
export interface GenerateOptions extends ProjectOptions, PublishOptions, ModelOptions {}

const NO_AI = "none";
const OFFICIAL_LAYOUTS = "official";
const LOCAL_LAYOUTS = "local";
const CURRENT_LAYOUTS = "current";
/** The answer that goes on with the layouts a site has. */
const ANSWER_FOR: Readonly<Record<LayoutSource, string>> = { official: OFFICIAL_LAYOUTS, project: LOCAL_LAYOUTS, elsewhere: CURRENT_LAYOUTS };

/** What the layouts question starts from: the run, the command line and the folders of the site. */
interface LayoutsRequest {
  run: ProjectRun;
  options: GenerateOptions;
  folders: SiteFolders;
}

/** What was chosen about the layouts. */
interface LayoutsChoice {
  /** Generated in the project, or the official ones; left out when a site goes on with the ones it has. */
  local?: boolean;
  folders: SiteFolders;
}

/**
 * Where the layouts come from: the official ones, read from the web, or a
 * folder generated in the project. The question starts from what the site has;
 * where nobody can answer, a site that is already there keeps it.
 */
async function chooseLayouts(context: CliContext, { run, options, folders }: LayoutsRequest): Promise<LayoutsChoice> {
  if (options.layoutconfig || !run.canAsk) return { local: options.layoutconfig, folders };
  const current = layoutSourceOf(await readExistingSite(context.cwd, folders.docsFolder), folders.layoutsFolder);
  const source = await context.prompter.select({
    message: "Layout source",
    choices: [
      ...(current === "elsewhere" ? [{ value: CURRENT_LAYOUTS, label: "The layouts the site has now", hint: "read from the address in its configuration" }] : []),
      { value: OFFICIAL_LAYOUTS, label: "Official layouts (remote)", hint: "nothing is written to your repository" },
      { value: LOCAL_LAYOUTS, label: "Local layouts", hint: `generated into ${folders.layoutsFolder}/` },
    ],
    initialValue: options.layoutsDir ? LOCAL_LAYOUTS : ANSWER_FOR[current],
  });
  if (source === CURRENT_LAYOUTS) return { folders };
  if (source !== LOCAL_LAYOUTS || options.layoutsDir) return { local: source === LOCAL_LAYOUTS, folders };
  const written = await context.prompter.text({ message: "Layouts folder (inside the project):", defaultValue: folders.layoutsFolder });
  return { local: true, folders: { ...folders, layoutsFolder: projectFolder(written, context.cwd, "Layouts folder") } };
}

/**
 * The model that writes the documentation, when the person wants one: the
 * provider is chosen, then its key is asked. No provider, or no key, means
 * the starting site.
 */
async function chooseAi(context: CliContext, run: ProjectRun, options: GenerateOptions): Promise<AiConnection | undefined> {
  if (!run.canAsk) return undefined;
  const configured = providerOption(options.provider) ?? run.settings.providerId;
  const chosen = await context.prompter.select({
    message: "GitHub IA (optional):",
    choices: [{ value: NO_AI, label: "No AI", hint: "the starting site; documentation you already have stays" }, ...listProviderChoices().map(({ id, label }) => ({ value: id as string, label }))],
    initialValue: configured ?? NO_AI,
  });
  const providerId = findProviderId(chosen);
  if (!providerId) return undefined;
  const connection = await connect(context, modelFor(providerId, run, options), { canAsk: true, message: "GitHub IA API-KEY (optional):", optional: true });
  // Without the key the provider needs, no model can write: the run goes on with the starting site.
  return connection.key === undefined && providerNeedsKey(providerId) ? undefined : connection;
}

/**
 * `gitpagedocs`: writes the site of the project and, when asked, publishes
 * it. At a terminal it asks for what the command line leaves out: where the
 * layouts come from, the repository, whether a model writes the
 * documentation, and where the site is published.
 */
export async function runGenerate(context: CliContext, options: GenerateOptions): Promise<void> {
  let run = await startProject(context, options);
  const layouts = await chooseLayouts(context, { run, options, folders: await siteFolders(context, run, options) });
  // A publication cannot do without the repository; a site that is only written can.
  const repository = await findRepository(context, options, { canAsk: run.canAsk, owner: "GitHub owner (optional):", repo: "GitHub repo (optional):", required: Boolean(options.push) });
  const connection = await chooseAi(context, run, options);
  const plan = await choosePublication(context, { run, options, repository });
  const answered = {
    ...(connection ? providerChange(connection.providerId, run.settings.providerId) : {}),
    ...(plan ? { publishPath: plan.sitePath || undefined } : {}),
  };
  // What was answered is what the next run offers first.
  if (run.canAsk && Object.keys(answered).length > 0) run = await rememberForProject(context, run, answered);
  const target = siteTarget(context, { folders: layouts.folders, localLayouts: layouts.local, repository, publishPath: plan?.sitePath ?? run.settings.publishPath });
  context.out.line();
  if (connection) await documentProject(context, run, { target, connection });
  else await writeStartingSite(context, run, target);
  if (plan) await publishProject(context, run, { ...plan, docsFolder: layouts.folders.docsFolder, layoutsFolder: layouts.folders.layoutsFolder });
  context.out.line();
}
