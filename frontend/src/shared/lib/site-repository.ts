/** An owner or a name as GitHub writes them: letters without accents, digits, `-`, `_` and `.`. */
const GITHUB_NAME = /^[\w.-]+$/;
/** A commit by its whole name, which no later change of the repository moves. */
const COMMIT_NAME = /^[0-9a-f]{40}$/;

/** A repository by its owner and its name; a documentation of no repository has neither. */
export interface RepositoryName {
  owner?: string;
  repo?: string;
}

/** The repository a site was built from, in lower case, and the commit of that build. */
export interface SiteRepository {
  owner: string;
  repo: string;
  commit: string;
}

function isGithubName(value: string | undefined): value is string {
  return value !== undefined && GITHUB_NAME.test(value);
}

/** Whether a text names a commit in whole, in lower case. */
export function isCommitName(value: string): boolean {
  return COMMIT_NAME.test(value);
}

/** The owner and the name in lower case: GitHub does not tell upper from lower case in them. */
function normalizeName({ owner, repo }: RepositoryName): Required<RepositoryName> | undefined {
  if (!isGithubName(owner) || !isGithubName(repo)) return undefined;
  return { owner: owner.toLowerCase(), repo: repo.toLowerCase() };
}

/**
 * What the build wrote about this site: the repository of the workflow that
 * publishes it, as `owner/name`, and the commit it was built from. A site built
 * elsewhere, or with either of them missing or malformed, has none.
 */
export function siteRepository(): SiteRepository | undefined {
  const [owner, repo, ...rest] = (process.env.NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY ?? "").trim().split("/");
  const name = rest.length === 0 ? normalizeName({ owner, repo }) : undefined;
  const commit = (process.env.NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT ?? "").trim().toLowerCase();
  return name && isCommitName(commit) ? { ...name, commit } : undefined;
}

/**
 * The commit a repository is read at when it is the one this site was built
 * from: the commit of the build, so that what the site shows as its own
 * documentation is what it was built from, whatever the repository holds
 * later. Undefined for any other repository, which is read as it is.
 */
export function resolveSiteCommit(repository: RepositoryName): string | undefined {
  const site = siteRepository();
  const asked = normalizeName(repository);
  if (!site || !asked) return undefined;
  return asked.owner === site.owner && asked.repo === site.repo ? site.commit : undefined;
}

/**
 * Whether a repository is the one this site was built from. Its documentation
 * is the site's own, even when the site reads it from the repository: it is
 * read at the commit of the build, which whoever published the site chose.
 */
export function isSiteRepository(repository: RepositoryName): boolean {
  return resolveSiteCommit(repository) !== undefined;
}
