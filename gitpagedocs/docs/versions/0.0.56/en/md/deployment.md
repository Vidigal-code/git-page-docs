# Deployment

Choose the official viewer for a public repository, deploy a dedicated GitHub Pages site, or host a static export built from the runtime.

## Official viewer

Commit the generated `gitpagedocs/` folder to your public repository. Open `https://vidigal-code.github.io/git-page-docs/OWNER/REPOSITORY/`; select a version and language. The viewer fetches the repository configuration and content. A private repository is not made public by using this URL.

## Your GitHub Pages site

Prerequisites: Git repository, a GitHub origin, permission to push, and authenticated GitHub CLI (`gh auth login`) when configuring Pages through the CLI.

```bash
npx gitpagedocs pages deploy --owner OWNER --repo REPOSITORY
```

This flow confirms the target, writes the starting site when the project has no documentation and `.github/workflows/gitpagedocs-pages.yml`, commits, pushes and requests GitHub Actions as the Pages source. To change only the source, use `npx gitpagedocs pages actions`. To publish under a subpath, pass `--path docs`.

The home of the published site is the documentation of the project, each version also has an address of its own (`/v/VERSION/`), and an unknown address shows the 404 page of the site. A workflow of that name that said something else is replaced, and the CLI tells how to read what it said.

Watch the GitHub Actions run until deployment succeeds; the CLI's printed URL can appear before the remote build finishes. Project sites normally use `https://OWNER.github.io/REPOSITORY/`; user/organization sites use the root of their `OWNER.github.io` repository.

## Build contract

The workflow installs the pinned pnpm workspace dependencies, builds the viewer and uploads the static artifact with the official Pages actions. Its deploy job needs `pages: write`, `id-token: write` and the `github-pages` environment.

- `GITHUB_ACTIONS=true` enables Next.js static export.
- `GITHUB_REPOSITORY=OWNER/REPOSITORY` supplies the repository base path. With `GITHUB_SHA`, which GitHub Actions sets to the commit being built, it also tells the site which repository and which commit it is made from: read by its address (`/OWNER/REPOSITORY`), that repository is the documentation of the site itself, read at that commit whatever the repository holds later, and its HTML pages run with the site, not isolated like those of a visited repository. A build without `GITHUB_SHA` reads it like any visited repository. A build that knows its commit also keeps, in `site-files.json`, every file the documentation of that repository asks for, as that commit holds it, when the folder it runs in, or the one `GITHUB_WORKSPACE` names, is a clone that has the commit: the page of that repository then loads with one request to the site, and asks GitHub only for what the build did not keep, such as another version.
- `GITPAGEDOCS_REPOSITORY_SEARCH` says what the home is: the search of repositories (`true`) or the documentation, with a page for each version (`false`, the choice of the workflow the CLI writes). Left out, a build with `GITHUB_ACTIONS=true` searches repositories.
- `GITPAGEDOCS_BASE_PATH` can explicitly override the base path; `GITPAGEDOCS_PATH` supplies the docs subpath.
- `GITPAGEDOCS_DIST_DIR` separates build/dev output when running two local servers.

A normal `pnpm build` without the Pages environment is a Next.js production build; it does not by itself prove the static export. Preserve `.nojekyll` when hosting the export on Pages.

## Standalone export

From a runtime checkout with installed dependencies, `node cli/index.mjs --home --output gitpagedocshome --no-interactive` builds `frontend/` and packages a static distribution. `--search true` enables its repository-search home. The output includes static files, a README, Dockerfile and environment example; its destination is recreated. A static web server serves the resulting files; changing a build-time environment option requires another build.

## npm releases for maintainers

The monorepo publishes `@gitpagedocs/tools`, `@gitpagedocs/mcp` and `@gitpagedocs/cli`; the workspace root and frontend are private. The current `npm-publish.yml` runs on pushes to `main` and skips a CLI version already on npm. It uses the repository's `NPM_TOKEN` secret and stages the packages on npm: they are published once a maintainer approves them on npmjs.com, in the Staged Packages tab of the account settings. Creating a GitHub release alone is not its trigger.

Synchronize package versions and internal dependencies, regenerate docs/baselines, run typecheck, lint, tests, smoke checks, build and Playwright, then review before pushing. Confirm all three package versions on npm and the Pages workflow result.

> Version: 0.0.56
