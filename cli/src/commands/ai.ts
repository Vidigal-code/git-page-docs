import { getProviderSpec } from "@gitpagedocs/tools/ai";
import { connect } from "../ai/connect";
import type { LanguageCode } from "../config/model";
import { outputDirOf, resolveProjectSettings, withProject } from "../config/resolve";
import type { CliContext } from "../context";
import { UsageError } from "../errors";
import { documentProject } from "../flows/documentation";
import { type ProjectRun, rememberForProject, siteFolders, siteTarget } from "../flows/project";
import { chooseModel, modelFor, providerChange, providerChoices, providerOption } from "../flows/provider";
import { choosePublication, knownRepository, publishProject } from "../flows/publication";
import { languageChoices } from "../flows/setup";
import { startProject } from "../flows/start";
import { projectFolder } from "../site/folders";
import type { GenerateOptions } from "./generate";

/** What of the project a run documents instead of the paths of its settings. */
export type DocumentScope = { kind: "repo" } | { kind: "file" | "folder"; target?: string };

const WHOLE_PROJECT = ".";
const SCOPE_QUESTIONS = { file: "File to document:", folder: "Folder to document:" } as const;

function listOf(written: string): string[] {
  return written.split(",").map((item) => item.trim()).filter(Boolean);
}

/**
 * Asks what the project documents and how, offering what is already set, and
 * saves the answers as the settings of the project.
 */
async function askProjectSettings(context: CliContext, run: ProjectRun, options: GenerateOptions): Promise<ProjectRun> {
  const { prompter } = context;
  const { config, settings } = run;
  const providerId = await prompter.select({
    message: "AI provider:",
    choices: providerChoices(),
    initialValue: providerOption(options.provider) ?? settings.providerId,
  });
  const provider = providerChange(providerId, settings.providerId);
  const standardModel = getProviderSpec(providerId).defaultModel;
  const model = await prompter.text({ message: "Model:", defaultValue: modelFor(providerId, run, options).model ?? standardModel });
  // What the project uses when it sets no model of its own: only another one is saved, so a new default reaches it.
  const { model: inherited = standardModel } = resolveProjectSettings(withProject(config, settings.project, { ...provider, model: undefined }), settings.project);
  const languages = await prompter.multiselect<LanguageCode>({ message: "Languages (the first is the main one):", choices: languageChoices(), initialValues: settings.languages });
  const paths = await prompter.text({
    message: "What to document (folders, files or GitHub addresses, separated by commas):",
    defaultValue: settings.paths.join(", "),
    validate: (value) => (listOf(value).length === 0 ? "Name at least one folder, file or address." : undefined),
  });
  const outputFolder = await prompter.text({ message: "Folder of the site (inside the project):", defaultValue: settings.outputFolder });
  const contextPrompt = await prompter.text({ message: "What the AI should know about the documentation you want:", defaultValue: settings.contextPrompt });
  return rememberForProject(context, run, {
    ...provider,
    model: model.trim() === inherited ? undefined : model.trim(),
    languages,
    paths: listOf(paths),
    outputDir: outputDirOf(projectFolder(outputFolder, context.cwd, "Folder of the site")),
    contextPrompt: contextPrompt.trim(),
  });
}

/** The paths a scope means; the file or folder is asked for when the command line does not name it. */
async function pathsOf(context: CliContext, run: ProjectRun, scope: DocumentScope | undefined): Promise<string[]> {
  if (!scope) return run.settings.paths;
  if (scope.kind === "repo") return [WHOLE_PROJECT];
  if (scope.target) return [scope.target];
  if (!run.canAsk) throw new UsageError(`Name the ${scope.kind} to document: gitpagedocs document:${scope.kind} <path>.`);
  const written = await context.prompter.text({ message: SCOPE_QUESTIONS[scope.kind], validate: (value) => (value.trim() === "" ? "A path is needed." : undefined) });
  return [written.trim()];
}

interface DocumentRequest {
  options: GenerateOptions;
  scope?: DocumentScope;
  /** Publishing is offered at the terminal; otherwise only `--push` publishes. */
  offersPublishing: boolean;
}

/** Writes the documentation of the project with a model and, when asked, publishes it. */
async function document(context: CliContext, run: ProjectRun, request: DocumentRequest): Promise<void> {
  const { options, scope } = request;
  const choice = await chooseModel(context, run, options);
  const paths = await pathsOf(context, run, scope);
  const folders = await siteFolders(context, run, options);
  const repository = knownRepository(context, options);
  const plan = options.push || request.offersPublishing ? await choosePublication(context, { run, options, repository }) : undefined;
  const connection = await connect(context, choice, { canAsk: run.canAsk });
  const target = siteTarget(context, { folders, localLayouts: options.layoutconfig, repository, publishPath: plan?.sitePath ?? run.settings.publishPath });
  context.out.line();
  await documentProject(context, { ...run, settings: { ...run.settings, paths } }, { target, connection });
  if (plan) await publishProject(context, run, { ...plan, docsFolder: folders.docsFolder, layoutsFolder: folders.layoutsFolder });
  context.out.line();
}

/**
 * `gitpagedocs ai`: sets up the documentation of the project question by
 * question, saves the answers, then writes the documentation with the model.
 * Where nobody can be asked it writes with the settings as they are.
 */
export async function runAi(context: CliContext, options: GenerateOptions): Promise<void> {
  const run = await startProject(context, options);
  const configured = run.canAsk ? await askProjectSettings(context, run, options) : run;
  await document(context, configured, { options, offersPublishing: true });
}

/**
 * `gitpagedocs document`: writes the documentation with the settings of the
 * project. A scope documents the whole project, or one file or folder,
 * instead of the paths of the settings.
 */
export async function runDocument(context: CliContext, options: GenerateOptions, scope?: DocumentScope): Promise<void> {
  await document(context, await startProject(context, options), { options, scope, offersPublishing: false });
}
