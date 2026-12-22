import { type CliContext, runLogger } from "../context";
import { CancelledError, UsageError } from "../errors";
import { type ProjectOptions, openProject, siteFolders, siteTarget } from "../flows/project";
import { type PublishOptions, findRepository, publishProject, requirePublishable, requireRepository, sitePathOf } from "../flows/publication";
import { writeStartingSite } from "../flows/starting-site";
import { GitWorkspace, configurePagesForActions, fullNameOf } from "../publish/git";
import { SITE_PATH_PROBLEM, readSitePath, siteUrl } from "../publish/site-address";
import { isOutOfReach, readExistingSite } from "../site/existing-site";

export interface PagesOptions extends ProjectOptions, PublishOptions {}

const NOT_CONFIGURED = {
  "github-cli-missing": 'GitHub Pages was not changed, because the GitHub CLI (gh) is not installed: install it from https://cli.github.com and run the command again, or choose "GitHub Actions" in the Pages settings of the repository.',
  refused: 'GitHub refused the change for this account: choose "GitHub Actions" in the Pages settings of the repository.',
} as const;

/**
 * `gitpagedocs deploy` and `gitpagedocs pages deploy`: publishes the
 * documentation the project has. A project without one gets the starting site
 * first; one the site could not show is not published.
 */
export async function runDeploy(context: CliContext, options: PagesOptions): Promise<void> {
  const run = await openProject(context, options);
  const { canAsk } = run;
  const folders = await siteFolders(context, run, options);
  const existing = await readExistingSite(context.cwd, folders.docsFolder);
  if (existing && isOutOfReach(existing)) {
    throw new UsageError(`The site cannot show what ${folders.docsFolder}/ holds: it is in the format of an earlier version, or its files are missing. Write it again with "gitpagedocs", then publish.`);
  }
  const repository = requireRepository(await findRepository(context, options, { canAsk, owner: "GitHub owner:", repo: "GitHub repository:", required: true }));
  requirePublishable(context, repository);
  const configured = options.path === undefined ? run.settings.publishPath : sitePathOf(options.path, "--path");
  const sitePath =
    options.path !== undefined || !canAsk
      ? configured
      : sitePathOf(
          await context.prompter.text({
            message: 'Folder of the site to publish under ("/" is its root):',
            defaultValue: configured,
            validate: (value) => ("problem" in readSitePath(value) ? SITE_PATH_PROBLEM : undefined),
          }),
          "Folder of the site",
        );
  if (canAsk) {
    const message = `Publish ${folders.docsFolder}/ to ${siteUrl(repository, sitePath)}?`;
    if (!(await context.prompter.confirm({ message, initialValue: true }))) throw new CancelledError();
  }
  context.out.line();
  if (!existing) {
    await writeStartingSite(context, run, siteTarget(context, { folders, localLayouts: options.layoutconfig, repository, publishPath: sitePath }));
  }
  await publishProject(context, run, { repository, sitePath, docsFolder: folders.docsFolder, layoutsFolder: folders.layoutsFolder });
  context.out.line();
}

/** `gitpagedocs pages actions`: sets GitHub Pages of the repository to be built by GitHub Actions. */
export async function runPagesActions(context: CliContext, options: PagesOptions): Promise<void> {
  const { canAsk, config } = await openProject(context, options);
  const repository = requireRepository(await findRepository(context, options, { canAsk, owner: "GitHub owner:", repo: "GitHub repository:", required: true }));
  if (canAsk) {
    const message = `Set GitHub Pages of ${fullNameOf(repository)} to be built by GitHub Actions?`;
    if (!(await context.prompter.confirm({ message, initialValue: true }))) throw new CancelledError();
  }
  const branch = new GitWorkspace(context.cwd, context.programs).currentBranch();
  const outcome = configurePagesForActions(context.programs, repository, branch);
  if (outcome !== "configured") throw new UsageError(NOT_CONFIGURED[outcome]);
  runLogger(context, config).info("pages configured", { repository: fullNameOf(repository) });
  context.out.line("\n  GitHub Pages is set to be built by GitHub Actions.\n");
}
