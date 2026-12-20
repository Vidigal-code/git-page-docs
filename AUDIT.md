
<!-- gitpagedocs:audit -->
# Current Contract Audit — Git Page Docs

This file records the public contracts checked by `tools/smoke/` and the current
viewer tests. Supported compatibility starts at version **0.0.1**; legacy 1.1.x
formats are outside the supported baseline. Version 0.0.13 adds capabilities
without removing existing 0.0.x routes, configuration or documentation folders.

> Keep the contract checks and this checklist aligned when changing the scaffold.
> The markers delimit this audit; the regular `docs` command updates README,
> CONTRIBUTING and SECURITY regions separately.

## 1. CLI invocation

- Binary: `bin.gitpagedocs` → `cli/index.mjs` (Node, shebang). It refuses a Node.js older than
  `engines.node` of the package, registers the TypeScript loader in the same process and calls
  `main()` of `cli/src/main.ts`; no second process is started. The package allowlist holds the
  entry points, `src/`, the generator (`builders/`, `content/`, `contracts/`, `data/`, `runtime/`)
  and the README.
- `cli/src/program.ts` declares every command and option; `cli/src/run.ts` runs one command and
  turns its outcome into an exit code: `0` done, `1` error, `130` cancelled by the person.
- A command asks only at a terminal, and only when `--no-interactive`/`--yes`/`-y` is absent and
  `config.interactive` is on (`--interactive`/`-i` asks even when it is off).
- `postinstall.mjs` offers the questions of the first run after a global install at a terminal; it
  does nothing in CI or without a terminal, and never fails an install.

## 2. Options and commands contract (`cli/src/program.ts`)

Options: `--owner --repo --path --output --layoutconfig --layouts-dir --push --home --search --provider --model --project-name --interactive -i --no-interactive --yes -y --version -v --help -h`. Commands: `setup`, `config` (`show`, `path`, `keys`, `get`, `set`, `clear`, `languages`, `language`), `ai`, `document` (`document:repo`, `document:file`, `document:folder`), `chat`, `provider`, `models`, `deploy`, `pages` (`deploy`, `actions`), `password`, `docs`, `info`, `doctor`, `mcp` (`start`), `version`, `update`, `help`. The program is the authoritative inventory; a unit test keeps the documented command list equal to it.

| Invocation | Result | Automated by |
|---|---|---|
| _(no args)_, nobody can answer | starting site in `gitpagedocs/`, official layouts, no repository | cli-smoke + baseline |
| `--layoutconfig` | local layouts in `gitpagelayouts/` (or `--layouts-dir`) | unit tests |
| `--owner O --repo R` | the site names `https://O.github.io/R/` as its address | unit tests |
| `--push --owner O --repo R --path docs` | site written, workflow written, commit, push, Pages set to Actions; served under `docs/` | unit tests (real git, local origin) |
| `--home` | static distribution in `gitpagedocshome/`, repository search off | unit tests |
| `--search true\|false` | repository search of the home; refused without `--home` and for another value | flag-contract |
| `--build`, `--serve`, `--full`, `--ai`, `--pages-actions`, `--user`, `init`, `providers` | refused: unknown option or command, exit code 1 | flag-contract |
| `--help` | lists every option, command and subcommand | flag-contract |

## 3. Generated artifacts (`node cli/index.mjs`)

- `gitpagedocs/config.json` contains `site` and `versionControl`; language bundles hold generated UI strings, while legacy inline strings remain readable.
- `site.languages` in `gitpagedocs/config.json` (`{ "en": true, "pt": true, "es": true }`) + `gitpagedocs/langs/<lang>.json` (`langmenu` + `translations` per language; `cli/contracts/languages.mjs`, `cli/contracts/langs-paths.mjs`).
- `gitpagedocs/icon.svg`.
- Per version in `DOC_VERSIONS` (`cli/contracts/doc-versions.mjs`; currently `0.0.13`, `0.0.12`, `0.0.11`, `0.0.10`, `0.0.9`, newest first):
  `gitpagedocs/docs/versions/<v>/config.json` contains `routesMd`, `routesHtml`, `routesSourceViewer`, `routesVideo`, `routesAudio`, `routesPdf` and corresponding `menusHeader*`. `pages[].blocks` adds ordered, repeated MD/HTML/video/audio/PDF references without replacing legacy routes. Localized Markdown and the HTML demo come from `cli/content/`; the included English PDF is copied unchanged.
- The source-viewer route points at the GitHub tree URL (`sourceViewerPath`), so no HTML snapshot is generated any more; the byte-stable contract covers `config.json` + `langs/*.json` only.
- Deterministic configuration and language bundles are checked against the approved `baseline.snapshot.json`. Intentional default changes require regeneration, review and baseline refresh; existing user-authored documents are preserved by the normal output policy.
- The catalog contains 254 entries: 64 original themes, 20 standalone animated presets and 85 dark/light parallax pairs, including the 25 2027-inspired families and the 40 of the Horizon collection. JSON v2 sources expand into official templates and package-local CLI data. Native pairing metadata, background limits, pause controls and icon/text overrides have public tests.

## 4. Human-facing report lines (`cli/src/flows/`)

- Starting site: `Site written to <docsFolder>/ (config.json, langs/, docs/, icon.svg).`; with local layouts `Layouts written to <layoutsFolder>/.`; when files were replaced, `Copy of what was replaced: <folder>`.
- AI documentation: `Documenting <project> with <provider> · <model>.`, one `Note:` line per page that was cut, left out or not translated, then `Documentation <version> written to <docsFolder>/: <n> pages in <languages>.`
- Publication: `Publishing <docsFolder>/ to <owner>/<repo>.`, `Committed and pushed to <branch>.` (or `Nothing new to commit: <branch> was pushed as it is.`), `Site: <address>` and the address of the Actions runs.
- Errors go to stderr as `Error: <message>`; a key echoed by a provider is removed first.
- Coverage: unit tests of the commands assert these lines through an in-memory output.

## 5. Publication side effects (`cli/src/publish/`)

- Needs a repository: `--owner` and `--repo`, else the `origin` of the clone; without either the command stops. The origin has to be that repository on GitHub (an address of another host, a folder or another repository stops the command before anything is written); a clone without an origin gets `https://github.com/<owner>/<repo>.git`. Writes `.github/workflows/gitpagedocs-pages.yml`, runs `git add` on the documentation folder, the workflow, the layouts folder and the folders declaration when they exist, commits `docs: publish the documentation site`, runs `git push -u origin <branch>`, then sets Pages to GitHub Actions through `gh` when it is installed and signed in (a failure there is reported as advice, not as an error).
- Unit tests run it with the real `git` against a local bare origin. **A push to GitHub is not run in automated smoke** (network); it is verified per release.

## 6. `--home` distribution (`cli/src/commands/home.ts`)

- Requires a buildable viewer runtime/source checkout. Writes the starting site, runs `next build` with `GITHUB_ACTIONS=true`, copies the static output and the documentation into `<outputDir>/` (a folder inside the project), and writes `.env`, `Dockerfile`, `README.md` and `.nojekyll`. A folder holding files that are not an earlier home is replaced only after confirmation, or with `config.overwrite`.
- **The build is not run in automated smoke** (full build). The files written around it have unit tests.

## 7. Config loading contract (frontend — `src/entities/docs/api/io/config-loader.ts`)

- `CONFIG_EXTENSIONS = [".json",".js",".ts"]`, base `gitpagedocs/config`, default `gitpagedocs/config.json`.
- JSON preserves UTF-8 and accepts a leading BOM; `.js/.ts` use dynamic `import(pathToFileURL)` where supported by the local loader. Remote/static clients load JSON rather than executing arbitrary configuration modules.

## 8. Deploy (`.github/workflows/gitpagedocs-pages.yml`)

- The repository workflow clones the runtime, copies `gitpagedocs/` and `gitpagelayouts/`, installs with a frozen lockfile, builds `frontend/` with the Pages environment, moves `frontend/out` to the artifact folder, adds `.nojekyll`, and uploads/deploys it. Generated target-repository workflows can use their configured project subpath.
- `next.config.ts` basePath logic (user-page vs project-page, `GITPAGEDOCS_PATH`, `GITPAGEDOCS_BASE_PATH`) must be preserved.

## 9. Validation commands (the regression wall)

```
pnpm run smoke:cli       # generated artifacts + schemas
pnpm run smoke:commands  # the commands of the real CLI, with isolated settings
pnpm run smoke:flags     # options and commands the CLI lists, and what it refuses
pnpm run smoke:core      # tools core self-test (config loader, caches, logger, filesystem)
pnpm run smoke:ai        # AI provider catalog / factory / streaming self-test
pnpm run smoke:secweb    # web crypto + encrypted vault self-test
pnpm run smoke:mcp       # MCP server self-test (22 tools, 7 resources)
pnpm run smoke:docs      # documentation automation self-test (managed regions)
pnpm run baseline:check  # byte-level config.json + langs contract
pnpm run smoke:all       # all of the above
```
<!-- gitpagedocs:audit-end -->
