import { existsSync } from "node:fs";
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { STANDARD_DOCS_DIR } from "@gitpagedocs/tools/config-format";
import { type CliContext, runLogger } from "../context";
import { CancelledError, UsageError, isMissingFileError } from "../errors";
import { readTextIfPresent } from "../files";
import { type ProjectOptions, type ProjectRun, openProject, siteTarget } from "../flows/project";
import { writeStartingSite } from "../flows/starting-site";
import { isFolderName } from "../publish/site-address";
import { STANDARD_FOLDERS, projectFolder } from "../site/folders";
import { HOME_DOCKERFILE, HOME_README_TITLE, type HomeSettings, homeEnvFile, homeReadme } from "../site/home-files";

export interface HomeOptions extends ProjectOptions {
  /** Turns the search of repositories on or off. */
  search?: "true" | "false";
  /** Path the site is served under. */
  path?: string;
}

const DEFAULT_HOME_FOLDER = "gitpagedocshome";
const SOURCE_FOLDER = "frontend";
const STATIC_SITE = `${SOURCE_FOLDER}/out`;
const SOURCE_REPOSITORY = "https://github.com/Vidigal-code/git-page-docs";
const README = "README.md";

/** The path a site is served under, as `--path` writes it: folder names, without the slashes around them. */
function basePathOf(written: string | undefined): string {
  const segments = (written ?? "").replaceAll("\\", "/").split("/").filter(Boolean);
  if (!segments.every(isFolderName)) throw new UsageError(`--path "${written}": use folder names of letters, numbers, ".", "_" and "-".`);
  return segments.join("/");
}

/** The folder the home is written to: one inside the project, never the project itself. */
function homeFolderOf(context: CliContext, written: string | undefined): string {
  const folder = projectFolder(written ?? DEFAULT_HOME_FOLDER, context.cwd, "--output");
  if (path.resolve(context.cwd, folder) === path.resolve(context.cwd)) throw new UsageError('--output ".": the home is written to a folder of its own inside the project.');
  return folder;
}

async function holdsOtherFiles(target: string): Promise<boolean> {
  let names: string[];
  try {
    names = await readdir(target);
  } catch (error) {
    if (isMissingFileError(error)) return false;
    throw error;
  }
  if (names.length === 0) return false;
  const readme = await readTextIfPresent(path.join(target, README));
  return !readme?.startsWith(HOME_README_TITLE);
}

/** Empties the folder of the home. A folder that holds something else is emptied only when that is wanted. */
async function makeRoom(context: CliContext, run: ProjectRun, folder: string): Promise<void> {
  const target = path.join(context.cwd, folder);
  if ((await holdsOtherFiles(target)) && !run.config.config.overwrite) {
    const what = `${folder}/ already holds files that are not an earlier home`;
    if (!run.canAsk) throw new UsageError(`${what}: name another folder with --output, or allow it with "gitpagedocs config set config.overwrite true".`);
    if (!(await context.prompter.confirm({ message: `${what}. Replace everything in it?`, initialValue: false }))) throw new CancelledError();
  }
  await rm(target, { recursive: true, force: true });
}

function buildSite(context: CliContext, { search, basePath }: HomeSettings): void {
  context.programs.run("npx", ["next", "build", SOURCE_FOLDER], {
    env: {
      ...context.env,
      GITHUB_ACTIONS: "true",
      GITPAGEDOCS_REPOSITORY_SEARCH: String(search),
      GITPAGEDOCS_BASE_PATH: `/${basePath}`,
      GITPAGEDOCS_PATH: basePath,
    },
  });
  if (!existsSync(path.join(context.cwd, STATIC_SITE))) throw new UsageError(`The build did not leave the static site in ${STATIC_SITE}/.`);
}

async function writeHome(context: CliContext, folder: string, settings: HomeSettings): Promise<void> {
  const target = path.join(context.cwd, folder);
  await mkdir(target, { recursive: true });
  await cp(path.join(context.cwd, STATIC_SITE), target, { recursive: true });
  await cp(path.join(context.cwd, STANDARD_DOCS_DIR), path.join(target, STANDARD_DOCS_DIR), { recursive: true });
  const files: Record<string, string> = { ".env": homeEnvFile(settings), Dockerfile: HOME_DOCKERFILE, [README]: homeReadme(), ".nojekyll": "" };
  for (const [name, content] of Object.entries(files)) await writeFile(path.join(target, name), content, "utf-8");
}

/**
 * `gitpagedocs --home`: builds the site itself, with its home, as static
 * files that any server can serve, next to a Dockerfile and a README. It is
 * built from the source of the site, so it runs in a checkout of it.
 */
export async function runHome(context: CliContext, options: HomeOptions): Promise<void> {
  if (!existsSync(path.join(context.cwd, SOURCE_FOLDER, "package.json"))) {
    throw new UsageError(`--home builds the site from its source: run it in a checkout of ${SOURCE_REPOSITORY} (there is no ${SOURCE_FOLDER}/ here).`);
  }
  const run = await openProject(context, options);
  const folder = homeFolderOf(context, options.output);
  const settings: HomeSettings = { search: options.search === "true", basePath: basePathOf(options.path) };
  await makeRoom(context, run, folder);
  context.out.line();
  await writeStartingSite(context, run, siteTarget(context, { folders: STANDARD_FOLDERS, localLayouts: false }));
  context.out.line("  Building the site: this takes a few minutes.");
  buildSite(context, settings);
  await writeHome(context, folder, settings);
  runLogger(context, run.config).info("home written", { folder });
  context.out.line(
    [
      `  Home written to ${folder}/ (the static site, .env, Dockerfile and README.md).`,
      `  Serve it:  cd ${folder} && npx serve .`,
      `  Docker:    cd ${folder} && docker build -t gitpagedocshome . && docker run -p 8080:80 gitpagedocshome`,
      "",
    ].join("\n"),
  );
}
