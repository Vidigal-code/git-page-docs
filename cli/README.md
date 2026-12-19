# @gitpagedocs/cli

The **published npm package** of the [Git Page Docs](../README.md) monorepo (the command it installs is `gitpagedocs`). It scaffolds the `gitpagedocs/` docs contract, generates docs with AI, configures GitHub Pages, and runs the MCP server.

```bash
npm install -g @gitpagedocs/cli   # global (installs the `gitpagedocs` command)
gitpagedocs                       # generate gitpagedocs/ config (config-only)

# or one-off, no install:
npx @gitpagedocs/cli
```

> This package ships its TypeScript sources and runs them via `tsx`; it depends on the workspace packages `@gitpagedocs/tools` and `@gitpagedocs/mcp` (published alongside it).

## Commands

| Command | Description |
|---|---|
| `gitpagedocs` | Generate `gitpagedocs/` config + versioned docs (config-only) |
| `gitpagedocs --layoutconfig` | Also emit local layout templates in `gitpagelayouts/` |
| `gitpagedocs --layouts-dir <dir>` | Folder for local layouts (default: `gitpagelayouts`) |
| `gitpagedocs --no-interactive` / `-y` | Never prompt; use flags and defaults |
| `gitpagedocs --push --owner <o> --repo <r> [--path <sub>]` | Generate, configure Pages, create workflow, commit + push |
| `gitpagedocs --home` | Standalone distribution (`gitpagedocshome/`: static site + .env + Dockerfile) |
| `gitpagedocs -i` / `--interactive` | Interactive prompts |
| `gitpagedocs ai` | Interactive AI documentation generator — writes pages in the gitpagedocs pattern (see below) |
| `gitpagedocs chat [question]` | Streaming AI chat in the terminal — REPL on a TTY, one-shot with a question or piped stdin; `--provider`, `--model`, `--system`, `--project` (see below) |
| `gitpagedocs provider [id]` · `models [provider]` | List AI providers / catalog models |
| `gitpagedocs document[:repo\|:file\|:folder]` | Generate documentation with AI in the gitpagedocs pattern |
| `gitpagedocs password` | Set a documentation access password (writes the public key to `config.json`, prints the private key) |
| `gitpagedocs deploy` / `pages deploy` | Configure GitHub Pages via Actions, generate, commit and push |
| `gitpagedocs pages actions` | Switch the repository's Pages source to GitHub Actions; no generation or push |
| `gitpagedocs docs` | Refresh managed regions of README/CONTRIBUTING/SECURITY |
| `gitpagedocs config` | Edit every setting step by step in a terminal (folders, languages, AI options, where the file is saved); prints the settings when not interactive |
| `gitpagedocs config show` · `path` · `keys` · `get <key>` · `set <key> <value>` | Read or change one project setting; `--user` saves to the user profile instead of the project |
| `gitpagedocs config languages` · `config language <name> on|off|path|add|remove [file]` | List or change the languages registered in `site.languages` |
| `gitpagedocs info [topic] [--json]` | Describe every feature, command and file, and how this project is set up |
| `gitpagedocs config clear` | Delete the stored `.gitpagedocsconfig` of the project and of the user profile (and a `.gitpagedocsvault` left by an earlier version) |
| `gitpagedocs doctor` · `version` · `update` | Diagnostics / version / registry update check |
| `gitpagedocs mcp start` | Start the MCP server over stdio |

The AI-CLI implementation lives in `cli/ai/` (relocated from the frontend so the published package is self-contained).

## Generated documentation and themes

Version 0.0.58 registers documentation versions 0.0.58, 0.0.57, 0.0.56, 0.0.55, 0.0.54, 0.0.53, 0.0.52, 0.0.51, 0.0.50, 0.0.49, 0.0.48, 0.0.47, 0.0.46, 0.0.45, 0.0.44, 0.0.43, 0.0.42, 0.0.41, 0.0.40, 0.0.39, 0.0.38, 0.0.37, 0.0.36, 0.0.35, 0.0.34, 0.0.33, 0.0.32, 0.0.31, 0.0.30, 0.0.29, 0.0.28, 0.0.27, 0.0.26, 0.0.25, 0.0.24, 0.0.23, 0.0.22, 0.0.21, 0.0.20, 0.0.19, 0.0.18, 0.0.17, 0.0.16, 0.0.15, 0.0.14, 0.0.13, 0.0.12, 0.0.11, 0.0.10 and 0.0.9, newest first, with English, Portuguese and Spanish pages. Existing older folders are preserved. Source content lives in `content/`; defaults and UI labels live in `data/`; edit these sources before regeneration. The published package includes the English PDF guide and the local HTML integration for the externally hosted DOOM player.

The scaffold includes independent file pagination for Markdown, HTML, video, audio and PDF in page 50, with two localized HTML samples, local WAV tracks and a PDF reference. Configure shared controls in `site.containerPagination` and each sequence in its route's `pagination.items`. The PDF container of that page also ends with a button that returns to the top of the page, turned on with `backToTop: { enabled: true }` on its route; `site.containerBackToTop` holds the options every container shares. The generated pagination and Markdown markers guides explain defaults, route overrides, focus/search integration and theme-aware highlights linked from the document index. `routeGuideSpecificBrand` keeps its existing heading-filter behavior.

The scaffold demonstrates parent Markdown destinations with recursive submenus and navigable breadcrumbs, PDF routes/actions, and a page with ordered, repeated Markdown/HTML/video/audio/PDF blocks. Route titles and descriptions have independent placement settings. Focus mode provides source actions and eight document/section navigation controls; browser narration is configured separately. See the generated configuration, content-blocks, focus, accessibility and HTML/PDF guides for complete examples.

Markdown code blocks with a supported language, including JSON, use Shiki syntax highlighting in documentation, focus mode, fullscreen and source-viewer previews. The active theme controls readable token colors and a reading surface consistent with its surrounding card across the 254 themes. Unsupported or unspecified languages remain readable plain text; very large blocks may also remain plain text to keep the reader responsive. Copy and download preserve the original Markdown.

Mermaid fences render diagrams in Markdown pages, focus mode and source-viewer previews, with light/dark colors and a browser-only renderer. The generated Functionalities page contains accessible flowchart and sequence examples using `accTitle` and `accDescr`. Strict security disables click actions and callbacks; each block is limited to 50,000 source characters and 500 edges. Invalid, oversized or failed diagrams remain readable as source code, and copying/downloading preserves the original Markdown.

`gitpagedocs --layoutconfig` ships all 254 themes: 64 original themes, 20 standalone animated presets and 85 dark/light parallax pairs, including the 25 2027-inspired families and the 40 of the Horizon collection. New presets originate in `gitpagelayouts/config.json` and are compiled into package-local data by `pnpm run layouts:sync`; a standalone CLI installation does not need the source repository to emit them. Customize backgrounds through `site.backgroundEffects`, including global/per-theme settings, colors, density, speed and parallax. The master switch disables backgrounds; `overrides.accessibility.showPauseButton: false` hides only the pause control.

`site.icons.versionSelector` and `BackgroundAnimationPause`/`BackgroundAnimationResume` use the same `reactIcon`, `tag`, `size`, `colorDark` and `colorLight` contract as other controls. Pause/resume appears in the navigation menu beside its lock; a manual pause persists across theme and menu changes. `reactIcon: false` selects localized text independently for each control.

The [MCP reference](../mcp/README.md) documents installation, client configuration, all 22 tools and seven resources. MCP runs over stdio and reads provider credentials from its environment; it never stores them.

## Version repository links

Each `versionControl.versions` entry accepts `branch`, `release` and `commit` arrays of `{ name, url }`. Names support Unicode, preserve their configured order and remain unchanged when the interface language changes. Legacy URL strings use translated category labels; empty categories are hidden. HTTP(S) and safe relative URLs are supported, unsupported schemes and invalid entries are omitted, and exact duplicates within a category appear once. The responsive version-links dialog groups links by category, scrolls long lists internally, follows theme tokens and supports keyboard navigation and Escape. Native links open a new tab with `noopener noreferrer`; `site.icons.versionLinks` configures the trigger appearance. See Configuration for the historical 0.0.16 example and complete behavior.

The viewer's introduction guide changes one chapter per wheel/trackpad gesture, keyboard step or vertical swipe, without stopping text between scenes. Chapter-rail selections and back to top are immediate. One header play/pause button controls guide effects and the theme background without replacing content; reduced-motion preferences always prevail, with a disabled control explaining the system preference. The hero is visible from the first render, with optional small parallax offsets and brief section reveals. The CLI generates the documentation; the viewer itself is supplied by the source checkout or GitHub Pages build.

Expanding video, audio or HTML preserves the selected file and the same player or iframe instance when opening and closing. The viewer requests native fullscreen when available; Escape or browser controls close it and synchronize the URL. If fullscreen is unavailable or denied, the same content expands inside the page without a modal, with a close button and Escape handling within the expanded region. Markdown and PDF keep their existing viewing behavior.

Configure these arrays in `gitpagedocs/config.json`, independently for each documentation version. Merge entries with your existing catalog; do not replace other versions. See the [named-link example](../README.md#named-links-for-documentation-versions) for multiple branches, published releases and real commit URLs. The example's `develop` branch and owner/repository placeholders must be replaced with an existing branch in your repository. These fields link to existing resources; the CLI does not create those branches, commits or releases.

## Packaging and release

Root and frontend workspaces are private. The public packages are `@gitpagedocs/tools`, `@gitpagedocs/mcp` and `@gitpagedocs/cli`; their versions, internal ranges and lockfile must agree. The npm workflow checks a new CLI version, installs with a frozen lockfile, runs typecheck and contract self-tests, then publishes the workspaces. GitHub Pages builds the viewer in its separate workflow. Neither workflow creates GitHub release notes or tags automatically.

The package allowlist includes its source, templates, data and assets. `prebuilt/` is optional and is not created by the npm workflow. The config-only command generates repository data without starting a server. Run the full project checks and inspect package contents before publication; verify the published package and deployed site afterward.

# CLI Architecture (Clean Architecture + SOLID)

## Layer Overview

```
cli/
|-- index.mjs                          # Node entry (bootstraps TS presentation via tsx)
|-- package.json                       # the published `gitpagedocs` package
|-- ai/                                # AI CLI: docs generator + terminal chat
|   |-- application/                   # run-ai-cli-command, resolve-chat-credentials, session-api-key (key for one run), purge-stored-keys
|   |-- infrastructure/                # ai-config-file (.gitpagedocsconfig, settings only), file-system-adapter, version-docs-writer
|   |-- core/                          # chat-session, config models + parser
|   `-- presentation/                  # @clack prompts (ai-prompts, masked api-key-prompt)
|-- contracts/                         # Stable contracts for external tooling
|   `-- doc-versions.mjs
|
|-- presentation/                      # Interface/composition root
|   |-- index.ts
|   |-- commands/                      # chat, config-clear, config-info, docs, pages, password, mcp, diagnostics, ai-info
|   |-- options/
|   `-- ui/
|
|-- application/                       # Use-cases and ports
|   |-- config-only/handler.mjs
|   |-- home/handler.mjs
|   |-- report/config-only-reporter.mjs
|   |-- use-cases/dispatch-mode.ts
|   `-- ports/cli-runtime-ports.ts
|
|-- domain/                            # Business rules
|   `-- services/sanitize-segment.mjs
|
|-- infrastructure/                    # Side effects and adapters
|   |-- config-only/runtime.mjs
|   `-- home/runtime.mjs
|
|-- builders/                          # Pure config builders
|-- data/                              # Constants and metadata
|-- content/                           # Static docs content
|-- runtime/                           # Low-level runtime helpers
`-- home/                              # Home templates/files
```

## SOLID Principles

| Principle | Application |
|-----------|-------------|
| **SRP** | `application/report` only formats messages; handlers only orchestrate |
| **OCP** | New runtime implementations can be injected through ports |
| **LSP** | `dispatch-mode` works with any runner implementing `CliCommandRunner` |
| **ISP** | Split runtime contracts (`ConfigOnlyRuntimePort`, `HomeRuntimePort`) |
| **DIP** | Use-cases depend on `application/ports`, not concrete fs/git/exec |

## Clean Architecture

- **Interfaces/Presentation**: parse CLI args, resolve mode, wire dependencies in `presentation/index.ts`
- **Application**: orchestrate flows with explicit ports, without direct fs/git/exec imports
- **Domain**: sanitize and core rules with no infrastructure dependencies
- **Infrastructure**: concrete adapters for runtime side effects
- **Contracts**: `tools/smoke` consumes `cli/contracts` instead of internal CLI modules

## Authorized Routes Pipeline

The CLI now generates authorized-route docs and config entries in PT/EN/ES.

- Source content: `cli/content/docs.mjs` (`authorizedRoutes` key per language)
- Route metadata: `cli/data/route-metas.mjs` (`ROUTE_META_ID6`)
- Route path mapping: `cli/data/path-mappings.mjs` (`authorized-routes.md`)
- Version config composition: `cli/builders/version-config-builder.mjs`
- Doc key resolution: `cli/runtime/doc-path-resolver.mjs`

Generated artifacts include:

- `gitpagedocs/docs/versions/<version>/config.json` with `auth` and route `authorization`
- `gitpagedocs/docs/versions/<version>/{pt,en,es}/authorized-routes.md`
- `menusHeaderMd` entry dedicated to Authorized Routes

## GitHub Pages Push Paths

- Default project-site publish (`--push` without `--path`) targets `/<repo>/`.
- Custom project subpath publish (`--push --path <segment>`) targets `/<repo>/<segment>/`.
- `--path` accepts a single sanitized segment (letters, numbers, `.`, `_`, `-`).

Example:

```bash
npx @gitpagedocs/cli --owner vidigal-code --repo energy-bill-ai-parser --path git-docs --push
```

Expected URL after deployment:

```text
https://vidigal-code.github.io/energy-bill-ai-parser/git-docs/
```

## AI CLI (interactive + config file)

The CLI now includes a dedicated interactive AI mode:

```bash
npx @gitpagedocs/cli ai
```

### What it does

- asks for a provider from the shared catalog (14 providers, including OpenAI, Anthropic, Gemini and Ollama)
- takes the API key from the provider's environment variable or asks it in a masked prompt (Ollama: asks the URL)
- asks paths to scan (supports one or many paths, including other repositories)
- generates documentation in `pt`, `en`, `es` **in the gitpagedocs pattern**
- optionally persists the settings in `.gitpagedocsconfig`; the API key is never saved and is
  resolved again on every run

### gitpagedocs pattern output

The model is given a gitpagedocs-aware system prompt and returns documentation split into
pages (delimited by `=== PAGE: <slug> | <Title> ===`). The CLI scaffolds the base
`gitpagedocs/` structure first, then writes each page to
`gitpagedocs/docs/versions/<latest>/<lang>/<slug>.md` for every language and **wires it into
that version's `config.json`** (`routesMd` + `menusHeaderMd`) so the pages render in the
viewer menu. Entries are tagged `aiGenerated` and idempotent (re-running replaces them). A
later plain `gitpagedocs` rebuild drops the wiring — re-run `gitpagedocs ai` to restore.

The workflow ends by asking whether to publish. Answering yes asks for the GitHub owner and
repository (the `origin` remote is suggested), writes the Pages workflow, commits `gitpagedocs/`
and pushes it. A failed push keeps the generated files and prints the command to retry.

Sources larger than the context size are reduced to the passages most relevant to the
documentation; `GITPAGEDOCS_AI_CONTEXT_CHARS` (4,000 to 2,000,000, default 120,000) changes it.

### `.gitpagedocsconfig` (manual mode)

The first generation creates the file in the project root with the standard folders:
`{ "version": 1, "structure": { "docsDir": "gitpagedocs", "layoutsDir": "gitpagelayouts" } }`.
`structure.docsDir` is the folder of `config.json`, `langs/` and the pages; `structure.layoutsDir`
is the folder of the layouts. The Pages workflow copies both onto the folders the site build
reads, so paths written inside a configuration keep the standard `gitpagedocs/` root. Folders with
other names are also declared to the official site in `gitpagedocsconfig.json`
(`{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }`), which the CLI writes at the project root;
a `gitpagedocsconfig.xml`, `.js` or `.ts` written by hand works as well and wins over `structure`. The `ai`
section below is optional. A file in the project wins over the one in the per-user OS config
directory, which is written with owner-only permissions on POSIX systems. Both hold settings only:

- Windows: `%APPDATA%\gitpagedocs\.gitpagedocsconfig`
- macOS: `~/Library/Application Support/gitpagedocs/.gitpagedocsconfig`
- Linux: `$XDG_CONFIG_HOME/gitpagedocs/.gitpagedocsconfig` (or `~/.config/gitpagedocs/.gitpagedocsconfig`)

Set `GITPAGEDOCS_CONFIG_DIR` to override the directory; delete the stored file with
`gitpagedocs config clear`. Edit the settings and then run `npx @gitpagedocs/cli ai`.

```json
{
	"version": 1,
	"ai": {
		"provider": "openai",
		"paths": ["src", "cli", "../another-repo/src"],
		"languages": ["pt", "en", "es"],
		"outputDir": "gitpagedocs/docs",
		"filePrefix": "ai-generated",
		"contextPrompt": "Write clear technical documentation for this project."
	}
}
```

**The API key is never in this file, nor anywhere else on disk.** Every run of
`gitpagedocs ai` / `gitpagedocs chat` resolves the key for that run only
(`cli/ai/application/session-api-key.ts`):

1. the provider's environment variable, when set (`gitpagedocs provider <id>` lists it) —
   use it for CI, pipes and runs without a terminal;
2. otherwise a **masked prompt** (`cli/ai/presentation/api-key-prompt.ts`): the input is not
   echoed and is cleared when validation fails.

The key is then held as a `SessionSecret` from `@gitpagedocs/tools`: sealed in memory with
AES-256-GCM under a random one-time key, revealed only while a request is being sent, absent
from logs and serialized objects, and destroyed (key material zero-filled) when the command
ends. A key echoed by a provider in an error message is replaced by `[redacted]` before the
message is printed.

Files written by earlier versions stay readable: a plaintext `"apiKey"`, the
`"apiKeyEncrypted"` flag and the `.gitpagedocsvault` file are **erased automatically** the
next time `ai` or `chat` runs, keeping the other settings. `GITPAGEDOCS_VAULT_PASSWORD` is
no longer read.

For Ollama, use `baseUrl` instead of an API key.

### `gitpagedocs chat`

```bash
gitpagedocs chat                                  # REPL on a TTY: /clear · /help · /exit (or Ctrl+C twice)
gitpagedocs chat "what does cli/ai do?"           # one-shot answer, then exit
git diff | gitpagedocs chat "review this diff"    # piped stdin is appended to the question
gitpagedocs chat --provider gemini --model gemini-2.5-pro --system "Answer in Portuguese" "..."
```

Provider and model are resolved in this order: `--provider`/`--model` flags (any catalog
provider id), the stored `.gitpagedocsconfig`, then the first provider whose environment
variable holds a key. The key itself comes from that environment variable or, on a terminal,
from a masked prompt; it lasts for the run only. Output streams to stdout while status lines
go to stderr, so the answer can be piped.

`--project` answers from the text files of the current directory: for each question the most
relevant passages are retrieved in memory (term relevance, no index on disk and no embedding
service), sent with the question, and their sources are printed. Secret files are never read.

```bash
gitpagedocs chat --project "where is the API key read?"
```

### Interactive fallback

If a directory is not found, CLI offers fallback choices:

- fix paths and retry
- skip missing paths and continue
- abort safely
