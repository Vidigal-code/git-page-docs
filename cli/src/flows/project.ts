import path from "node:path";
import type { LocalProject } from "../ai/sources/local";
import type { DocumentationSettings, GitPageDocsConfig } from "../config/model";
import { checkProjectName } from "../config/settings";
import { UsageError } from "../errors";
import { type ProjectSettings, joinedSettings, projectNameOf, resolveProjectSettings, withProject } from "../config/resolve";
import { type AskingOptions, type CliContext, mayAsk, runLogger } from "../context";
import { FoldersDeclaration, STANDARD_FOLDERS, type SiteFolders, projectFolder } from "../site/folders";
import type { ReplacementRules } from "../site/replacement";
import type { SiteTarget } from "../site/template-site";

/** What the command line says about the project a command runs in. */
export interface ProjectOptions extends AskingOptions {
  /** Name of the project in the configuration; the name of the folder when left out. */
  projectName?: string;
  /** Documentation folder. */
  output?: string;
  layoutsDir?: string;
  /** Generate the layouts in the project instead of using the official ones. */
  layoutconfig?: boolean;
}

/** The project a command runs in, with its settings and whether the person may be asked. */
export interface ProjectRun {
  config: GitPageDocsConfig;
  settings: ProjectSettings;
  canAsk: boolean;
}

const BACKUPS_FOLDER = "backups";

/** The name the project goes by: the one of the command line, or the one of its folder. */
function projectName({ cwd }: CliContext, { projectName: written }: ProjectOptions): string {
  const name = (written ?? projectNameOf(cwd)).trim();
  const problem = checkProjectName(name);
  if (!problem) return name;
  throw new UsageError(written === undefined ? `${cwd} is not a folder with a name: name the project with "--project-name <name>".` : `--project-name "${written}": ${problem}.`);
}

/** The run of a command over a configuration that was already read. */
export function projectRun(context: CliContext, config: GitPageDocsConfig, options: ProjectOptions): ProjectRun {
  const settings = resolveProjectSettings(config, projectName(context, options));
  return { config, settings, canAsk: mayAsk(context, options, config.config) };
}

export async function openProject(context: CliContext, options: ProjectOptions): Promise<ProjectRun> {
  return projectRun(context, await context.store.load(), options);
}

/** Saves settings of the project, and gives the run as it is with them. */
export async function rememberForProject(context: CliContext, run: ProjectRun, changes: DocumentationSettings): Promise<ProjectRun> {
  const config = withProject(run.config, run.settings.project, changes);
  await context.store.save(config);
  runLogger(context, config).info("project settings saved", { project: run.settings.project, settings: Object.keys(changes) });
  return { ...run, config, settings: resolveProjectSettings(config, run.settings.project) };
}

/**
 * The folders of the site: the ones of the command line, then the ones the
 * configuration sets for the project, then the ones the project itself
 * declares, then the standard ones.
 */
export async function siteFolders(context: CliContext, run: ProjectRun, options: ProjectOptions): Promise<SiteFolders> {
  const { cwd } = context;
  const configured = joinedSettings(run.config, run.settings.project);
  const declared = (await new FoldersDeclaration(cwd).read())?.folders ?? STANDARD_FOLDERS;
  const folder = (written: string | undefined, source: string): string | undefined => (written ? projectFolder(written, cwd, source) : undefined);
  return {
    docsFolder: folder(options.output, "--output") ?? folder(configured.outputDir && run.settings.outputFolder, "outputDir") ?? declared.docsFolder,
    layoutsFolder: folder(options.layoutsDir, "--layouts-dir") ?? folder(configured.layoutsDir, "layoutsDir") ?? declared.layoutsFolder,
  };
}

/** The project as its files are read: without the folders of the site, which is written from them. */
export function localProject(projectDir: string, { docsFolder, layoutsFolder }: SiteFolders): LocalProject {
  return { projectDir, excludedFolders: [docsFolder, layoutsFolder] };
}

/** Where a site of the project is written and what it points to. A site published at the root names no folder. */
export function siteTarget(context: CliContext, site: Pick<SiteTarget, "folders" | "localLayouts" | "repository" | "publishPath">): SiteTarget {
  return { projectDir: context.cwd, packageDir: context.packageDir, ...site, publishPath: site.publishPath || undefined };
}

/** How an existing documentation is replaced, from the settings of `config`. */
export function replacementRules(context: CliContext, run: ProjectRun): ReplacementRules {
  const { overwrite, backup } = run.config.config;
  return { overwrite, backup, backupsDir: path.join(context.homeDir, BACKUPS_FOLDER, run.settings.project), now: context.now };
}
