import { resolveSiteCommit } from "../site-repository";

/** The name the default branch of a repository is asked by. */
const DEFAULT_BRANCH = "HEAD";

export function toRawGithubUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "github.com") {
      return url;
    }

    const parts = parsed.pathname.split("/").filter(Boolean);
    const blobOrTreeIndex = parts.findIndex((part) => part === "blob" || part === "tree");
    if (parts.length >= 5 && blobOrTreeIndex === 2) {
      const owner = parts[0];
      const repo = parts[1];
      const branch = parts[3];
      const filePath = parts.slice(4).join("/");
      return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;
    }
  } catch {
    return url;
  }

  return url;
}

export function ensureTrailingSlash(value: string): string {
  return value.endsWith("/") ? value : `${value}/`;
}

export interface GithubResource {
  owner: string;
  repo: string;
  path: string;
}

/**
 * Identify a GitHub-hosted file URL (github.com blob/tree, raw.githubusercontent,
 * or jsDelivr gh) so it can be fetched through the full mirror candidate list
 * instead of a single host. Returns null for any other URL.
 */
export function parseGithubResource(url: string): GithubResource | null {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split("/").filter(Boolean);

    if (parsed.hostname === "github.com") {
      const blobOrTreeIndex = parts.findIndex((part) => part === "blob" || part === "tree");
      if (parts.length >= 5 && blobOrTreeIndex === 2) {
        return { owner: parts[0], repo: parts[1], path: parts.slice(4).join("/") };
      }
      return null;
    }
    if (parsed.hostname === "raw.githubusercontent.com" && parts.length >= 4) {
      return { owner: parts[0], repo: parts[1], path: parts.slice(3).join("/") };
    }
    if (parsed.hostname === "cdn.jsdelivr.net" && parts[0] === "gh" && parts.length >= 4) {
      const [owner, repoAtRef] = [parts[1], parts[2]];
      return { owner, repo: repoAtRef.split("@")[0], path: parts.slice(3).join("/") };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * The name a repository is read at: its default branch, or the commit of the
 * build for the repository this site was built from, so that the site shows as
 * its own documentation what it was built from.
 */
export function resolveRepositoryRef(owner: string, repo: string): string {
  return resolveSiteCommit({ owner, repo }) ?? DEFAULT_BRANCH;
}

export function buildGithubRawCandidates(owner: string, repo: string, relativePath: string): string[] {
  const safePath = relativePath.replace(/^\/+/, "");
  // The repository of the site is read at one commit, and no branch stands in for it.
  if (resolveSiteCommit({ owner, repo })) return buildGithubHeadCandidates(owner, repo, safePath);
  return [
    `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${safePath}`,
    `https://raw.githubusercontent.com/${owner}/${repo}/main/${safePath}`,
    `https://raw.githubusercontent.com/${owner}/${repo}/master/${safePath}`,
    `https://cdn.jsdelivr.net/gh/${owner}/${repo}@HEAD/${safePath}`,
    `https://cdn.jsdelivr.net/gh/${owner}/${repo}@main/${safePath}`,
    `https://cdn.jsdelivr.net/gh/${owner}/${repo}@master/${safePath}`,
  ];
}

/** The same file on each host, at the name the repository is read at, for a file that may not exist. */
export function buildGithubHeadCandidates(owner: string, repo: string, relativePath: string): string[] {
  const ref = resolveRepositoryRef(owner, repo);
  return [
    `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${relativePath}`,
    `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${ref}/${relativePath}`,
  ];
}
