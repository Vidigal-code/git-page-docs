import { existsSync } from "node:fs";
import path from "node:path";
import { UsageError } from "../errors";
import { type ProgramRunner, succeeds } from "./programs";

export interface Repository {
  owner: string;
  repo: string;
}

export interface PushResult {
  branch: string;
  /** False when what was generated is what the repository already had. */
  committed: boolean;
}

/** Where the origin of a clone points: a repository on GitHub, somewhere else, or nowhere when the clone has none. */
export type Origin = { kind: "github"; repository: Repository } | { kind: "elsewhere" } | { kind: "none" };

/** What GitHub accepts in the name of an owner or of a repository. */
const REPOSITORY_NAME = /^[A-Za-z0-9._-]+$/;
const GITHUB_HOSTS: ReadonlySet<string> = new Set(["github.com", "www.github.com", "ssh.github.com"]);
/** The short form of an SSH address: `git@github.com:owner/repo.git`. */
const SSH_SHORT_ADDRESS = /^[^@/\s]+@([^:/\s]+):(.+)$/;
const GIT_SUFFIX = ".git";
const DEFAULT_BRANCH = "main";
const COMMIT_MESSAGE = "docs: publish the documentation site";
/**
 * Git warns, for each file, that its line endings will be converted as the
 * repository is set up to do. A publication adds thousands of files and can
 * act on none of those lines, so they are left out.
 */
const WITHOUT_LINE_ENDING_WARNINGS = ["-c", "core.safecrlf=false"];

export function isRepositoryName(value: string): boolean {
  return REPOSITORY_NAME.test(value);
}

/** `owner/repo`: how GitHub names a repository. */
export function fullNameOf({ owner, repo }: Repository): string {
  return `${owner}/${repo}`;
}

/** Whether two names mean the same repository: GitHub tells no upper case from lower case. */
export function isSameRepository(one: Repository, other: Repository): boolean {
  return one.owner.toLowerCase() === other.owner.toLowerCase() && one.repo.toLowerCase() === other.repo.toLowerCase();
}

/** The host and the path the address of a remote names; nothing for a folder of this machine. */
function hostAndPath(address: string): { host: string; path: string } | undefined {
  const short = SSH_SHORT_ADDRESS.exec(address);
  if (short) return { host: short[1], path: short[2] };
  if (!URL.canParse(address)) return undefined;
  const { hostname, pathname } = new URL(address);
  return { host: hostname, path: pathname };
}

/** The repository on GitHub the address of a remote names; nothing for any other address. */
export function githubRepositoryOf(address: string): Repository | undefined {
  const place = hostAndPath(address.trim());
  if (!place || !GITHUB_HOSTS.has(place.host.toLowerCase())) return undefined;
  const [owner, name, ...deeper] = place.path.split("/").filter(Boolean);
  const repo = name?.endsWith(GIT_SUFFIX) ? name.slice(0, -GIT_SUFFIX.length) : name;
  if (!owner || !repo || deeper.length > 0) return undefined;
  return isRepositoryName(owner) && isRepositoryName(repo) ? { owner, repo } : undefined;
}

/** The git repository of a project folder. */
export class GitWorkspace {
  constructor(
    private readonly root: string,
    private readonly programs: ProgramRunner,
  ) {}

  exists(): boolean {
    return existsSync(path.join(this.root, ".git"));
  }

  /** The root of the repository this folder is inside of; nothing for a folder that is a root itself or in no repository. */
  enclosingRepository(): string | undefined {
    if (this.exists()) return undefined;
    try {
      return this.programs.capture("git", ["rev-parse", "--show-toplevel"]) || undefined;
    } catch {
      // No repository around the folder, or no git to ask.
      return undefined;
    }
  }

  init(): void {
    this.programs.run("git", ["init"]);
  }

  /** Where the origin of the clone points. */
  origin(): Origin {
    let address: string;
    try {
      address = this.programs.capture("git", ["remote", "get-url", "origin"]);
    } catch {
      // No origin, no repository or no git: nothing is known about where it is published.
      return { kind: "none" };
    }
    const repository = githubRepositoryOf(address);
    return repository ? { kind: "github", repository } : { kind: "elsewhere" };
  }

  /** The repository on GitHub the origin of the clone points to; none when it points somewhere else or the clone has no origin. */
  originRepository(): Repository | undefined {
    const origin = this.origin();
    return origin.kind === "github" ? origin.repository : undefined;
  }

  /** The branch the clone is on; nothing when it is on none (a detached HEAD). */
  currentBranch(): string | undefined {
    try {
      return this.programs.capture("git", ["branch", "--show-current"]) || undefined;
    } catch {
      // A folder that is not a repository yet gets its first branch named when it is created.
      return DEFAULT_BRANCH;
    }
  }

  /** The branch a publication commits to and pushes. A clone that is on none has nothing to push, so the command stops. */
  branchToPublish(): string {
    const branch = this.currentBranch();
    if (!branch) throw new UsageError('This clone is on no branch (detached HEAD): switch to the one the site is published from with "git switch <branch>", then publish again.');
    return branch;
  }

  /**
   * Commits the given files and folders, and nothing else that may be staged,
   * then pushes the branch. A push that fails is tried once more on top of
   * what the remote has.
   */
  push(paths: readonly string[], repository: Repository): PushResult {
    if (!this.exists()) throw new UsageError('This folder is not a git repository: run "git init" here, then publish again.');
    const branch = this.branchToPublish();
    if (!succeeds(this.programs, "git", ["remote", "get-url", "origin"])) {
      this.programs.run("git", ["remote", "add", "origin", `https://github.com/${fullNameOf(repository)}.git`]);
    }
    this.programs.run("git", [...WITHOUT_LINE_ENDING_WARNINGS, "add", "--", ...paths]);
    const committed = !succeeds(this.programs, "git", ["diff", "--cached", "--quiet", "--", ...paths]);
    if (committed) this.programs.run("git", [...WITHOUT_LINE_ENDING_WARNINGS, "commit", "--quiet", "-m", COMMIT_MESSAGE, "--", ...paths]);
    this.pushBranch(branch);
    return { branch, committed };
  }

  private pushBranch(branch: string): void {
    const push = ["push", "-u", "origin", branch];
    try {
      this.programs.run("git", push);
      return;
    } catch {
      // Most often the remote has commits this clone lacks: they are brought in below and the push is tried again.
    }
    try {
      // Other files of the project may have changes that were not committed: they are put aside and back.
      this.programs.run("git", ["pull", "--rebase", "--autostash", "origin", branch]);
      this.programs.run("git", push);
    } catch (error) {
      const again = `git ${push.join(" ")}`;
      throw new UsageError(`The documentation was committed, but "${branch}" could not be pushed, also after bringing in what the remote has: what git printed above says why. Put it right, then run "${again}".`, { cause: error });
    }
  }
}

export type PagesOutcome = "configured" | "github-cli-missing" | "refused";

/**
 * Sets GitHub Pages of a repository to be built by GitHub Actions, through the
 * GitHub CLI. The request differs between a repository that never had Pages
 * and one that has, so each form is tried.
 */
export function configurePagesForActions(programs: ProgramRunner, { owner, repo }: Repository, branch = DEFAULT_BRANCH): PagesOutcome {
  if (!succeeds(programs, "gh", ["--version"])) return "github-cli-missing";
  const endpoint = `repos/${owner}/${repo}/pages`;
  const requests = [
    ["api", "-X", "PUT", endpoint, "-f", "build_type=workflow"],
    ["api", "-X", "POST", endpoint, "-f", "build_type=workflow"],
    ["api", "-X", "POST", endpoint, "-f", `source[branch]=${branch}`, "-f", "source[path]=/"],
    ["api", "-X", "PUT", endpoint, "-f", `source[branch]=${branch}`, "-f", "source[path]=/", "-f", "build_type=workflow"],
  ];
  return requests.some((request) => succeeds(programs, "gh", request)) ? "configured" : "refused";
}
