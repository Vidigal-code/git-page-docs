import { type CliContext, runLogger } from "../context";
import { UsageError } from "../errors";
import { GitWorkspace, type Origin, type PagesOutcome, type Repository, isRepositoryName, isSameRepository } from "../publish/git";
import { type Publication, WORKFLOW_FILE, publishSite } from "../publish/publish";
import { SITE_PATH_PROBLEM, readSitePath, siteUrl } from "../publish/site-address";
import type { ProjectRun } from "./project";

const NEEDS_REPOSITORY = 'Publishing needs the GitHub owner and repository: pass "--owner <owner> --repo <repo>", or run it in a clone whose origin is on GitHub.';
const REPOSITORY_NAME_PROBLEM = 'Use letters, numbers, ".", "_" and "-".';

/** What the command line says about the repository the site is published from. */
export interface RepositoryOptions {
  owner?: string;
  repo?: string;
}

/** What the command line says about publishing. */
export interface PublishOptions extends RepositoryOptions {
  /** Folder of the site the documentation is published under. */
  path?: string;
  push?: boolean;
}

/** How the questions about the repository are worded and whether the command can do without one. */
export interface RepositoryQuestions {
  canAsk: boolean;
  owner: string;
  repo: string;
  /** The command cannot do without a repository: an empty answer is refused and, where nobody can answer, the origin of the clone is read. */
  required: boolean;
}

function checkName(written: string, option: string): string {
  const name = written.trim();
  if (name !== "" && !isRepositoryName(name)) throw new UsageError(`${option} "${written}" is not a name GitHub accepts. ${REPOSITORY_NAME_PROBLEM}`);
  return name;
}

/** The repository of the command line, each name it leaves out being taken from `others`; none while a name is missing. */
function repositoryOf(options: RepositoryOptions, others: Partial<Repository> = {}): Repository | undefined {
  const owner = options.owner === undefined ? others.owner : checkName(options.owner, "--owner");
  const repo = options.repo === undefined ? others.repo : checkName(options.repo, "--repo");
  return owner && repo ? { owner, repo } : undefined;
}

/** The repository the command line names or, for what it leaves out, the origin of the clone: nobody is asked. */
export function knownRepository(context: CliContext, options: RepositoryOptions): Repository | undefined {
  return repositoryOf(options, new GitWorkspace(context.cwd, context.programs).originRepository());
}

/**
 * The repository a site is written for and published from: the one of the
 * command line, or the one the person names, the origin of the clone being
 * what an empty answer means. Where nobody can answer, the origin is read only
 * for a command that cannot do without a repository: a site that is only
 * written is not tied to the clone it happens to be in. Nothing is returned
 * when the repository stays unknown.
 */
export async function findRepository(context: CliContext, options: RepositoryOptions, questions: RepositoryQuestions): Promise<Repository | undefined> {
  if (!questions.canAsk) return questions.required ? knownRepository(context, options) : repositoryOf(options);
  const origin = new GitWorkspace(context.cwd, context.programs).originRepository();
  const ask = async (message: string, known: string | undefined): Promise<string> => {
    const written = await context.prompter.text({
      message,
      defaultValue: known,
      validate: (value) => {
        if (value.trim() === "") return questions.required ? "A name is needed." : undefined;
        return isRepositoryName(value.trim()) ? undefined : REPOSITORY_NAME_PROBLEM;
      },
    });
    return written.trim();
  };
  // Asked in turn: the owner first, then the repository.
  const owner = options.owner === undefined ? await ask(questions.owner, origin?.owner) : undefined;
  const repo = options.repo === undefined ? await ask(questions.repo, origin?.repo) : undefined;
  return repositoryOf(options, { owner, repo });
}

/** The repository a publication needs; the command stops when it is not known. */
export function requireRepository(repository: Repository | undefined): Repository {
  if (!repository) throw new UsageError(NEEDS_REPOSITORY);
  return repository;
}

/** The folder of the site an option or a setting names; the command stops on one the workflow cannot serve. */
export function sitePathOf(written: string, source: string): string {
  const read = readSitePath(written);
  if ("problem" in read) throw new UsageError(`${source} "${written}": ${read.problem}`);
  return read.path;
}

/**
 * Stops when the origin of a clone is not the repository a publication names:
 * the branch would be pushed somewhere else, and the site that is announced
 * would never be built. A clone without an origin gets the one that was named
 * when it is published.
 */
function requireOriginAt(repository: Repository, origin: Origin): void {
  if (origin.kind === "none") return;
  const named = `${repository.owner}/${repository.repo}`;
  const pointIt = `git remote set-url origin https://github.com/${named}.git`;
  if (origin.kind === "elsewhere") {
    throw new UsageError(`The origin of this clone is not a repository on GitHub, so pushing to it would not publish ${named}. Point it at the repository, then publish again: ${pointIt}`);
  }
  if (isSameRepository(origin.repository, repository)) return;
  const { owner, repo } = origin.repository;
  throw new UsageError(`The origin of this clone is ${owner}/${repo} on GitHub, not ${named}: publish with "--owner ${owner} --repo ${repo}", or point the origin at the other repository: ${pointIt}`);
}

/**
 * Stops a publication that could not end well, before anything is written:
 * from a folder inside a repository, from a clone that is on no branch, or
 * from one whose origin is not the repository that is named.
 */
export function requirePublishable(context: CliContext, repository: Repository): void {
  const git = new GitWorkspace(context.cwd, context.programs);
  const enclosing = git.enclosingRepository();
  if (enclosing) {
    throw new UsageError(`This folder is inside the git repository ${enclosing}: GitHub only runs the workflow at its root. Publish from there; "--output <folder>" keeps the documentation in a folder of it.`);
  }
  if (git.exists()) git.branchToPublish();
  requireOriginAt(repository, git.origin());
}

/** Where a site is published. */
export interface PublishPlan {
  repository: Repository;
  /** Folder of the site the documentation is served under; empty for its root. */
  sitePath: string;
}

/**
 * Whether and where the site is published: taken from the command line, or
 * asked once the repository is known. The address the site will have is shown
 * before the person decides.
 */
export async function choosePublication(context: CliContext, request: { run: ProjectRun; options: PublishOptions; repository: Repository | undefined }): Promise<PublishPlan | undefined> {
  const { run, options, repository } = request;
  if (!repository) {
    if (options.push) requireRepository(repository);
    return undefined;
  }
  const configured = options.path === undefined ? run.settings.publishPath : sitePathOf(options.path, "--path");
  if (!run.canAsk) return options.push ? planFor(context, { repository, sitePath: configured }) : undefined;
  const sitePath = options.path === undefined ? await askSitePath(context, configured) : configured;
  context.prompter.note(siteUrl(repository, sitePath), "Site address");
  const publish = options.push ?? (await context.prompter.confirm({ message: "GitHub Publish (optional):", initialValue: false }));
  return publish ? planFor(context, { repository, sitePath }) : undefined;
}

/** A plan that can be carried out, checked before anything is written. */
function planFor(context: CliContext, plan: PublishPlan): PublishPlan {
  requirePublishable(context, plan.repository);
  return plan;
}

async function askSitePath(context: CliContext, configured: string): Promise<string> {
  const written = await context.prompter.text({
    message: "GitHub Publish Path (optional):",
    defaultValue: configured,
    validate: (value) => ("problem" in readSitePath(value) ? SITE_PATH_PROBLEM : undefined),
  });
  return sitePathOf(written, "GitHub Publish Path");
}

/** What is left for the person to do when GitHub Pages could not be set up. The workflow already ran by then, and failed for the lack of it. */
function pagesAdvice(outcome: PagesOutcome, { owner, repo }: Repository): string | undefined {
  const address = `https://github.com/${owner}/${repo}`;
  const byHand = `open ${address}/settings/pages, choose "GitHub Actions" as the source, then run the workflow again in ${address}/actions`;
  if (outcome === "github-cli-missing") return `GitHub Pages was not set up, because the GitHub CLI (gh) is not installed: ${byHand}.`;
  if (outcome === "refused") return `GitHub refused to set up GitHub Pages for this account: ${byHand}.`;
  return undefined;
}

/** The part of a run a publication reads: whether the person can be asked, and where the log is written. */
type PublishingRun = Pick<ProjectRun, "canAsk" | "config">;

/** Makes sure the project is a git repository, creating one when the person agrees. */
async function ensureRepository(context: CliContext, run: PublishingRun): Promise<void> {
  const git = new GitWorkspace(context.cwd, context.programs);
  if (git.exists()) return;
  const create = run.canAsk && (await context.prompter.confirm({ message: "This folder is not a git repository. Create one here (git init)?", initialValue: true }));
  if (!create) throw new UsageError('This folder is not a git repository: run "git init" here, then publish again.');
  git.init();
}

/**
 * Publishes the documentation of the project with GitHub Pages and tells
 * where it will be: writes the workflow, commits it with the documentation,
 * pushes the branch and sets Pages to be built by GitHub Actions.
 */
export async function publishProject(context: CliContext, run: PublishingRun, publication: Publication): Promise<void> {
  const { repository } = publication;
  // Checked again: the clone may have changed while the documentation was being written.
  requirePublishable(context, repository);
  await ensureRepository(context, run);
  context.out.line(`  Publishing ${publication.docsFolder}/ to ${repository.owner}/${repository.repo}.`);
  const result = await publishSite(context.cwd, publication, context.programs);
  const { branch, url, committed } = result;
  runLogger(context, run.config).info("site published", { repository: `${repository.owner}/${repository.repo}`, branch, url, committed });
  if (result.workflowReplaced) context.out.line(`  Replaced ${WORKFLOW_FILE}: "git log -p -- ${WORKFLOW_FILE}" shows what it said before.`);
  context.out.line(result.committed ? `  Committed and pushed to ${result.branch}.` : `  Nothing new to commit: ${result.branch} was pushed as it is.`);
  const advice = pagesAdvice(result.pages, repository);
  if (advice) context.out.warn(`  ${advice}`);
  context.out.line(`  Site: ${result.url}`);
  context.out.line(`  GitHub builds it in a few minutes: https://github.com/${repository.owner}/${repository.repo}/actions`);
}
