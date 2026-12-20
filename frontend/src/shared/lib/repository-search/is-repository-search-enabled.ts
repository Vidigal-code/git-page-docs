/**
 * Single source of truth for the "repository search" build mode.
 *
 * `GITPAGEDOCS_REPOSITORY_SEARCH` decides when it is set: `true` builds the home
 * that searches repositories with the standalone pages beside it (e.g.
 * /introduction-guide), `false` builds the documentation of one project, with a
 * page for each of its versions. Left out, a build for GitHub Pages
 * (`GITHUB_ACTIONS=true`) searches repositories and any other one does not.
 *
 * Centralizing this predicate avoids the `GITHUB_ACTIONS || GITPAGEDOCS_REPOSITORY_SEARCH`
 * expression being re-implemented across server modules and route gates.
 */
export function isRepositorySearchEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.GITPAGEDOCS_REPOSITORY_SEARCH === "false") return false;
  return env.GITHUB_ACTIONS === "true" || env.GITPAGEDOCS_REPOSITORY_SEARCH === "true";
}

/** True only for the GitHub Pages (static export) build. */
export function isGithubPagesBuild(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.GITHUB_ACTIONS === "true";
}
