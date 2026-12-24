# Git Page Docs

`gitpagedocs` is a CLI and runtime contract for repository documentation.

It generates and maintains a `gitpagedocs/` folder with config and versioned markdown files.
It does **not** generate `index.html` or `index.js` there: the site that shows these files is built by the workflow of GitHub Pages, or with `--home`.

## Table of Contents

- [Project Architecture (Monorepo)](#project-architecture-monorepo)
- [UI Icon Policy](#ui-icon-policy)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Layout Strategy](#layout-strategy)
- [Use Official Site or Your Own GitHub Pages](#use-official-site-or-your-own-github-pages)
- [Self-Hosted GitHub Pages Setup](#self-hosted-github-pages-setup)
- [Generated Structure](#generated-structure)
- [Configuration Keys](#configuration-keys-layout-source)
- [Version selector visibility](#version-selector-visibility)
- [Named links for documentation versions](#named-links-for-documentation-versions)
- [Repository Search Behavior](#repository-search-behavior)
- [Compact config format](#compact-config-format)
- [Scripts](#scripts)
- [URL Routes and Query Parameters](#url-routes-and-query-parameters)
- [Video routes](#video-routes)
- [Media playback](#media-playback)
- [Authorized Routes](#authorized-routes)
- [CLI Options](#cli-options)
- [AI documentation](#ai-documentation)
- [Documentation password gate](#documentation-password-gate)
- [AI chat drawer (auto-lock)](#ai-chat-drawer-auto-lock)
- [Markdown page actions](#markdown-page-actions)
- [Configuration File Format](#configuration-file-format)
- [Languages and UI Strings](#languages-and-ui-strings)
- [Versioning and changelog](#versioning-and-changelog)
- [License](#license)

## Project Architecture (Monorepo)

`git-page-docs` is a **pnpm + turborepo monorepo**. Cross-surface services live in the shared `tools/` core. The frontend owns documentation loading and presentation; the CLI owns scaffolding and command workflows; the MCP server exposes shared services through its protocol.

```text
git-page-docs/
|-- frontend/     # Next.js 15 docs viewer (static export) — see frontend/README.md
|-- cli/          # The interactive CLI, published as the `gitpagedocs` npm bin
|-- mcp/          # Model Context Protocol server (@gitpagedocs/mcp)
|-- tools/        # @gitpagedocs/tools — the ONLY home for shared business logic
|-- gitpagedocs/  # User contract: config + versioned docs (kept stable)
|-- gitpagelayouts/ # Canonical layouts home: JSON + generated per-layout docs (layouts:sync)
|-- e2e/          # Playwright end-to-end specs
`-- tsconfig.base.json · turbo.json · pnpm-workspace.yaml · vitest.config.ts
```

| Area | Package | Responsibility |
| --- | --- | --- |
| **frontend/** | `@gitpagedocs/frontend` (private) | Next.js App Router viewer: versioned, multilingual documentation, 254 themes including 190 animated presets, the in-docs AI chat drawer and `/ai` console. Built from the repository root; the Pages environment exports `frontend/out/`. |
| **cli/** | `gitpagedocs` (`bin`) | Interactive CLI (`commander` + `@clack/prompts`) that writes the site in `gitpagedocs/`, documents a project with AI, publishes it with GitHub Pages and starts the MCP server. |
| **mcp/** | `@gitpagedocs/mcp` | MCP server (SDK 1.32): 22 tools + 7 resources for repository analysis and AI doc generation, all delegating to `tools/`. |
| **tools/** | `@gitpagedocs/tools` | Shared core: 14-provider AI system (registry/factory, no switch chains), session-only secrets and the browser's encrypted session vault (AES-256-GCM) + password gate, secret redaction, caches, config loader, filesystem + documentation services. Browser-safe subpath exports (`./ai`, `./crypto/web`, `./security/web`, …). |
| **gitpagedocs/** | — | The user-facing contract: `config.{json,js,ts}` and `docs/versions/**`. Never broken by refactors. |

### Security: session-only AI credentials

API keys are never saved on the computer, neither by the site nor by the CLI or the MCP server:

- **Site (`/ai` console and chat drawer)** — a **local password** derives (PBKDF2-HMAC-SHA-256) an AES-256-GCM key; keys stay encrypted in the memory of the page and are decrypted only for each request. **`site.aiChatAutoLockSeconds`** idle seconds (default 10) erase the key, the password and the conversation; with `site.aiChatEraseOnLock: false` the encrypted key stays in the tab and the chat drawer only asks for the password again. With `site.aiChatServer` no key reaches the browser — see [AI chat drawer (auto-lock)](#ai-chat-drawer-auto-lock).
- **CLI (`gitpagedocs`, `ai`, `document`, `chat`)** — the key is **never written to disk**. It is asked for in a **masked prompt** each time an AI command runs (or read from the provider's environment variable where nobody can answer), kept sealed in memory (AES-256-GCM under a random one-time key) for that run only and erased when the command ends. `.gitpagedocsconfig` stores settings only — see [The configuration file](#the-configuration-file-gitpagedocsconfig).
- **MCP** — keys are read from the server process environment when a provider call is built; they are never stored, and any key echoed by a provider is removed from the error returned to the client.
- **Transport** — every provider receives the key in a request header (Google Gemini through `x-goog-api-key`), never in the URL.

### Tooling

- **pnpm workspaces** + **turborepo** for builds/tests across packages
- Shared **`tsconfig.base.json`**; `pnpm run typecheck` covers cli / frontend / tools / mcp
- **Vitest** unit + integration (coverage on `tools/src`) and **Playwright** E2E (`e2e/`)
- A **smoke + byte-baseline** harness (`pnpm run smoke:all`) guards the contract of the CLI and of the generated site
- **GitHub Actions**: CI (`ci.yml`), GitHub Pages deploy (`gitpagedocs-pages.yml`), staging of the npm packages on version bump, published once a maintainer approves them (`npm-publish.yml`) and deprecation of the retired 1.1.x line (`npm-deprecate.yml`)

> The sections below document the published `gitpagedocs` CLI and its runtime contract. For frontend-specific development (the Next.js viewer), see [`frontend/README.md`](frontend/README.md).

## UI Icon Policy

Frontend controls, navigation actions, status buttons, and visual affordances use `react-icons`.
Do not hardcode emojis or decorative Unicode symbols in React components, CLI output, or generated docs references.

Use the existing icon resolver flow where configuration is supported:

- `ReactIconByTag` for configurable frontend icon tags.
- `ResolvedNavMenuIconConfig` and related resolvers for menu, sidebar, lock, audio, and chat controls.
- Direct `react-icons` imports only for local, typed fallback icons.

When an icon-only button already exposes its accessible name through `aria-label` or `title`, mark the rendered icon with `aria-hidden`.

## Prerequisites

- **Node.js** 22.12+ to develop this monorepo and to run the published CLI; the MCP server and the shared tools support Node.js 20+.
- **npm** / **npx** to install or run the published CLI
- **pnpm** 10 (`packageManager: pnpm@10.33.2`) to develop this monorepo

## Quick Start

Install the CLI globally, or run it one-off:

```bash
npm install -g @gitpagedocs/cli   # global install
gitpagedocs                       # then run anywhere (the bin is `gitpagedocs`)

# or, no install:
npx @gitpagedocs/cli
```

> `gitpagedocs` is published from the [`cli/`](cli/README.md) package of this monorepo. It writes data only (`config.json`, `langs/`, `docs/`, `icon.svg`); only `--home` builds the pages of the site.

In a terminal the command asks, in English, for what the command line leaves out: where the layouts come from, the GitHub owner and repository, whether an AI provider writes the documentation (and its key, which is never saved), the path the site is published under and whether to publish it now. The first run also asks where the configuration file is kept. `-y` (or `--no-interactive`) asks nothing.

Write the site with the official layouts (recommended default):

```bash
npx @gitpagedocs/cli
```

Write the site plus local layout templates:

```bash
npx @gitpagedocs/cli --layoutconfig
```

Write the site, create the Pages workflow, commit and push:

```bash
npx @gitpagedocs/cli --push --owner your-user --repo your-repository
```

Docs deploy at the repository root, e.g. `https://your-user.github.io/your-repository/v/0.0.22/?lang=en`.

Optional `--path` to serve docs in a subpath (e.g. `docs` or `git-page-docs`):

```bash
npx @gitpagedocs/cli --push --owner your-user --repo your-repository --path docs
```

Then docs are at `https://your-user.github.io/your-repository/docs/v/0.0.22/?lang=en`.

Document a project with AI and publish the result:

```bash
gitpagedocs ai                 # asks the provider, the languages, what to read and where to write
gitpagedocs document --push    # writes with the saved settings, then publishes
```

### Standalone home distribution (`npx @gitpagedocs/cli --home`)

From a buildable viewer checkout, generates a self-contained `gitpagedocshome/` folder with:

- Static export of the docs (ready for `npx serve .`)
- Pre-configured `.env`
- `Dockerfile` for container deployment
- `README.md` with usage instructions

The published CLI does not bundle the Next.js frontend. Use this mode from a source checkout with its dependencies installed; the command builds the viewer before copying its static export. `--output` names another folder inside the project, `--path` the path it is served under, and `--search true` makes its home the search of repositories instead of the documentation.

```bash
npx @gitpagedocs/cli --home
cd gitpagedocshome
npx serve .
```

Or with Docker:

```bash
cd gitpagedocshome
docker build -t gitpagedocshome .
docker run -p 3000:80 gitpagedocshome
```

## Layout Strategy

`gitpagedocs` supports two layout strategies:

### 1) Default mode (`npx @gitpagedocs/cli`)

- `gitpagedocs/config.json` is generated with official layout source enabled.
- Layouts/templates are loaded from the official repository URLs (the documented `gitpagelayouts/` home):
  - `https://github.com/Vidigal-code/git-page-docs/tree/main/gitpagelayouts`
  - A repository with its own `gitpagelayouts/`, or with another folder named in `gitpagedocsconfig`, shows its layouts instead.
- Every official layout is documented (palette, typography, usage) in [`gitpagelayouts/README.md`](gitpagelayouts/README.md).
- Best option if you want to focus only on writing docs.

### 2) Local layout mode (`npx @gitpagedocs/cli --layoutconfig`)

- Generates local files in `gitpagelayouts/**` (change the folder with `--layouts-dir <dir>`):
  - `config.json`
  - `templates/*.json`
- The generated `gitpagedocs/config.json` references that folder through `layoutsConfigPath` and `layoutsConfigPathTemplates`, so the viewer resolves it directly instead of probing.
- Official layout URLs are disabled in generated config.
- Best option if you want to create and maintain your own templates in your own repository.

### Fallback behavior

- Runtime keeps resilient fallback behavior if a layout/template source is unavailable.
- In local layout mode, the runtime prioritizes local repository layout sources and does not force official template URLs by default.

### Authoring the official catalog

All official layout configuration lives in [`gitpagelayouts/source/`](gitpagelayouts/source), a configuration kept in several small files: `config.json` names the others in `extends` and holds `fallbackLayoutIds`; `base.json` holds shared values, mode defaults and palette rules; and each `layouts/<family>.json` holds the layouts of one theme family, each entry combining catalog metadata with colors and optional overrides. A layout does not repeat another one: it names it by its id in `extends`, starts from what that layout changes and writes only what differs, and a text of `overrides` names a color of the palette (`{primary}`, or `{primary|0.5}` for a transparency). The dark and the light layout of a family share one description of their background that way.

Run `pnpm run layouts:sync` after editing these files. It regenerates [`gitpagelayouts/config.json`](gitpagelayouts/config.json), the one index every site reads, as well as `gitpagelayouts/templates/`, the per-layout guides in `gitpagelayouts/docs/`, the catalog README and the packaged animated preset data. The template format remains unchanged. Local CLI generation writes its catalog to `gitpagelayouts/config.json` alongside the editable templates.

## Use Official Site or Your Own GitHub Pages

You can choose either:

1. **Official viewer site**
   `https://vidigal-code.github.io/git-page-docs/`
2. **Self-hosted viewer** in your own GitHub repository using GitHub Pages.

This means your docs can run independently from the official domain when you publish your own site.

## Self-Hosted GitHub Pages Setup

### 1) Prepare your repository

```bash
npm install
npx @gitpagedocs/cli
```

Or, if you want local templates:

```bash
npx @gitpagedocs/cli --layoutconfig
```

### 2) Configure runtime URL (`site.rendering`)

Set `site.rendering` in `gitpagedocs/config.json` to your GitHub Pages URL:

```text
https://<your-user>.github.io/<your-repository>/
```

Example:

```text
https://octocat.github.io/my-docs/
```

### 3) Build and validate locally

These scripts belong to the GitPageDocs runtime checkout. Copy your documentation into its `gitpagedocs/` folder before running them. A documentation-only repository can use the generated Pages workflow, which obtains and builds the runtime in CI.

```bash
pnpm run lint
pnpm run build
pnpm start
```

`pnpm start` serves the site at `http://localhost:3000/git-page-docs/`, with the search of repositories as its home. Your documentation is at `/git-page-docs/v/<version>`.

### 4) Publish with GitHub Pages

- Push your repository to GitHub.
- Enable Pages for your repository (Settings -> Pages).
- Use the repository workflow to build/deploy static output.
- Optional one-command bootstrap:
  - `npx @gitpagedocs/cli --push --owner your-user --repo your-repository` — docs served at `https://<owner>.github.io/<repo>/` (base path uses the repo name so CSS/JS load correctly)
  - `npx @gitpagedocs/cli --push --owner your-user --repo your-repository --path docs` — docs at `https://<owner>.github.io/<repo>/docs/`; the site root redirects there
  - This creates `.github/workflows/gitpagedocs-pages.yml`, sets `site.rendering`, commits generated artifacts, and pushes to `origin`.
  - The generated workflow clones the official `git-page-docs` runtime in CI, injects your `gitpagedocs/` folder, builds, and deploys to your GitHub Pages URL. The home of the site is your documentation, and each version also has an address of its own (`/v/<version>/`).
  - The workflow trigger uses your current git branch automatically.
  - After push, CLI also attempts to switch repository Pages source to **GitHub Actions** using `gh api` (if GitHub CLI is available and authenticated).

With `GITHUB_ACTIONS=true`, the build writes the static files GitHub Pages serves. What its home shows is a choice of its own: see [Repository Search Behavior](#repository-search-behavior).

## Generated Structure

Default mode:

```text
gitpagedocs/
  config.json           # site.languages: { "en": true, "pt": true, "es": true } (enable/disable each language)
  langs/{en,pt,es}.json # UI strings per language (langmenu + translations)
  icon.svg
  docs/
    versions/
      <version>/          # one folder for each version the configuration lists
        config.json       # the pages, the menus and their order
        {en,pt,es}/
          md/*.md
          html/ mmd/ code/ downloads/ home/ links/
        en/audio/ en/pdfs/ # shared by the three languages
```

Local layout mode adds (at the repository root, next to `gitpagedocs/`):

```text
gitpagelayouts/
  config.json
  templates/*.json
```

## Configuration Keys (Layout Source)

Main layout source keys in `gitpagedocs/config.json`:

- `layoutsConfigPathOfficial`
- `layoutsConfigPathOfficialUrl`
- `layoutsConfigPathTemplatesOfficial`
- `layoutsConfigPath`
- `layoutsConfigPathTemplates`

Behavior:

- The layouts of the project come first: the folder named in `gitpagedocsconfig`, or else `gitpagelayouts/`.
- If `layoutsConfigPathOfficial=true`, a project without layouts of its own shows the official ones (or the ones at `layoutsConfigPathOfficialUrl`).
- If `layoutsConfigPathOfficial=false`, `layoutsConfigPath` is read before `gitpagelayouts/`, and a project without any of them is reported as having its layouts missing.
- When a file of the project's layouts is missing or broken, none of them is rendered: the official layouts are shown and a message names the file.

## Compact config format

`gitpagedocs/config.json` and each version config store every shared value once:

- `site.icons` holds the icons of the controls: `defaults` has the shared settings
  (`reactIcon`, `colorDark`, `colorLight`, `size`, `imgDark`, `imgLight`, `imgWidth`, `imgHeight`),
  and each icon entry sets its `tag` plus any difference (`null` removes a field):

  ```json
  "icons": {
    "defaults": { "reactIcon": true, "colorDark": "currentColor", "colorLight": "currentColor", "size": "22px" },
    "navMenuOpen": { "tag": "LuMenu" }
  }
  ```

- `routeDefaults` (version config) holds the route settings every route shares (title/description
  CSS, positions, visibility, margins, `blockLink`, `browseAll`); routes keep only their own values.

The viewer gives each icon and each route the shared values when it loads a config
(`@gitpagedocs/tools/config-format`); a value written on an icon or on a route wins over the shared one.
The flat `Icon*` keys of earlier releases are no longer read: a site that still has them shows a page that
names each outdated key with its current name.

## Version selector visibility

In the docs shell, the **version** dropdown is hidden when `versionControl.versions` resolves to **at most one unique** `id`:

- One entry, or multiple entries with the same `id`, shows **no** version selector (duplicate `id` rows are deduplicated; the first wins).
- Two or more **distinct** `id` values show the version selector.
- **Language** and **theme** selectors are separate and are not affected by version count.

## Named links for documentation versions

Each version entry can define `branch`, `release` and `commit` as arrays of `{ "name": "Display name", "url": "https://..." }`. Add as many links as needed to each category. `name` is the displayed text, including Unicode characters and accents, and the configured order is preserved. `projectLink` remains a single repository URL.

Merge the following historical `0.0.16` entry into `versionControl.versions` in `gitpagedocs/config.json`; retain your other versions and fields. The release and commit URLs refer to published project history. `develop` is only an example: replace `YOUR_OWNER`/`YOUR_REPOSITORY` and create or select that branch in your own repository before using its URL.

```json
{
  "id": "0.0.16",
  "path": "gitpagedocs/docs/versions/0.0.16/config.json",
  "branch": [
    {
      "name": "main",
      "url": "https://github.com/Vidigal-code/git-page-docs/tree/main"
    },
    {
      "name": "develop (example)",
      "url": "https://github.com/YOUR_OWNER/YOUR_REPOSITORY/tree/develop"
    }
  ],
  "release": [
    {
      "name": "v0.0.16",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.16"
    },
    {
      "name": "v0.0.15",
      "url": "https://github.com/Vidigal-code/git-page-docs/releases/tag/v0.0.15"
    }
  ],
  "commit": [
    {
      "name": "Guide • cd34292",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/cd342928a6650a664d27d68a0c7184557a9291fd"
    },
    {
      "name": "Filesystem • db0d756",
      "url": "https://github.com/Vidigal-code/git-page-docs/commit/db0d75677b81e965c03f8c6d9b4881fb1b7d96fa"
    }
  ]
}
```

An empty array hides that category. Legacy single URL strings still work, such as `"branch": "https://github.com/Vidigal-code/git-page-docs/tree/main"`; they use the translated category label. Named entries keep the author's label when the interface language changes. Leading/trailing whitespace is trimmed; blank names/URLs and malformed entries are ignored. Exact duplicate links within a category are shown once, preserving the first occurrence.

Use HTTP(S) URLs, preferably absolute URLs for external repositories. Safe relative links remain supported and resolve against the viewer's current page URL, not the Git repository root. Unsupported schemes such as `javascript:` or `data:` are omitted. Link validation does not check whether a branch, release or commit exists; keep those destinations current.

The version-links button opens a responsive dialog for the active documentation version, grouped into Branch, Release and Commit. Empty groups are omitted; when all three groups are empty there is no links button. Long lists scroll inside the dialog, and colors, borders and surfaces follow the selected theme. Use Tab/Shift+Tab and Enter to navigate links, or Escape/the close button to dismiss the dialog. Links are native anchors that open a new tab with `noopener noreferrer`; they do not change the selected documentation version. Configure the trigger's icon or image (reactIcon: false uses a configured image; without one, the icon remains) through `site.icons.versionLinks`, using the same appearance fields as the other header controls.

## Repository Search Behavior

`GITPAGEDOCS_REPOSITORY_SEARCH` says what the home of the site is:

- `true`: the search of repositories, as on the official site.
- `false`: the documentation of the project. The workflow the CLI writes builds your site this way, with an address for each version (`/v/<version>/`).
- Left out: a GitHub Pages build (`GITHUB_ACTIONS=true`) searches repositories, and any other build opens the documentation.

To try the search locally:

```env
GITPAGEDOCS_REPOSITORY_SEARCH=true
```

Version configs can render a GitHub-style source browser inside the docs through `routesSourceViewer` and `menusHeaderSourceViewer`. Each source viewer route uses `sourceViewer: true` and `sourceViewerPath`, for example `https://github.com/Vidigal-code/git-page-docs/tree/main`.

## Scripts

Run from the repository root with `pnpm run <script>` (`npm run` works too). They mirror the root `package.json`:

| Script | What it does |
| --- | --- |
| `gitpagedocs` | `node cli/index.mjs` — generate `gitpagedocs/` (`config.json`, `langs/<lang>.json`, versioned docs, `icon.svg`) |
| `gitpagedocs:home` | `node cli/index.mjs --home` — standalone `gitpagedocshome/` distribution (static site + .env + Dockerfile) |
| `dev` | `next dev frontend` with the repository-search home, at `http://localhost:3000/git-page-docs` (`GITPAGEDOCS_REPOSITORY_SEARCH=true`; `predev` copies `icon.svg`) |
| `dev:e2e` | `next dev frontend` opening the local docs directly — what Playwright runs against |
| `dev:e2e:guide` | `next dev frontend` in repository-search mode (build folder `frontend/.next-guide`) — the second Playwright server, for the introduction guide |
| `build` | generate `gitpagedocs/`, copy `icon.svg` to `frontend/public/` and run `next build frontend`; the Pages environment (`GITHUB_ACTIONS=true`) enables static export to `frontend/out/` |
| `start` | `next start frontend` with the repository-search home, at `http://localhost:3000/git-page-docs/` (`prestart` runs `build` in that mode first) |
| `lint` / `lint:src` | `eslint .` / frontend sources only |
| `typecheck` / `typecheck:strict-unused` | `tsc --noEmit` for root, frontend, tools and mcp / plus unused-symbol checks |
| `test:unit` / `test:cov` | Vitest suite / with coverage |
| `test:e2e` | Playwright E2E on two dev servers, `PORT` and `PORT + 1` (`PORT=3100 pnpm run test:e2e` when 3000 is busy) |
| `smoke:cli` · `smoke:commands` · `smoke:flags` · `smoke:core` · `smoke:ai` · `smoke:secweb` · `smoke:mcp` · `smoke:docs` | self-tests of the generated site, the CLI commands, its option contract, tools core, AI providers, web security, MCP server and docs automation |
| `smoke:all` / `test` / `test:ci` | every smoke suite (`smoke:all` and `test` also run `baseline:check`) |
| `baseline:create` / `baseline:check` | recreate / verify the byte-stable snapshot of the generated `config.json` + `langs/*.json` (and `site-baseline.json`) |
| `layouts:sync` | regenerate `gitpagelayouts/` (layout JSON + per-layout docs) |
| `turbo:build` · `turbo:lint` · `turbo:typecheck` · `turbo:test` | the same tasks through turborepo |
| `publish:all` | `pnpm -r publish --access public --no-git-checks` |
| `clean` | remove `frontend/.next/` |

## URL Routes and Query Parameters

All routes for accessing documentation files on the official site or self-hosted GitHub Pages.

### Path structure

| Pattern | Description |
|--------|-------------|
| `/` | Repository search home (when `repositorySearchHome=true`) |
| `/{owner}/{repo}/` | Docs for `owner/repo`, default version |
| `/{owner}/{repo}/v/{version}/` | Docs for `owner/repo`, specific version |
| `/v/{version}/` | Docs for the project’s own repo, specific version |

**Base URL (official site):** `https://vidigal-code.github.io/git-page-docs/`

### Query parameters

| Parameter | Values | Description |
|-----------|--------|-------------|
| `lang` | `en`, `pt`, `es` | UI and content language |
| `theme` | layout id (e.g. `aurora-dark`, `aurora-light`) | Active theme; always reflected in URL |
| `modetheme` | `dark`, `light` | Theme mode (legacy; `theme` takes precedence) |
| `version` | e.g. `0.0.22` | Version (alternative to path) |
| `menu` | `en`, `pt`, `es` | Language for path resolution (use with `id` or `name`) |
| `id` | route id (e.g. `1`, `2`) | Navigate to page by route id |
| `name` | slug (e.g. `getting-started`) | Navigate to page by filename slug |
| `mdfull` | `en`, `pt`, `es` | Markdown fullscreen mode |
| `htmlfull` | `en`, `pt`, `es` | HTML fullscreen mode for a `routesHtml` entry; the scaffold includes the localized DOOM example (route 29) |
| `file` | path (with `mdfull` or `htmlfull`) | File to show in fullscreen |
| `videofull` | `en`, `pt`, `es` | Video fullscreen mode |
| `audiofull` | `en`, `pt`, `es` | Audio fullscreen mode |
| `slug` | video/audio slug (with `videofull` or `audiofull`) | Video/audio identifier |
| `#heading-id` | anchor | Scroll to heading in markdown |

### Example URLs (git-page-docs, English)

Base URL used below:

```text
https://vidigal-code.github.io/git-page-docs
```

**Base docs paths**

- Repository search home:
  https://vidigal-code.github.io/git-page-docs/
- Repository default version:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/?lang=en
- Repository pinned version:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en
- Project version path without owner/repo:
  https://vidigal-code.github.io/git-page-docs/v/0.0.22/?lang=en
- Version through query parameter:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/?lang=en&version=0.0.22

**Markdown pages by route id**

- Getting Started (`id=1`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=1
- Project overview (`id=2`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=2
- Functionalities (`id=3`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=3
- GitHub issues and projects (`id=4`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=4
- Introduction to Git (`id=5`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=5
- Authorized routes (`id=6`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=6

**Markdown pages by slug (`name`)**

- Getting Started:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&name=getting-started
- Project overview:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&name=project-overview
- Functionalities:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&name=functionalities
- GitHub issues and projects:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&name=github-issues-projects
- Introduction to Git:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&name=git-introduction
- Authorized routes:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&name=authorized-routes

**Source viewer**

- Source viewer page inside the docs shell (`id=7`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=7
- Standalone source viewer root:
  https://vidigal-code.github.io/git-page-docs/source-viewer
- Standalone source viewer for this repository:
  https://vidigal-code.github.io/git-page-docs/source-viewer/Vidigal-code/git-page-docs/tree/main
- Standalone source viewer for a nested path:
  https://vidigal-code.github.io/git-page-docs/source-viewer/Vidigal-code/git-page-docs/tree/main/frontend/src
- The standalone viewer shows a back button beside the GitHub link (langmenu key `sourceViewerBackLabel`) that returns to the site root keeping the current look, e.g. `/?theme=skyline-dark&modetheme=dark`.

**Video pages** (`id=8` to `id=10` require sign-in; `id=11` is open to every visitor, see [Video routes](#video-routes))

- Interactive vs non-interactive modes (`id=8`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=8
- GitHub issues and projects video (`id=9`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=9
- Python tutor video (`id=10`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=10
- Git introduction video (`id=11`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=11

**Audio pages**

- Audio track (`id=12`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=12

**Fullscreen modes**

- Markdown fullscreen:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?mdfull=en&file=gitpagedocs/docs/versions/0.0.22/en/md/getting-started.md
- Video fullscreen by route id:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?videofull=en&id=8
- Video fullscreen by slug:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?videofull=en&slug=bdIJkGr2NV0
- Audio fullscreen by route id:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?audiofull=en&id=12
- Audio fullscreen by slug:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?audiofull=en&slug=0w80F8FffQ4

**Theme and heading selection**

- aurora-dark theme:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&theme=aurora-dark
- aurora-light theme:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&theme=aurora-light
- Legacy mode parameter:
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&modetheme=dark
- Scroll to a Markdown heading (`## Prerequisites` of Getting Started; the anchor is the lower-cased heading with spaces as `-`):
  https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=1#prerequisites

**Standalone app routes**

- AI console:
  https://vidigal-code.github.io/git-page-docs/ai
- Introduction guide:
  https://vidigal-code.github.io/git-page-docs/introduction-guide

The introduction guide is available in repository-search builds. Each wheel/trackpad gesture, keyboard step or vertical swipe advances or returns one chapter immediately, keeping the selected scene readable. Chapter-rail selections and back to top are immediate; back to top also focuses the hero. Short landscape viewports retain the stacked reading layout.

One header play/pause button controls guide effects and the selected theme's animated background together, including the fallback backdrop for legacy themes. Effects start enabled; pausing preserves the chapter and content, and reduced-motion preferences always take precedence. When the system reduces motion, the disabled control explains that preference. The hero is visible from the first render without animated blur or per-character stagger. Optional parallax uses small offsets and section reveals are brief; existing theme palettes are unchanged.

Expanding video, audio or HTML preserves the selected file and the same player or iframe instance when opening and closing. The viewer requests native fullscreen when available; Escape or browser controls close it and synchronize the URL. If fullscreen is unavailable or denied, the same content expands inside the page without a modal, with a close button and Escape handling within the expanded region. Markdown and PDF keep their existing viewing behavior.

## Video routes

Video pages come from `routesVideo` in the version config. Each route sets `video.videoType`
(`youtube`, `vimeo`, `mp4`, …) and `video.pathVideo` per language; for YouTube, `pathVideo` is the
video id. The viewer renders the route inside the docs shell, and `?videofull=<lang>&id=<route id>`
(or `&slug=<video id>`) opens it fullscreen.

The video routes of this repository are GitHub channel videos. Routes `id=8` to `id=10` carry the
demo `authorization` (`requireExternalAuth`) and stay hidden from the sidebar until the visitor signs
in with a configured provider. Route `id=11` has no `authorization`, so the **Video** menu section and
its video container are always visible. Videos are played only by the video container; markdown pages
do not embed them.

A video route that shares its `id` with a markdown route is shown on the same page. The *Introduction
to Git* page (`id=5`) uses this to show the test video in a video container **above** its markdown:
the version config has a `routesVideo` entry with `"id": 5` (no menu entry of its own) and the
markdown route sets a page order that puts the video first:

```json
{ "id": 5, "hierarchyPage": { "video": 0, "md": 1, sourceViewer: 2, "html": 3, "audio": 4 } }
```

Test video (GitHub channel, *A brief introduction to Git for beginners*):

[![A brief introduction to Git for beginners | GitHub](https://img.youtube.com/vi/r8jQ9hVA2qs/hqdefault.jpg)](https://www.youtube.com/watch?v=r8jQ9hVA2qs)

- Watch on YouTube: https://www.youtube.com/watch?v=r8jQ9hVA2qs
- Video route: https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=11
- Introduction to Git page (video above the markdown): https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?lang=en&menu=en&id=5
- Fullscreen: https://vidigal-code.github.io/git-page-docs/Vidigal-code/git-page-docs/v/0.0.22/?videofull=en&slug=r8jQ9hVA2qs

Route definition in `gitpagedocs/docs/versions/0.0.22/config.json`:

```json
{
  "routesVideo": [
    {
      "id": 11,
      "title": { "en": "A brief introduction to Git for beginners | GitHub" },
      "fullscreenEnabled": true,
      "video": {
        "videoType": { "en": "youtube", "pt": "youtube", "es": "youtube" },
        "pathVideo": { "en": "r8jQ9hVA2qs", "pt": "r8jQ9hVA2qs", "es": "r8jQ9hVA2qs" }
      }
    }
  ],
  "menusHeaderVideo": [
    { "id": 11, "en": { "title": "A brief introduction to Git for beginner...", "pathClick": "page:11" } }
  ]
}
```

## Media playback

Only one sound plays at a time. With `site.mediaExclusivePlayback` (default `true` in
`gitpagedocs/config.json`):

| Starts playing | Is paused |
| --- | --- |
| a route video | the header radio and audio tracks; narration stops |
| the header radio | route videos and audio tracks; narration stops |
| an audio track | route videos and the header radio; narration stops |
| native narration | route videos, the header radio and audio tracks |

How each video source is followed and paused:

| Source (`video.videoType`) | Detects play | Pauses |
| --- | --- | --- |
| `youtube` | official YouTube IFrame Player API (`enablejsapi=1`, state `PLAYING`) | `pauseVideo()` |
| `vimeo` | Vimeo player `postMessage` protocol (`play` event) | `pause` method |
| `mp4`, `webm`, `ogg`, … (native) | the element's `play` event | `pause()` |
| any other embed (`tiktok`, `instagram`, …) | focus moving into the player | reloads the embed |

Customizing:

- **Video with the picture only** — set `"muted": true` in a route's `video` object. The video starts
  without sound (YouTube `mute=1`, Vimeo `muted=1`, native `muted`) and stays out of the rule, so it
  can run while the radio or an audio track explains it:

  ```json
  {
    "id": 5,
    "video": {
      "videoType": { "en": "youtube" },
      "pathVideo": { "en": "r8jQ9hVA2qs" },
      "muted": true
    }
  }
  ```

- **No rule at all** — `"mediaExclusivePlayback": false` in `site` lets every player run freely (the
  radio and the audio tracks still pause each other, as before).

## Authorized Routes

Route authorization is configured per version in:

- `gitpagedocs/docs/versions/<version>/config.json`

Use the top-level `auth` section plus route-level `authorization`:

- `auth.accessKeys`: key ids and expected secrets
- `auth.rolesStorageKey`: localStorage key used to bootstrap roles
- `auth.providers`: external providers (`authjs`, `clerk`, `firebase`, `jwt`)
- `authorization.accessKeyId`: requires a configured key
- `authorization.requiredRoles`: requires matching roles
- `authorization.requireExternalAuth`: requires authenticated external provider
- `authorization.allowedProviders`: optional provider allow-list per route

Example:

```json
{
  "auth": {
    "accessKeys": {
      "docs-key": "open-gitpagedocs-docs"
    },
    "providers": [
      { "type": "authjs", "enabled": true, "sessionEndpoint": "/api/auth/session" },
      { "type": "jwt", "enabled": true, "tokenStorageKey": "git-page-docs:jwt-token" }
    ]
  },
  "routesMd": [
    {
      "id": 6,
      "path": {
        "en": "gitpagedocs/docs/versions/0.0.22/en/md/authorized-routes.md",
        "pt": "gitpagedocs/docs/versions/0.0.22/pt/md/authorized-routes.md",
        "es": "gitpagedocs/docs/versions/0.0.22/es/md/authorized-routes.md"
      },
      "authorization": {
        "accessKeyId": "docs-key",
        "requiredRoles": ["maintainer"],
        "requireExternalAuth": true,
        "allowedProviders": ["authjs", "jwt"]
      }
    }
  ]
}
```

## CLI Options

| Option | Description |
|--------|-------------|
| `--owner <owner>` | GitHub owner of the repository the site is published from (e.g. `Vidigal-code`) |
| `--repo <repo>` | GitHub repository (e.g. `git-page-docs`) |
| `--path <folder>` | Folder of the address the docs are published under (e.g. `docs`); without it the site is at the root of the project site |
| `--push` | Create the workflow, commit the documentation, push to `origin` and set GitHub Pages up |
| `--output <folder>` | Documentation folder inside the project (default: `gitpagedocs`, or `gitpagedocshome` with `--home`) |
| `--layoutconfig` | Generate local layout templates in `gitpagelayouts/` |
| `--layouts-dir <folder>` | Folder that holds local layouts (default: `gitpagelayouts`) |
| `--provider <name>` · `--model <name>` | AI provider and model of this run |
| `--project-name <name>` | Entry of `.gitpagedocsconfig` to use (default: the name of the folder) |
| `--home` | Standalone distribution in `gitpagedocshome/` (static site + .env + Dockerfile + README) |
| `--search true\|false` | With `--home`: its home is the search of repositories (`true`) or the documentation (`false`, the default) |
| `--interactive` / `-i` | Ask in a terminal even when `config.interactive` is off |
| `--no-interactive` / `--yes` / `-y` | Never prompt; use the options, the configuration and the defaults (implied without a terminal) |
| `--version` / `-v` · `--help` / `-h` | Print the version · show the commands and options |

The commands (`ai`, `document`, `chat`, `deploy`, `pages`, `config`, `password`, `setup`, `provider`, `models`, `info`, `doctor`, `docs`, `mcp`, `version`, `update`, `help`) are listed in [CLI commands](#cli-commands) and described in [`cli/README.md`](cli/README.md#commands). The options above are accepted before or after a command.

With `--home`, output is `gitpagedocshome/` (or the `--output` value). Otherwise, output remains `gitpagedocs/` (or the `--output` value, or `outputDir` of the configuration).

## AI documentation

Run:

```bash
npx @gitpagedocs/cli ai
```

`gitpagedocs ai` asks, one question at a time, and saves the answers as the settings of the project:

- the provider, from the shared catalog (`gitpagedocs provider` lists the 14 supported), and its model;
- the languages of the pages (`pt`, `en`, `es`): they are written in the first and translated to the others;
- what to read: folders and files of the project, GitHub folders (`https://github.com/<owner>/<repo>/tree/<branch>/<folder>`) or web pages;
- the folder of the site and what the AI should know about the documentation you want;
- the API key of the provider, in a masked prompt. It is asked again on every run and never saved.

`gitpagedocs document` writes again with the saved settings; `document repo`, `document file <path>` and `document folder <path>` (or `document:repo`, `document:file`, `document:folder`) document one scope instead of the saved paths, and `--push` publishes the result. `gitpagedocs chat [question]` talks to the same model in the terminal (`--system`, `--project`); see [`cli/README.md`](cli/README.md#gitpagedocs-chat).

**What is written is a complete site.** The model plans the pages from the sources, writes each page and translates it. The CLI then writes `config.json`, `langs/`, `icon.svg` and `docs/versions/<version>/` with the configuration of the version and one Markdown file per page and language, so the pages show up directly in the menu of the viewer. `<version>` is the version of the project (`package.json`), or `1.0.0`.

When the folder already holds documentation of the project, the run says what it replaces or removes and asks before starting; where nobody can answer it stops unless `config.overwrite` is `true`. What is replaced is copied first (`config.backup`), and earlier versions stay listed next to the new one (`config.versionControl`). The bundled starting documentation gives way without a question. The settings of the site, its texts (`langs/`), its icon and its layouts stay as they are: see [Writing a site again](cli/README.md#writing-a-site-again).

When the provider stops answering before the documentation is complete, the run names what is missing and asks whether to write it all the same; where nobody can answer, nothing is written.

### The configuration file (`.gitpagedocsconfig`)

Every setting of the CLI lives in one file, in the folder of the CLI in the home of the user:

- Windows: `C:\Users\<you>\.gitpagedocs\.gitpagedocsconfig`
- macOS: `/Users/<you>/.gitpagedocs/.gitpagedocsconfig`
- Linux: `/home/<you>/.gitpagedocs/.gitpagedocsconfig`

`gitpagedocs config path <folder>` keeps it in any other folder; `GITPAGEDOCS_CONFIG_DIR` names another folder of the CLI for one run; `gitpagedocs config clear` removes the file. `gitpagedocs config` changes every setting step by step. The structure, every key and the commands are in [Settings of the CLI](#settings-of-the-cli-gitpagedocsconfig):

```json
{
  "global": { "provider": "Anthropic (Claude)", "languages": ["pt", "en", "es"], "contextPrompt": "Write clear technical documentation for this project." },
  "projects": [
    { "project": "git-page-docs-example", "provider": "Anthropic (Claude)", "languages": ["pt", "en"], "paths": ["src"], "outputDir": "gitpagedocs/config.json" }
  ],
  "config": { "interactive": true, "autoUpdate": true, "versionControl": true, "backup": true, "overwrite": false }
}
```

**The API key is never in this file, nor anywhere else on disk.** Each run of an AI command gets the key for that run only:

- from a **masked prompt** (the input is not echoed) when a person is at the terminal;
- from the provider's environment variable where nobody can answer (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY` or `CLAUDE_API_KEY`, `GEMINI_API_KEY` or `GOOGLE_API_KEY`, … — the right choice for CI and pipes); at the prompt, Enter uses it;
- the key is sealed in memory with AES-256-GCM under a random one-time key, revealed only while a request is sent, and erased when the command ends;
- a key echoed by a provider in an error message is removed before the message is printed, and the log files never hold it.

For Ollama and other endpoints that need no key, set `baseUrl`.

## Documentation password gate

Add a viewer password gate to the documentation:

```bash
gitpagedocs password
```

It prompts for a password (type + confirm), writes a non-reversible **public key** to
`site.docsAccess` in `gitpagedocs/config.json`, and prints a **private key** to copy. The
scheme is double-hash: `privateKey = SHA256(password)`, `publicKey = SHA256(privateKey)` — the
password itself is never stored. When `docsAccess.enabled` is set, the viewer blocks the entire
documentation behind a full-page gate; visitors unlock with the **password OR the private key**
(verified against the public key). The unlock is cached in `localStorage`, and a lock icon in
the menu clears the cache to re-block. Leave `docsAccess.enabled` false (the default) to keep
the docs open.

This is a client-side viewing gate. Public repository files and static assets remain publicly accessible; use private hosting with server-side access control for confidential content.

## AI chat drawer (auto-lock)

The in-docs chat drawer keeps the provider key in an encrypted vault, unlocked with the local password, or leaves
the key on a server of yours. These `site` keys in `gitpagedocs/config.json` control it:

| Key | Default | Description |
| --- | --- | --- |
| `aiChatEnabled` | `true` (anything but `false`) | Shows the AI chat button in the sidebar and mounts the drawer |
| `aiChatAutoLockSeconds` | `10` | Idle seconds before the chat is erased, or locked with `aiChatEraseOnLock: false` (`60`, `100`, …; `0` disables; a non-numeric or negative value falls back to `10`) |
| `aiChatEraseOnLock` | `true` (anything but `false`) | The idle time erases every conversation, the attachments, the keys, the password and the chosen provider. The vault then lives only in the memory of the page, so a reload erases it too. The padlock only locks |
| `aiChatServer` | not set | Server of yours that answers the chat, so that no provider key reaches the browser — see [A server of your own with JWT](#a-server-of-your-own-with-jwt) |

Behavior:

- Any pointer, key, wheel or touch event inside the drawer counts as activity. Ten seconds before
  the limit, or halfway through a limit under twenty seconds, a **centered modal** shows a countdown
  in the selected language. One button keeps the session; the other, or the countdown reaching zero,
  ends it.
- The end of the idle time erases everything the chat keeps and says so. The time runs with the drawer closed too, only
  while there is a key or a conversation to erase, and stops while a reply is streaming. The `/ai`
  console follows the same rule.
- The **padlock** locks without erasing, whatever `aiChatEraseOnLock` says: the keys and the conversations
  are encrypted with the password, which the page forgets, and come back when it is typed. A locked chat
  is not erased by the idle time. **Reset password**, under the button of the password, erases everything
  for who forgot it.
- **Several conversations**: each one has a tab and a draft of its own, and goes on receiving its answer
  while another is read. The **history** lists them by day, in pages and with a search, and opens or deletes
  each one.
  It lasts for the session: in the memory of the page, or encrypted in the tab with
  `aiChatEraseOnLock: false`.
- **An AI per conversation**: the settings apply the provider and the model to every conversation or only
  to the current one. The **gear** of each tab and of each entry of the history changes the AI of that
  conversation at any time, or gives it back the one of all. The AI that answers receives the whole
  conversation, with what another one said. The composer shows which AI answers.
- With `aiChatEraseOnLock: false`, the idle time only drops the in-memory password: the keys and the
  conversations stay encrypted in the tab's `sessionStorage` until it closes, and the password gate is
  shown again. The `/ai` console does not lock then.
- No site can erase the Network tab of the developer tools, the browser history or what the provider
  already received.
- Answers are cleaned before they are shown: scripts, forms, frames and images are removed.
- The modal traps focus (Tab / Shift+Tab / Escape = cancel), hides everything behind it, follows
  the active theme (light or dark) and is responsive down to phone widths. Its strings come from
  `langmenu`: `aiChatAutoLockTitle`, `aiChatAutoLockDesc` (with `{seconds}`),
  `aiChatAutoLockConfirmBtn`, `aiChatAutoLockCancelBtn`, and the `aiChatAutoErase*` ones when
  the idle time erases.
- The provider/model picker is generated from the shared catalog (`gitpagedocs models <id>`). A
  stored model missing from that catalog is replaced by the provider default; the catalog does not verify live provider availability. Every
  option reads `Provider · Model` (`OpenAI · GPT-4o mini`, `Anthropic Claude · Sonnet 4.6`,
  `Google Gemini · 2.5 Flash`, `Ollama · Llama 3`); the provider name comes from `langmenu`
  (`aiChatProviderOpenAI`, `aiChatProviderClaude`, `aiChatProviderGemini`, `aiChatProviderOllama`) and
  the model name from the catalog. The picker is the same theme-aware dropdown as the language and
  theme selectors, so the open list is painted by the theme instead of the browser's native popup.
- Buttons on the primary colour use the derived `--primary-foreground` token (near-black text on a
  light primary such as `carbon-dark`'s white, white text on deep tones), and native controls follow
  the theme's derived `--color-scheme`; both are computed from the layout palette, so themes declare
  nothing new.
- The exclamation-mark button in the drawer header opens a **"How to use and risks"** tab, readable
  before any password exists: how the vault and the per-request decryption work, a step-by-step guide,
  every event of the flow and the risks that remain. Its text comes from the `langmenu` keys
  `aiChatInfo*` (one list item per line; `{seconds}` shows `aiChatAutoLockSeconds`).
- Transient provider errors (HTTP 408/425/429/500/502/503/504) are retried up to 3 times with
  backoff; a final failure is shown as a plain sentence ending with *Try again!*
  (`langmenu.aiChatRetryHint`), never as a bracketed status code.

### A server of your own with JWT

With `site.aiChatServer`, the chat talks to your server instead of the AI provider. The provider key stays on the server, nobody is asked for a key, and the reader is recognized by the login of your site.

```json
{
  "site": {
    "aiChatServer": {
      "url": "https://ai.example.com/v1",
      "loginUrl": "https://login.example.com"
    }
  }
}
```

| Key | What it does |
| --- | --- |
| `url` | Base address of the server; the chat posts to `<url>/chat/completions`. It must be `https`, or `http` on `localhost` |
| `model` | Model name sent to the server (default `default`); the server may ignore it |
| `loginUrl` | Page where the reader signs in, shown when the server answers 401 |
| `tokenEndpoint` | Address that answers `{ "token": "<JWT>" }` for the session cookie. The token is read for each question, sent as `Authorization: Bearer` and never stored |
| `tokenStorageKey` | Key of `sessionStorage` or `localStorage` where your login keeps the JWT. Any script of the page can read it: use it only when a cookie is not possible |

With only `url`, the JWT travels in a cookie your server created as `HttpOnly; Secure; SameSite=Lax`. No script can read it, so this is the recommended way. The cookie needs the site and the server under the same domain, such as `docs.example.com` and `ai.example.com`. When another address creates it, such as `login.example.com`, it also needs `Domain=example.com`. A site at `github.io` needs a custom domain for that, or `tokenStorageKey`.

The server of a visited repository is ignored: only the configuration of the published site itself is used. The inline HTML pages of a visited repository run isolated from this site, without its storage or the session of the reader. The HTML pages of the repository the site was built from are the site's own and are not isolated, even when the site reads that repository by its address: it reads them at the commit it was built from, not as the repository is at that moment. A configuration that is not valid is reported in the chat, which never goes back to asking for a key.

**What the server receives.** `POST <url>/chat/completions` with `{ "model", "messages", "stream": true }`, in the chat-completions format. The first message, with the role `system`, carries the text of the open page.

**What it answers.** A `text/event-stream` with the pieces of the answer:

```text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
```

`401` and `403` ask the reader to sign in. `408`, `425`, `429`, `500`, `502`, `503` and `504` are tried up to 3 times. Other statuses show an error.

**Example in Node.js**, with the `jose` library:

```js
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { json } from "node:stream/consumers";
import { pipeline } from "node:stream/promises";
import { jwtVerify } from "jose";

const SITE = "https://docs.example.com";
const MAX_BODY_BYTES = 10_000_000;
const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const tokenRules = { algorithms: ["HS256"], issuer: "https://login.example.com", audience: "docs-ai", requiredClaims: ["sub", "exp"] };

function readToken({ authorization = "", cookie = "" }) {
  return /^Bearer (.+)$/.exec(authorization)?.[1] ?? /(?:^|; )session=([^;]+)/.exec(cookie)?.[1] ?? "";
}

createServer(async (request, response) => {
  const answerWith = (status) => response.writeHead(status).end();
  if (request.headers.origin !== SITE) return answerWith(403);
  response.setHeader("Access-Control-Allow-Origin", SITE);
  response.setHeader("Access-Control-Allow-Credentials", "true");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.setHeader("Vary", "Origin");
  if (request.method === "OPTIONS") return answerWith(204);
  if (request.method !== "POST" || request.url !== "/v1/chat/completions") return answerWith(404);
  if (request.headers["content-type"] !== "application/json") return answerWith(415);
  if (!(Number(request.headers["content-length"]) <= MAX_BODY_BYTES)) return answerWith(413);

  const session = await jwtVerify(readToken(request.headers), secret, tokenRules).catch(() => null);
  if (!session) return answerWith(401);

  const body = await json(request).catch(() => null);
  if (!Array.isArray(body?.messages)) return answerWith(400);

  const reader = new AbortController();
  response.on("close", () => reader.abort());
  const answer = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: body.messages, stream: true, max_tokens: 1024 }),
    signal: reader.signal,
  }).catch(() => null);
  if (!answer?.ok) return answerWith(answer?.status === 429 ? 429 : 502);

  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  await pipeline(Readable.fromWeb(answer.body), response).catch(() => response.destroy());
}).listen(8080);
```

**Before publishing the server:**

1. Keep the provider key in an environment variable or a secret manager, never in the repository or in `config.json`.
2. Check the signature with a fixed algorithm, and the issuer, the audience and the expiration of the JWT. Prefer tokens that last minutes.
3. Accept only the address of your site in `Origin` and in CORS, never `*`, and only `application/json`.
4. Choose the model and the size of the answer on the server, and limit the size of the request and the questions of each person.
5. Do not return the errors of the provider, and do not record tokens or conversations.
6. Set a spending limit at the provider.

## Markdown page actions

Fenced blocks marked `mermaid` render diagrams in Markdown pages, focus mode and source-viewer previews. Diagrams follow the active light or dark mode, while invalid or oversized blocks remain readable as code. Add `accTitle` and `accDescr` for accessible diagrams. The generated Functionalities guide includes flowchart and sequence examples; copy and download preserve their original source.

Every markdown page shows, beside the fullscreen button, a **copy** button (puts the page's original
`.md` text on the clipboard) and a **download** button (saves it as `<file>.md`), for the language
being read. Labels come from `gitpagedocs/langs/<lang>.json`: `mdCopyLabel`, `mdCopiedLabel`,
`mdCopyErrorLabel`, `mdDownloadLabel`.

## Configuration File Format

Runtime supports three config file formats (in order of precedence):

- `gitpagedocs/config.json`
- `gitpagedocs/config.js` (CommonJS `module.exports` or ESM `export default`)
- `gitpagedocs/config.ts` (TypeScript; exports default object)

## Languages and UI Strings

The UI text is not part of `config.json`; it lives in one JSON file per language:

- `site.languages` in `gitpagedocs/config.json` — switches each language on (`true`) or off (`false`), in menu order: `{ "languages": { "en": true, "pt": true, "es": false } }`. A language set to `false` disappears from the language selector and its strings are not loaded, even when its docs exist.
- `gitpagedocs/langs/<lang>.json` — that language's `langmenu` (header, search, source viewer, audio player, AI chat, docs-access labels) and `translations` (`notFound`, `navigation`, `footer`).

To add a language, create `gitpagedocs/langs/<lang>.json` and add `"<lang>": true` to `site.languages`. Strings inlined in `site.langmenu` / `translations` still work: the `langs/` files win when both exist, and any missing key is backfilled from the current release baseline.

## Versioning and changelog

`0.0.1` is the first official stable release and the baseline every later version counts from. The
1.1.x line published before it (npm `1.1.44`–`1.1.71`) is deprecated on the registry and its GitHub
releases were removed. See [CHANGELOG.md](CHANGELOG.md) for what each release contains.

## License

ISC. See [repository](https://github.com/Vidigal-code/git-page-docs) for details.

<!-- gitpagedocs:start -->
### Supported AI providers (14)

| Provider | ID | Default model | Capabilities |
| --- | --- | --- | --- |
| OpenAI | `openai` | `gpt-4o-mini` | stream, vision |
| Anthropic | `anthropic` | `claude-opus-5-5` | stream, vision |
| Google Gemini | `gemini` | `gemini-2.5-flash` | stream, vision, audio |
| OpenRouter | `openrouter` | `openai/gpt-4o-mini` | stream, vision |
| Ollama (local) | `ollama` | `llama3` | stream, vision |
| Azure OpenAI | `azure-openai` | `gpt-4o-mini` | stream, vision |
| Mistral | `mistral` | `mistral-large-latest` | stream |
| DeepSeek | `deepseek` | `deepseek-chat` | stream |
| Cohere | `cohere` | `command-r-plus` | stream |
| Groq | `groq` | `llama-3.3-70b-versatile` | stream |
| xAI Grok | `xai` | `grok-2-latest` | stream, vision |
| Together AI | `together` | `meta-llama/Llama-3.3-70B-Instruct-Turbo` | stream |
| Fireworks AI | `fireworks` | `accounts/fireworks/models/llama-v3p3-70b-instruct` | stream |
| Perplexity | `perplexity` | `sonar` | stream |

### CLI commands

- `gitpagedocs [options]` — write the site in the current folder (`config.json`, `langs/`, `docs/`, `icon.svg`); a terminal is asked for the layouts, the repository, the AI provider and where to publish
- `gitpagedocs setup` — ask the questions of the first run again: where `.gitpagedocsconfig` is kept and the defaults of every project
- `gitpagedocs config` — change every setting step by step in a terminal; print the configuration where nobody can answer
- `gitpagedocs config show | path [folder] | keys | get <key> | set <key> <value> | clear` — read, move, change or remove the configuration file (`global.*`, `project.*` and `config.*` keys)
- `gitpagedocs config languages | language [name] <on|off|path|add|remove> [file]` — list or change the languages registered in the site configuration
- `gitpagedocs ai` — set up the AI documentation of the project question by question, write it, and publish it when you say so
- `gitpagedocs document [repo|file|folder] [path]` — write the documentation with AI from the saved settings (also `document:repo`, `document:file` and `document:folder`); `--push` publishes it
- `gitpagedocs context` — write the JSON context again: the whole documentation of each language in one file (`<language>/jsoncontext/`), to hand to a model; writing the site does it too
- `gitpagedocs chat [question]` — talk to a model: one answer with a question or piped text, a conversation without (`--system`, `--project`)
- `gitpagedocs provider [id]` — list the AI providers, or show what one of them offers
- `gitpagedocs models [provider]` — list the models of one provider, or of all of them
- `gitpagedocs deploy | pages | pages deploy` — publish the documentation with GitHub Pages: write the workflow, commit, push and set Pages up
- `gitpagedocs pages actions` — set GitHub Pages of the repository to be built by GitHub Actions, and nothing else
- `gitpagedocs password` — make the site ask for a password before it shows the documentation (writes the public key to `config.json`)
- `gitpagedocs docs` — write the managed regions of README, CONTRIBUTING and SECURITY again
- `gitpagedocs info [topic] [--json]` — describe what the CLI does and how this project is set up
- `gitpagedocs doctor` — check what the CLI needs on this machine and in this project
- `gitpagedocs mcp start` — start the MCP server of the project over stdio (`mcp` alone does the same)
- `gitpagedocs version` — print the version (also `--version` and `-v`)
- `gitpagedocs update` — tell whether a newer version was published and how to install it
- `gitpagedocs help [command]` — show the commands and options, or the ones of one command (also `--help` and `-h`); nothing is generated

### User references

The generated documentation has focused references plus complete configuration recipes, migration/compatibility, troubleshooting, contributing/testing, document-guide configuration, container options, the documentation studio, narrow/foldable layouts and HTML-container guides. All pages are available in English, Portuguese and Spanish; Markdown filenames stay in English while titles and content preserve UTF-8 accents and special characters.
The scaffold registers documentation versions 0.0.60, 0.0.59, 0.0.58, 0.0.57, 0.0.56, 0.0.55, 0.0.54, 0.0.53, 0.0.52, 0.0.51, 0.0.50, 0.0.49, 0.0.48, 0.0.47, 0.0.46, 0.0.45, 0.0.44, 0.0.43, 0.0.42, 0.0.41, 0.0.40, 0.0.39, 0.0.38, 0.0.37, 0.0.36, 0.0.35, 0.0.34, 0.0.33, 0.0.32, 0.0.31, 0.0.30, 0.0.29, 0.0.28, 0.0.27, 0.0.26, 0.0.25, 0.0.24, 0.0.23, 0.0.22, 0.0.21, 0.0.20, 0.0.19, 0.0.18, 0.0.17, 0.0.16, 0.0.15, 0.0.14, 0.0.13, 0.0.12, 0.0.11, 0.0.10 and 0.0.9 in descending order with the current examples; the npm package version is 0.0.60. Paths and version badges match each generated documentation version. Existing older version folders are preserved.

The scaffold has real nested sections: Guides → Configure your site / Read and explore / Automate and integrate → documents, plus Operations and development and Git/GitHub groups. Getting Started and Project overview remain the first destinations. Every parent section has its own localized Markdown overview: click its title to read it, or use the separate arrow to expand children. Breadcrumb ancestors such as Guides → Configure your site remain navigable. Recursive `submenus` can extend the hierarchy without a fixed depth limit; `site.nestedMenusEnabled: false` keeps every destination in a flat presentation.
With the navigation padlock unlocked, Previous and Next center the current destination inside the desktop sidebar or mobile drawer, within its scroll range. Opening, unlocking or resizing the menu also centers it. Manual scrolling is preserved between page changes; a locked menu preserves its position. Theme and language icon buttons fill mobile-menu rows with centered icons; desktop-header controls remain compact. The responsive-layout reference covers widths of 280, 320, 344, 390 and 768 CSS pixels and folding/orientation checks.
Repository search carries the selected theme and light/dark mode to the destination documentation when its catalog contains that theme. Otherwise the destination's configured default theme and mode apply.
Markdown supports GitHub-flavored tables, task lists, strikethrough and autolinks. Rendered HTML is sanitized before display to remove scripts, unsafe link schemes and executable attributes. Tables and code blocks scroll inside narrow containers; text, links, borders and surfaces use the selected theme.
Markdown uses a reading surface consistent with its surrounding card in documentation, focus mode, fullscreen and source-viewer previews. Text, links, muted text and inline code derive colors with at least 4.5:1 contrast across the 254 shipped themes.

Fenced code blocks with a supported language, such as JSON, use Shiki syntax highlighting. Token colors follow the active theme and remain readable against the code surface. Blocks without a language or with an unsupported language remain readable plain text; very large blocks may also remain plain text to keep the reader responsive. Copy and download keep the original Markdown.

Since 0.0.31, fenced blocks marked `mermaid` render diagrams in documentation pages, focus mode and source-viewer Markdown previews. The renderer loads only in the browser when needed and follows the active light or dark mode. Copy and download preserve the original Markdown.

Add `accTitle` and `accDescr` for accessible diagram titles and descriptions. The generated Functionalities guide includes flowchart and sequence examples in English, Portuguese and Spanish. Strict security disables click actions and callbacks; diagram declarations cannot relax protected settings or the limits of 50,000 source characters and 500 edges. Invalid, oversized or failed diagrams remain readable as source code.

Configure controls through `gitpagedocs/config.json` → `site.icons`. `languageSelector`, `themeSelector`, `versionSelector`, `focusMode`, `quickNavigation`, `pdfDownload`, `pdfOpenInNewTab`, `documentPrevious` and `documentNext` use icons by default. Set `reactIcon: false` independently to display text; `true` displays the icon. Customize `tag`, `size`, `colorDark` and `colorLight` per entry. Compact configs inherit omitted values from `icons.defaults`, so an omitted per-control `reactIcon` does not mean text mode. The Ctrl+K shortcut and accessible control names remain available.
Standalone pages apply official icon defaults from their first render while settings load or are unavailable. Loading documentation, opening a repository, search, the introduction guide, source viewer and not-found states keep accessible control names. Explicit text preferences remain effective after the configuration loads.
`versionSelector` uses `LuGitBranch` by default; `reactIcon: false` displays the selected version as text. It appears only when more than one documentation version is available, retains the selector's localized accessible name and shows the selected version in its tooltip.
Each `versionControl.versions` entry accepts `branch`, `release` and `commit` arrays of `{ name, url }`. Names support Unicode, preserve their configured order and remain unchanged when the interface language changes. Legacy URL strings use translated category labels; empty categories are hidden. HTTP(S) and safe relative URLs are supported, unsupported schemes and invalid entries are omitted, and exact duplicates within a category appear once. The responsive version-links dialog groups links by category, scrolls long lists internally, follows theme tokens and supports keyboard navigation and Escape. Native links open a new tab with `noopener noreferrer`; `site.icons.versionLinks` configures the trigger appearance. See Configuration for the historical 0.0.16 example and complete behavior.

`site.nestedMenusEnabled` selects recursive or flat navigation. Breadcrumbs use `routeGuide` with route > version defaults > site precedence and have 1rem of spacing above and below (16 CSS pixels at the default root font size). `site.focusMode.enabled` enables reading mode; `site.focusMode` controls copy, download, section navigation and document navigation independently.

Focus mode provides eight navigation buttons: first, previous, next and last document, plus first, previous, next and last section. Each navigation flag controls its group of four; document changes keep the reader open and restart at the first section.
Focus narration reads only the displayed section. Section/document changes and entering/leaving focus stop the previous speech; a new reading uses the visible content while retaining voice, speed and volume preferences. With `sectionNavigationEnabled: false`, the whole document is visible and narratable. Source copy/download still covers the complete document.

Documentation pages and the introduction guide use `site.backToTop: { enabled: true, minPageHeightViewports: 3 }` for their back-to-top arrow. It is available only on a scrollable page at least three viewport heights tall. Set `enabled: false` to hide it; the threshold accepts a finite number greater than 1 and otherwise defaults to 3.
Expanding video, audio or HTML preserves the selected file and the same player or iframe instance when opening and closing. The viewer requests native fullscreen when available; Escape or browser controls close it and synchronize the URL. If fullscreen is unavailable or denied, the same content expands inside the page without a modal, with a close button and Escape handling within the expanded region. Markdown and PDF keep their existing viewing behavior.
The introduction guide changes one chapter per wheel/trackpad gesture, keyboard step or vertical swipe. Chapter-rail selections and back to top are immediate; back to top also focuses the hero. One header play/pause control pauses the guide effects and theme background together without resetting the current chapter. Effects start enabled, while reduced-motion preferences always prevail; a disabled control explains the system preference. The hero is readable from first render, with optional small parallax offsets and brief section reveals; short landscape viewports keep the stacked reading layout.

Document-footer controls use `documentPrevious` (`LuChevronLeft`) and `documentNext` (`LuChevronRight`); either can use its translated text with `reactIcon: false`. The footer appears for multiple available menu destinations and disables unavailable directions. `site.activeNavigation` controls quick navigation and Ctrl+K separately.
`site.documentNavigation.position` in `gitpagedocs/config.json` accepts `left`, `center` or `right`; it defaults to `center` when omitted or invalid. Previous, Next and Back to top remain grouped in that order on desktop and mobile. The position setting does not change the arrow's `site.backToTop` visibility rules or the introduction-guide arrow. `enabled: false` leaves Previous and Next out, and `display` draws them as `icon` (the default) or `text`.

A link of a Markdown page can name another document by its file, as in `[Themes](themes.md#a-theme-of-your-own)`: the site leads it to the page that shows that file, in the language being read, and opens it in place, at the heading it names, with the page that was being read one step back in the browser. In another tab the same page opens by its address, and the link works in the repository as it is.

`site.accessibility.narration` configures native browser reading. Voices and offline availability depend on the browser and operating system. `site.mediaExclusivePlayback` coordinates narration, radio, audio and video so only one audible source plays by default.

See [the MCP reference](mcp/README.md) for installation, client configuration, all 22 tools, all 7 resources, provider variables and limits. Start with `gitpagedocs mcp start` from the target project; on a source checkout the direct entry is `node --import tsx mcp/src/bin.ts`.

### Animated themes

The catalog contains 254 themes: 64 original themes, 20 standalone animated backgrounds and 85 paired parallax families with dark and light variants (170 entries). Earlier themes retain their palettes and components. Particles use the native Web Animations API and layers use Motion parallax. Try `aurora-borealis-dark`/`aurora-borealis-light`, `firefly-grove-dark`/`firefly-grove-light`, or `ocean-depths-dark`/`ocean-depths-light`; the existing light/dark control switches within each pair. The 25 new 2027-inspired families include Opaline Fog, Chrome Ripple, Mycelium Threads, Warm Clay and Velvet Spectrum. Each pair shares `supportsLightAndDarkModesReference` in the catalog. All themes are available through the official catalog and local `--layoutconfig` generation. See [the complete catalog](gitpagelayouts/README.md) and the generated Themes and layouts guide in English, Portuguese and Spanish.

Customize `site.backgroundEffects` in `gitpagedocs/config.json`: `enabled: false` disables every background; `overrides` applies common settings; `themes[themeId]` applies theme-specific settings. Templates provide optional top-level `backgroundEffects`. Precedence is template → global overrides → per-theme overrides, while `layers` replaces the complete array. Adjust layer counts/colors, animation speed and pointer/scroll parallax without editing JavaScript. Reduced-motion preferences and a visitor pause control are supported; every new preset retains both protections.
`backgroundEffects.performance.mode` accepts `auto` or `full` through the same override hierarchy. Presets use `auto`: the whole background shares a budget of 8 visible particles at widths of at least 768 CSS pixels, or 4 below 768. Each nonempty layer retains at least one particle, so that minimum takes precedence when there are more layers than the budget. The remaining budget is allocated deterministically by layer count. `full` displays every configured particle. Explicit custom `layers` without a performance mode retain their counts with `full`; opt into `auto` to adapt them. Omitted particles stay mounted, hidden and paused for phase-preserving resizing. Colors, geometry, trajectories, blur/glow, speed and seed stay unchanged. Pointer, scroll and resize events share at most one pending animation-frame update for parallax; idle input does not start a polling loop.
Pause/resume sits beside the navigation lock in the documentation menu (expanded, collapsed and mobile), or in the search-page header. A manual pause survives menu and theme changes until Resume is selected. `site.backgroundEffects.overrides.accessibility.showPauseButton` defaults to `true`; `false` hides only the control. Configure `site.icons.backgroundAnimationPause` (`FiPause`) and `backgroundAnimationResume` (`FiPlay`) with `reactIcon`, `tag`, `size`, `colorDark` and `colorLight`. Defaults are icons, 22px and `currentColor`; `reactIcon: false` shows localized text. Use the background master switch to disable the effect itself.

Preset sources live in `gitpagelayouts/source/layouts/`, one file per theme family, with metadata, colors and `overrides.backgroundEffects`. A background is described once for a family: its texts name the colors of the palette (`{primary}`), and the light layout names the dark one in `extends`, writing only what differs. `pnpm run layouts:sync` joins them into `gitpagelayouts/config.json`, expands templates and compiles the same presets into the CLI package; existing themes do not acquire an animation implicitly.

A theme can say more than its palette: its typeface and five sizes of text, the measures and the colors of the header, the footer, the cards, the buttons, the selects and the task boxes, the pace of the controls, how the containers enter (`animations.containers`: `rise`, `fade`, `slide` or `zoom`) and a movement written frame by frame (`frames`, 2 to 24 of them) for the containers or for a layer of the background. An option that repeats what the official templates say keeps the look the page has always had. See `themes.md` for every option.

### PDF documents

Read or download the [GitPageDocs project guide (PDF, English)](cli/content/assets/gitpagedocs-project-guide.pdf). The CLI includes this real PDF in each generated version under `en/pdfs/gitpagedocs-project-guide.pdf`; the example route points all three languages to the English document.

Configure `site.pdf` with `enabled`, `previewEnabled`, `downloadEnabled` and `openInNewTabEnabled` (all default to `true`). The version config uses `routesPdf`, `pdf.pathPdf` per language and `menusHeaderPdf` with `page:23` for the bundled example. Route-level preview/download/new-tab options go inside `pdf`; `hierarchyPage.pdf` and `hierarchyMenu.pdf` order the content and menu sections.

```json
{ "id": 23, "pdf": { "pathPdf": { "en": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf", "pt": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf", "es": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf" }, "previewEnabled": true, "downloadEnabled": true, "openInNewTabEnabled": true } }
```

On narrow and touch screens the site draws the pages of a PDF itself, at the width of the container. Elsewhere, and in new tabs, the native browser viewer shows it through validated `application/pdf` Blob URLs. Preview, download and new-tab actions all require CORS permission for external files. Opening a new tab does not navigate to the raw repository URL, so that server's Content-Type/Content-Disposition does not force a download. Browser PDF support and user preferences still apply. With preview disabled, the first download or new-tab action loads the PDF; cached bytes are reused. File/network errors and blocked pop-ups are reported without silently falling back to the raw URL.

PDF action icons are independent: `site.icons.pdfDownload` defaults to `LuDownload`, and `site.icons.pdfOpenInNewTab` defaults to `LuExternalLink`. For example, `"pdfDownload": { "reactIcon": false }` shows download text while the new-tab control remains an icon. The `site.pdf` and route `pdf` action flags control availability separately from appearance.

Next.js dev/build stages repository PDFs and supported native audio/video files from `gitpagedocs/` into public assets and respects the Pages subpath. Files outside that tree must already be in `frontend/public/` or available by HTTP(S). Remote repository routes resolve native media against the repository's raw-file URL. See the generated PDF documents and Paginated containers pages for complete examples.

### Multiple ordered content blocks

A version config can define `pages: [{ id: 39, blocks: [{ id: 'intro', type: 'md', routeId: 1 }, { id: 'repeat', type: 'md', routeId: 1 }] }]`. Use valid JSON with double quotes in the configuration. Block IDs are unique within a page; route references can repeat. The list order determines display order, independently of `hierarchyPage`. Supported types are `md`, `html`, `video`, `audio` and `pdf`; their sources and individual options remain in the corresponding `routes-*` arrays. Reference two route IDs pointing to the same file when two instances need different options.

The example at `gitpagedocs/docs/versions/0.0.10/config.json` and the current scaffold use one destination, `page:39`, containing three Markdown blocks, two HTML blocks, two videos, two audio tracks and three PDFs. See the generated Ordered content blocks guide for the complete JSON, access behavior and compatibility rules. Existing pages without this array retain their behavior.

Routes independently position their configured title and description through `layout.title` and `layout.description`: each accepts `placement: 'inside' | 'outside'` and `position: 'before' | 'after'`. Markdown always keeps configured labels outside its document while honoring before/after. Omitted layout preserves existing presentation. Existing visibility, alignment and CSS settings remain applicable.

### Paginated containers and Markdown markers

A Markdown, HTML, video, audio or PDF route can define `pagination.items: [{ routeId: 51 }, { routeId: 1 }]`, referencing routes of the same type in display order. Each container keeps an independent selection; item title/description language maps override the referenced route's metadata. Existing routes and ordered content blocks remain compatible. The bundled `page:50` demonstrates three Markdown files, two HTML pages, MP4/WebM video, two local WAV files and two PDFs.

`site.containerPagination` supplies shared defaults; route `pagination` overrides them. Defaults are enabled, bottom/right aligned, icon controls for first/previous/next/last, plus current/total count. Configure `alignment`, `placement`, `display`, `showCount`, individual `controls`, React Icons `icons`/`iconSize` and localized `labels`. Pagination also works in Markdown focus mode without closing it; Ctrl+K can open a container's available files. See `container-pagination.md` for complete options, access rules and examples.

`site.containerBackToTop` adds a button at the end of a container that returns to the top of a long page, beside the pagination of that container when it has one. It is off by default: turn it on for every container there, for one container with `backToTop` on its route in any route collection, or for a whole version through `routeDefaults`. Its options are `enabled`, `minPageHeightViewports` (a finite number greater than 1, 3 by default), `alignment`, `display` (`icon` or `text`), `icon` and `iconSize`; an option of the route wins over the same option of the site. A container in fullscreen does not show it. The same camelCase keys are read from `.json`, `.js`, `.ts`, `.xml`, `.txt` and `.ini` files, and the bundled `page:50` turns it on in its PDF container. See the Configuration guide for the options table.

`site.containerActions` sets what stands above every container (`copy`, `download`, `openAlone` and `fullscreen` under `controls`), its `alignment`, the React Icons it is drawn with (`icons`, `iconSize`); `actions` on a route sets it for one container, one option at a time. `site.containerButtons` sets where the buttons an author puts on a container stand (`enabled`, `alignment`, `placement`), and `buttons.items` on a route lists them: each has a `label`, an `icon` with its side, a `style` and leads to a page (`route`), to a heading (`anchor`) or to an address (`url`), opened in place, in the tab, in another tab or inside the page (`open`: `direct`, `sameTab`, `newTab`, `inPage`). See `container-options.md` for the tables, and for the options each type of container takes.

`site.headerControls` leaves any control out of the header, on every screen, by setting its name to `false`: `projectLink`, `versionLinks`, `info`, `preview`, `jsonContext`, `audioPlayer`, `quickNavigation`, `versionSelector`, `languageSelector`, `containerModeSelector`, `themeSelector` and `themeModeToggle`. A control that is left out keeps what it does: Ctrl+K still opens the quick navigation, an address still names the version, the language, the theme, its mode and the container style, and `?jsoncontext=` still shows the JSON context. Only the background music, which nothing else plays, stops with its button.

`routesMd[].routeGuideTags` selects safe HTML element types for the automatic Markdown guide. Official routes explicitly select h1, h2 and h3; omitted lists preserve h1–h6 compatibility, and an empty list disables automatic entries. `routeGuideBrand` enables automatic indexing; `routeGuideSpecificBrand` filters eligible element IDs. Labels use title, alt or visible text, limited to 96 characters plus an ellipsis. Unsupported tags are reported and skipped; selecting a tag never bypasses sanitization. See `route-guide.md` for configuration, examples, stable IDs and collapsed details.
`routesMd[].markdownMarkers.items` marks arbitrary visible Markdown text or elements using exactly one of `text` or `selector`, with a unique `id`, optional one-based `occurrence`, localized `label` and theme colors. Every valid marker highlights its target and adds an index link. `site.markdownMarkers` supplies shared enablement/styles; route and item options refine them. Explicit markers remain available with `routeGuideTags: []` or `routeGuideBrand: false` and keep their configured label when an automatic entry shares the target. Targets remain unique across repeated Markdown blocks, and source copy/download stays unchanged. See `markdown-markers.md` for translated examples and validation behavior.

### HTML containers and the DOOM example

The scaffold includes a local HTML demonstration whose outer documentation container supplies its title and description. The HTML itself contains only the externally hosted DOOM player, without duplicated prose or a custom load button. Game assets are not bundled. The wrapper is generated as `docs/versions/<version>/{en,pt,es}/html/doom.html`; the HTML containers guide explains sizing, external URLs and browser restrictions.

Keep both `routesHtml` and `menusHeaderHtml` in the version configuration. Menu paths must match the localized HTML paths; local HTML does not use a `page:29` alias. Merge this example with existing arrays:

```json
{
  "routesHtml": [{
    "id": 29,
    "title": { "en": "DOOM: HTML example", "pt": "DOOM: exemplo HTML", "es": "DOOM: ejemplo HTML" },
    "description": { "en": "Load an interactive HTML demo", "pt": "Carregue uma demonstração HTML interativa", "es": "Carga una demostración HTML interactiva" },
    "titleIsVisible": true, "descriptionIsVisible": true, "container": "full",
    "path": { "en": "gitpagedocs/docs/versions/0.0.60/en/html/doom.html", "pt": "gitpagedocs/docs/versions/0.0.60/pt/html/doom.html", "es": "gitpagedocs/docs/versions/0.0.60/es/html/doom.html" }
  }],
  "menusHeaderHtml": [{
    "id": 29,
    "en": { "title": "DOOM: HTML example", "pathClick": "gitpagedocs/docs/versions/0.0.60/en/html/doom.html" },
    "pt": { "title": "DOOM: exemplo HTML", "pathClick": "gitpagedocs/docs/versions/0.0.60/pt/html/doom.html" },
    "es": { "title": "DOOM: ejemplo HTML", "pathClick": "gitpagedocs/docs/versions/0.0.60/es/html/doom.html" }
  }]
}
```

Select the HTML menu entry: the SDK loads when the page opens, and the native Play control starts the game. Internet access and a compatible browser are required. Bootstrap failures display an error asking you to reload the page. Only publish trusted HTML: the existing iframe permits scripts and same-origin content. Test keyboard access, mobile layout and the actual deployed Pages URL; external availability and framing policies remain controlled by the provider.

### Mermaid diagrams and scenarios

A `routesMmd` route shows a Mermaid diagram in its own container, opened whole and centered with a margin around it, with zoom from 25% to 800% (buttons, a typed percentage, Ctrl/⌘ + wheel), pan (drag, arrow keys), source view, copy, and `.mmd` / SVG download. Its colors follow the active theme. Point `path` to a `.mmd` file for a plain diagram, or to a scenario file (`.json`, `.js`, `.mjs`, `.ts`, `.txt` or `.ini`) to add a player with play, pause, step, restart and speed, plus success and failure paths. Script files are read as data and never executed.

```json
{
  "hierarchyPage": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 },
  "hierarchyMenu": { "md": 0, "sourceViewer": 1, "html": 2, "video": 3, "audio": 4, "pdf": 5, "mmd": 6 },
  "routesMmd": [
    { "id": 70, "path": { "en": "gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid.mmd", "pt": "gitpagedocs/docs/versions/0.0.60/pt/mmd/mermaid.mmd", "es": "gitpagedocs/docs/versions/0.0.60/es/mmd/mermaid.mmd" } },
    { "id": 71, "path": { "en": "gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid-config.json", "pt": "gitpagedocs/docs/versions/0.0.60/pt/mmd/mermaid-config.json", "es": "gitpagedocs/docs/versions/0.0.60/es/mmd/mermaid-config.json" } }
  ],
  "menusHeaderMmd": [
    { "id": 70, "en": { "title": "Diagram", "pathClick": "page:70" }, "pt": { "title": "Diagrama", "pathClick": "page:70" }, "es": { "title": "Diagrama", "pathClick": "page:70" } }
  ]
}
```

A scenario file names the diagram and the steps of each scenario by the node ids and connections written in the diagram source:

```json
{
  "title": "Checkout",
  "diagram": "mermaid-checkout.mmd",
  "playback": { "stepDurationMs": 1600, "speeds": [0.5, 1, 1.5, 2], "defaultSpeed": 1, "autoPlay": false, "loop": false },
  "scenarios": [
    { "id": "paid", "title": "Order paid", "outcome": "success", "steps": [
      { "title": "Cart", "nodes": ["cart"], "status": "active" },
      { "title": "Approved", "nodes": ["approved"], "edges": ["charge->approved"], "status": "success" }
    ] },
    { "id": "declined", "title": "Payment declined", "outcome": "failure", "steps": [
      { "title": "Declined", "nodes": ["declined"], "edges": ["approved->declined"], "status": "failure", "durationMs": 2400 }
    ] }
  ],
  "details": {
    "charge": "The card goes to the payment provider.",
    "approved": { "title": "Answer of the provider", "text": "Approved: the order is created." }
  }
}
```

A node named in `details` gets a question mark on its corner: a click, a touch or Enter opens a dialog in the middle of the window with the title and the text of that node, closed by its X, by Escape or by a click outside. A detail is a text, or a `title` with its `text`.

`outcome` is `success`, `failure` or `neutral`; a step `status` is `active`, `success`, `failure` or `warning`. Use `source` instead of `diagram` to write the diagram inside the file. Values outside the accepted ranges are reported in the container instead of being applied silently.

With `"editable": true` in a `routesMmd` route, the container gets an edit button: the reader changes the direction, adds, renames, colors, duplicates and removes blocks (twelve shapes), connections (five line styles, with text, reversible) and groups, undoes and redoes every change, edits the Mermaid source directly, or starts a new diagram, and downloads the result as a `.mmd` file ready for a route. A flowchart is edited in two modes: a form of fields, or drag and create on the diagram itself (drag a shape in to add a block, drag one block onto another to connect them, or onto an empty area to create a connected block; click a block, a group or a connection to edit it). Nothing is written to the site. The zoom controls sit inside the diagram area.

A fenced block marked `mermaid` or `mmd` inside any Markdown page is drawn as a diagram too, with the colors of the active layout and never wider than the page; its source stays available under it. The checkout example above is this diagram:

```mermaid
flowchart LR
  cart([Cart]) --> stock{Stock available?}
  stock -- yes --> charge[Charge the card]
  stock -- no --> unavailable[Show the unavailable message]
  charge --> approved{Payment approved?}
  approved -- yes --> order[Create the order]
  approved -- no --> declined[Show the declined message]
  order --> confirmed([Order confirmed])
```

| Example | Live | Source |
| --- | --- | --- |
| Plain diagram | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=70) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=70&only=mmd) | [mermaid.mmd](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid.mmd) |
| Scenarios in JSON | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=71) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=71&only=mmd) | [mermaid-config.json](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid-config.json) · [mermaid-checkout.mmd](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid-checkout.mmd) |
| Scenarios in JavaScript | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=72) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=72&only=mmd) | [mermaid-config.js](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid-config.js) |
| Scenarios in TypeScript | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=73) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=73&only=mmd) | [mermaid-config.ts](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid-config.ts) · [mermaid-login.mmd](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/mmd/mermaid-login.mmd) |
| Guide | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=45) | [mermaid.md](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/md/mermaid.md) |

### Code container

A `routesCode` route opens a program in a small development environment: the code with colors and line numbers, its input, its output, a Run button and a debugger that follows the program line by line with breakpoints, variables, the call stack and a note per step. Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go and C are known. The container follows the active layout and stacks in one column on small screens.

```json
{
  "routesCode": [
    { "id": 82, "path": { "en": "docs/en/code-sum-python.json" }, "title": { "en": "Sum in Python" }, "editable": true, "runner": { "url": "https://run.example.com/api/v2/execute", "timeoutMs": 10000 } }
  ],
  "menusHeaderCode": [{ "id": 82, "en": { "title": "Sum in Python", "pathClick": "page:82" } }]
}
```

`path` names a source file or a configuration written in `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` or `.ini`, with the same camelCase keys:

```json
{
  "title": "Sum from 1 to n in Python",
  "file": "code-sum.py",
  "input": "3\n",
  "output": "6\n",
  "debug": {
    "breakpoints": [5],
    "stepDurationMs": 1200,
    "steps": [{ "line": 5, "variables": { "n": 3, "total": 6 }, "stack": ["main"], "output": "6\n", "note": "The total is printed." }]
  }
}
```

JavaScript runs in the reader's browser, in a worker that is ended after `runner.timeoutMs`. The other languages run on the service named by `runner.url`, which receives the request of the Piston execution engine (`{ language, version, files, stdin }`); without one, the program, its expected output and its steps are still shown, and the play button beside Edit takes the steps straight to the last one. `editable` lets the reader change the program in the page, and `?only=code` opens the container on its own. The guide is in [code.md](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/code.md) and the nine examples start at [route 80](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=80).

### Downloads container

A `routesDownloads` route shows a title, a description and one card for each file to download: what the file is, its name, its size and a button that saves it. A file can have any format (`.txt`, `.zip`, `.rar`, `.png`, an installer) and a route lists one file or many. On a wide page the cards sit side by side, and the cards of a row that is not full grow to fill it (three files are two above and one below, as wide as both); without `columns`, the number of files decides how many cards a row has. On a narrow screen they stand one under the other, centered, each with a button as wide as the card, `pageSize` to a page (4 by default).

```json
{
  "routesDownloads": [
    { "id": 90, "path": { "en": "docs/en/downloads/downloads.json" }, "title": { "en": "Files to download" }, "titleIsVisible": true }
  ],
  "menusHeaderDownloads": [{ "id": 90, "en": { "title": "Downloads", "pathClick": "page:90" } }]
}
```

The `path` names a configuration (`.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` or `.ini`) kept in the `downloads` folder of each language, beside the files it lists:

```json
{
  "title": "Files to download",
  "columns": 2,
  "button": { "label": "Download", "icon": "FiDownload", "iconVisible": true, "width": "full" },
  "items": [
    { "title": "First steps", "description": "A short text.", "size": "1 KB", "file": "getting-started.txt" },
    { "title": "Starter kit", "file": "files/starter-kit.zip", "fileName": "my-kit.zip", "button": { "label": "Download the kit", "icon": "FiPackage", "lightCss": "background: #0f766e;", "darkCss": "background: #14b8a6;" } },
    { "title": "From another site", "url": "https://example.com/files/manual.rar" }
  ]
}
```

Each file has `file` (a path inside the folder of the configuration) or `url` (an `http` or `https` address). `button` at the top is the button of every file and each file changes what it needs: `label`, `icon`, `iconVisible`, `width` (`full` or `auto`), `css`, `lightCss` and `darkCss`. The button fetches the file and saves it with its name, so a text or a picture is saved instead of opened; a file on a site that does not allow that is opened in a new tab.

| Example | Page | Configuration |
| --- | --- | --- |
| `.json` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=90) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=90&only=downloads) | [downloads.json](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/downloads/downloads.json) |
| `.config.js` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=91) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=91&only=downloads) | [downloads.config.js](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/downloads/downloads.config.js) |
| `.config.ts` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=92) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=92&only=downloads) | [downloads.config.ts](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/downloads/downloads.config.ts) |
| `.xml` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=93) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=93&only=downloads) | [downloads.xml](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/downloads/downloads.xml) |
| Guide | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=47) | [downloads.md](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/md/downloads.md) |

### Links container

A `routesLinks` route shows a title, a description and one card for each link: what it leads to, its address and a button that follows it. A link opens in a new tab (`"target": "newTab"`, the default) or in place of the documentation (`"target": "sameTab"`); it is never framed. Only `http` and `https` addresses are accepted. The cards follow the same layout as the downloads ones: columns on a wide screen, one under the other and a page at a time on a narrow one.

```json
{
  "routesLinks": [
    { "id": 110, "path": { "en": "docs/en/links/links.json" }, "title": { "en": "Useful links" }, "titleIsVisible": true }
  ],
  "menusHeaderLinks": [{ "id": 110, "en": { "title": "Links", "pathClick": "page:110" } }]
}
```

The `path` names a configuration (`.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` or `.ini`) kept in the `links` folder of each language:

```json
{
  "title": "Useful links",
  "columns": 2,
  "target": "newTab",
  "items": [
    { "title": "Repository", "description": "The source code.", "url": "https://github.com/me/project" },
    { "title": "API reference", "url": "https://api.example.com/docs", "target": "sameTab", "button": { "label": "Go to the API", "icon": "FiArrowRight" } }
  ]
}
```

| Configuration | Example |
| --- | --- |
| `.json` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=110) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=110&only=links) |
| `.config.js` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=111) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=111&only=links) |
| `.config.ts` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=112) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=112&only=links) |
| `.xml` | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=113) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=113&only=links) |
| Guide | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=49) |

### Cover container

A `routesHome` route is the cover of a documentation: a short line, a title, a subtitle, an introduction, a command ready to copy, calls to action that open a page or an address, a video or an image and a row of highlights. Under them, `sections` adds as many parts as the cover needs, in the order they are written: a text, images, a video, links and cards that open a page or an address, each with its own CSS. A `video` or an `audio` is a file or an address of a platform (YouTube, Vimeo, Spotify, SoundCloud and others, or any player with `provider` set to `iframe`), and `motion` is `true`, `false` or an object with the effect, the pace and the distance of the entrance, for the cover and for each section. `navigation` adds a link back and a link forward with the look of the previous and next buttons of the documentation, each to a page or to an address. `align`, `mediaPosition` and `fullHeight` choose how the introduction is laid out. Everything it shows comes from one configuration file. The introduction is as tall as the screen, its parts fade and rise into place with a light entrance that respects the reduced-motion preference of the reader, and on a narrow screen the video opens in fullscreen as soon as it plays.

```json
{
  "routesHome": [{ "id": 100, "path": { "en": "docs/en/home/home.json" }, "title": { "en": "Cover" } }],
  "menusHeaderHome": [{ "id": 100, "en": { "title": "Cover", "pathClick": "page:100" } }]
}
```

The `path` names a configuration kept in the `home` folder of each language. It can be written in `.json`, `.xml`, `.config.js`, `.config.ts`, `.txt` or `.ini`; the cover of this documentation is a `home.json`:

```json
{
  "eyebrow": "Documentation",
  "title": "My project",
  "subtitle": "What the project does, in one line.",
  "introduction": "A paragraph that says what the reader finds in these pages.",
  "command": "npm install my-project",
  "actions": [
    { "label": "Open the documentation", "route": 1, "style": "primary", "icon": "FiBookOpen" },
    { "label": "See it on GitHub", "url": "https://github.com/me/my-project", "style": "secondary" }
  ],
  "video": { "file": "introduction.mp4", "poster": "introduction.jpg", "captions": "introduction.vtt" },
  "features": [{ "title": "Fast", "description": "Ready in one command.", "icon": "FiZap" }]
}
```

Every key is optional. An action has `route` (the id of a page, opened in the language, version and theme the reader is using) or `url` (an `http` or `https` address, opened in a new tab). `open` says how an action, a link of the navigation or a card opens: `direct` shows the page in place, as the previous and next buttons of the documentation do (the default for a `route`), `sameTab` loads the address in the tab and `newTab` opens a new tab (the default for a `url`). The video has `file` (a path inside the folder of the configuration) or `url`. `motion: false` shows the cover with no entrance, and `css`, `lightCss` and `darkCss` style the cover and each action. A value that is wrong is shown to the reader instead of being dropped.

| Example | Page | Configuration |
| --- | --- | --- |
| Cover | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=100) · [content only](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=100&only=home) | [home.json](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/home/home.json) |
| Guide | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=48) | [home.md](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/docs/versions/0.0.60/en/md/home.md) |

### Content-only links

Every container (Markdown, source viewer, HTML, video, audio, PDF, Mermaid, code, downloads, cover and links) has a link beside its fullscreen button that opens that content on its own in a new tab: no header, menu or footer around it, in the middle of the screen when it is shorter than the screen. An HTML page takes the whole screen instead, with nothing around it. The address can be shared; it is the page address plus `only=<type>`, where the type is `md`, `source-viewer`, `html`, `video`, `audio`, `pdf`, `mmd`, `code`, `downloads`, `home` or `links`. A page that has none of that content opens in the documentation as usual, and so does another page reached from a content opened on its own. Access rules still apply, and fullscreen keeps working as before.

| Content | Page | Content only |
| --- | --- | --- |
| Markdown | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=1) | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=1&only=md) |
| Source viewer | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=7) | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=7&only=source-viewer) |
| HTML | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=29) | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=29&only=html) |
| Video | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=5) | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=5&only=video) |
| Audio | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=12) | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=12&only=audio) |
| PDF | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=23) | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=23&only=pdf) |
| Mermaid | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=71) | [open](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?menu=en&id=71&only=mmd) |

### JSON context: the whole documentation in one file

Writing the site also writes, for each language, one JSON file with the whole documentation of the newest version, to hand to an AI model or to read with a program: the site and its settings, the layouts of the project, every menu and submenu with its id, and every page with its title, its address, what its files say and every address it names (links, pictures, videos, audios, PDFs and files to download). It is built from the files of the site, so it carries every page, whoever wrote them; `gitpagedocs context` writes it again after a change made by hand, and the documentation studio writes it into what it exports.

```text
gitpagedocs/docs/versions/<version>/<language>/jsoncontext/contextjsondocs.json
```

Add `jsoncontext=<file name>` to the address of a documentation and the site shows the file of the language the address names (`lang`, or else `menu`) as a browser shows a JSON file, its whole text and nothing else: [English](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?lang=en&jsoncontext=contextjsondocs.json) · [Português](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?lang=pt&jsoncontext=contextjsondocs.json) · [Español](https://vidigal-code.github.io/git-page-docs/vidigal-code/git-page-docs?lang=es&jsoncontext=contextjsondocs.json). With `jsoncontextview=page` the same file comes in a page of the site, with buttons to copy it, save it and open the stored file. The header also draws a button, the one with the exclamation mark, that opens the file of each language in a dialog over the page, to read it, copy it, save it or open the stored file; `site.headerControls.jsonContext` set to `false` leaves it out.

`site.jsonContext` sets the name of the file, the address its pages are linked from, the versions it is written for, how the site shows it (`view`), what it carries (`include`) and the kinds of content it describes (`contentTypes`). The file is open to everyone who reaches the site: a site that asks for a password gets none, a page with `authorization` is left out, and the settings are copied without anything that opens a door.

### Languages and translation files

`gitpagedocs/config.json` holds global settings only; every translated text lives in one file per language. `site.languages` registers each language under any name (`en`, `pt-BR`, `Portuguese`), turns it on or off and says where its file is: any folder, as `.json`, `.js`, `.mjs`, `.ts`, `.xml`, `.txt` or `.ini` (script files are read as data).

```json
{
  "site": {
    "defaultLanguage": "en",
    "languages": {
      "en": { "enabled": true, "path": "gitpagedocs/langs/en.json" },
      "pt": { "enabled": true, "path": "gitpagedocs/traducao/pt.ts" },
      "es": { "enabled": false, "path": "gitpagedocs/langs/es.js" }
    }
  }
}
```

A plain flag (`"en": true`) keeps working and reads `gitpagedocs/langs/<language>.json`. Each language file has `langmenu` (interface texts) and `translations`, and names every registered language for the language selector:

```json
{ "langmenu": { "en": "English", "pt": "Portuguese", "es": "Spanish", "backToTop": "Back to top" }, "translations": { "navigation": { "next": "Next" } } }
```

A language file can start from another language instead of repeating every text: `extends` names that language by its code, or a file by its path, and the file writes only the texts that change. `gitpagedocs/langs/pt-BR.json` below has every text of `pt` with one of them replaced:

```json
{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }
```

Examples: [config.json](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/config.json) · [en.json](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/langs/en.json) · [pt.json](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/langs/pt.json) · [es.json](https://github.com/Vidigal-code/git-page-docs/blob/main/gitpagedocs/langs/es.json).

### Update date format

Write `updateDate` of a version as an ISO date (`2026-12-06`, optionally `2026-12-06T14:30`). `versionControl.updateDateFormat` says how each language shows it; one version can override it with its own `updateDateFormat`. Tokens: `yyyy`, `yy`, `MMMM`, `MMM`, `MM`, `M`, `dd`, `d`, `HH`, `H`, `mm`, `ss`; text between single quotes is copied. Month names come out in the language. A value that is not an ISO date is shown as written.

```json
{
  "versionControl": {
    "updateDateFormat": { "pt": "dd/MM/yyyy", "en": "MMMM d, yyyy", "es": "d 'de' MMMM 'de' yyyy" },
    "versions": [{ "id": "0.0.60", "path": "gitpagedocs/docs/versions/0.0.60/config.json", "updateDate": "2026-12-06" }]
  }
}
```

### Settings of the CLI: `.gitpagedocsconfig`

Every setting of the CLI lives in one file, `.gitpagedocsconfig`. It starts in the folder of the CLI in the home of the user, `<home>/.gitpagedocs/`, on Windows, macOS and Linux (for example `C:\Users\you\.gitpagedocs\.gitpagedocsconfig`); `gitpagedocs config path <folder>` keeps it in any other folder. The first run in a terminal asks where to keep it and which defaults to set now or later, and `gitpagedocs setup` asks again. The file never holds an API key.

```json
{
  "global": {
    "provider": "Anthropic (Claude)",
    "languages": ["pt", "en", "es"],
    "contextPrompt": "Write clear technical documentation for this project."
  },
  "projects": [
    { "project": "my-api-project", "provider": "OpenAI", "paths": ["src", "tests"], "languages": ["pt", "en"], "outputDir": "docs/api/config.json" },
    { "project": "git-page-docs", "paths": ["https://github.com/Vidigal-code/git-page-docs/tree/main/cli", "https://github.com/Vidigal-code/git-page-docs/tree/main/tools"], "languages": ["pt", "en"], "outputDir": "gitpagedocs/config.json" }
  ],
  "config": {
    "interactive": true,
    "autoUpdate": true,
    "versionControl": true,
    "backup": true,
    "overwrite": false,
    "logging": { "enabled": true, "level": "info", "outputDir": "logs" },
    "documentation": { "format": "markdown", "includeExamples": true, "includeDependencies": true, "includeArchitecture": true, "includeApiReference": true },
    "ai": { "temperature": 0.3, "maxRetries": 3, "timeout": 120000 }
  }
}
```

- `global` holds what every project starts from. An entry of `projects` holds what one project changes; it is found by `project`, the name of the folder the command runs in (`--project-name` names another).
- `provider` is a name or an id of `gitpagedocs provider`; `model` and `baseUrl` (Ollama, Azure and other hosted endpoints) are optional.
- `paths` is what the AI reads: folders and files of the project, a GitHub folder (`https://github.com/<owner>/<repo>/tree/<branch>/<folder>`) or a web page. Left out, the whole project is read.
- `languages` are the languages of the pages (`pt`, `en`, `es`): they are written in the first one and translated to the others.
- `outputDir` is the folder of the site, or the path of its `config.json`; `publishPath` is the folder of the address it is published under, as in `https://<owner>.github.io/<repo>/docs/`.
- `config.interactive: false` stops the questions; `config.overwrite: true` replaces an existing documentation without asking; `config.backup` copies what a generation replaces to `<home>/.gitpagedocs/backups/` first; `config.versionControl` keeps the earlier versions of a generated documentation next to the new one; `config.autoUpdate` tells when a newer CLI was published.
- Writing a site again replaces its pages only: every setting of its `config.json` (the password included), the texts in `langs/`, the icon and the layouts stay. Delete a file to have it written anew.
- `config.logging` notes in a log file what a command wrote, published or changed, and why one failed (never a key); `config.documentation` says what the generated pages cover; `config.ai` holds the limits of the requests. `gitpagedocs config keys` lists every key.

```bash
gitpagedocs config                                        # every setting, step by step
gitpagedocs config show                                   # the file, and what a run in this folder uses
gitpagedocs config path                                   # where the file is
gitpagedocs config path ~/Documents/gitpagedocs           # keep the file in another folder
gitpagedocs config keys                                   # every setting with what it holds
gitpagedocs config set global.provider "Anthropic (Claude)"
gitpagedocs config set project.paths src,https://github.com/owner/repo/tree/main/docs
gitpagedocs config set project.outputDir docs/config.json  # folder of config.json, langs/ and the pages
gitpagedocs config set config.overwrite true
gitpagedocs config get project.languages
gitpagedocs config clear                                  # remove the file
gitpagedocs config languages                              # registered languages and their files
gitpagedocs config language Deutsch add                   # register a language and create its file
gitpagedocs config language pt path i18n/pt.ts            # point a language to another file
gitpagedocs config language es off                        # disable a language
gitpagedocs info                                          # everything the tool does and how this project is set up
gitpagedocs info commands --json                          # one topic, machine-readable
```

### Documentation in another folder: `gitpagedocsconfig`

https://vidigal-code.github.io/git-page-docs/ renders any repository that has the standard folders, `gitpagedocs/` (with `config.json`) and, for its own layouts, `gitpagelayouts/`. A repository that uses other names points to them in one file at its root: `gitpagedocsconfig.json`, `gitpagedocsconfig.xml`, `gitpagedocsconfig.js` or `gitpagedocsconfig.ts`. When there is more than one, the first in this order is used.

```json
{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }
```

```xml
<gitpagedocsconfig>
  <gitpagedocs>docs</gitpagedocs>
  <gitpagelayouts>layouts</gitpagelayouts>
</gitpagedocsconfig>
```

```js
// gitpagedocsconfig.js or gitpagedocsconfig.ts: read as data, never executed
export default { gitpagedocs: "docs", gitpagelayouts: "layouts" };
```

- `gitpagedocs` is the folder of `config.json`, `langs/` and the pages; left out, it is `gitpagedocs`.
- `gitpagelayouts` is the folder of the layouts `config.json` and `templates/`; left out, it is `gitpagelayouts`.
- The two are independent: rename both, only one, or neither. A project without layouts of its own shows the official ones.
- The layouts of the project are shown before the official ones. When one of their files is missing or broken, none is rendered: the [official layouts](https://github.com/Vidigal-code/git-page-docs/tree/main/gitpagelayouts) are shown and a message names the file.

| Documentation | Layouts | `gitpagedocsconfig.json` |
| --- | --- | --- |
| `gitpagedocs/config.json` | official, or `gitpagelayouts/` | not needed |
| `gitpagedocs/config.json` | `layouts/` | `{ "gitpagelayouts": "layouts" }` |
| `docs/config.json` | official, or `gitpagelayouts/` | `{ "gitpagedocs": "docs" }` |
| `docs/config.json` | `layouts/` | `{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }` |
| `gitpagedocs/docs/config.json` | official, or `gitpagelayouts/` | `{ "gitpagedocs": "gitpagedocs/docs" }` |

- Both are folders inside the repository, such as `docs` or `site/docs`. A path inside the documentation that starts with `gitpagedocs/` is read from the docs folder, whatever its name; any other path is read from the root of the repository. In a docs folder inside `gitpagedocs/`, such as `gitpagedocs/docs`, the paths can also say where the files really are.
- Without the file and without `gitpagedocs/config.json`, the site says that GitPageDocs is not installed. A file that cannot be used is reported with its problem.
- The CLI writes `gitpagedocsconfig.json` when the folders are set to other names, follows the file in every command and commits it on `gitpagedocs deploy`.
<!-- gitpagedocs:end -->
