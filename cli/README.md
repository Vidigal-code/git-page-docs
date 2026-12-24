# @gitpagedocs/cli

The **published npm package** of the [Git Page Docs](../README.md) monorepo; the command it installs is `gitpagedocs`. It writes the documentation site of a project (`config.json`, `langs/`, `docs/`, `icon.svg`), documents the project with AI, publishes it with GitHub Pages and runs the MCP server.

```bash
npm install -g @gitpagedocs/cli   # installs the `gitpagedocs` command
gitpagedocs                       # write the site of the current project, asking for what it needs

# or one-off, no install:
npx @gitpagedocs/cli
```

Node.js 22.12 or newer is needed. The package ships its TypeScript sources and loads them with `tsx`; it depends on `@gitpagedocs/tools` and `@gitpagedocs/mcp`, published alongside it.

## The first run

In a terminal, `gitpagedocs` asks for everything the command line leaves out, in English:

```text
  Git Page Docs
  by Vidigal-code
  https://github.com/Vidigal-code/git-page-docs

◇  Layout source
│  Official layouts (remote)
◇  GitHub owner (optional):
│  Vidigal-code
◇  GitHub repo (optional):
│  git-page-docs-example
◇  GitHub IA (optional):
│  Anthropic (Claude)
◇  GitHub IA API-KEY (optional):
│  ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪
◇  GitHub Publish Path (optional):
│  docs
◇  GitHub Publish (optional):
│  Yes
```

- The questions start from what is already known, and Enter keeps it: the `origin` of the clone, the layouts the site has, the provider and the path of the last run. A site that reads its layouts from an address of its own is also offered to go on with them.
- With an AI provider and its key, the model writes the documentation of the project. With "No AI", or an empty key, the starting site is written: the bundled documentation, which shows every kind of page the site renders. A project that already has documentation the site can show keeps it: only the links and the layouts of the run reach it.
- The publish path is the folder of the address: `docs` publishes at `https://<owner>.github.io/<repo>/docs/`, empty at `https://<owner>.github.io/<repo>/`. The address is shown before the question about publishing.

The very first run also asks where `.gitpagedocsconfig` is kept and whether the defaults are set now or later; `gitpagedocs setup` asks those questions again. `npm install -g` cannot ask them itself, because npm hides what install scripts print: run the install with `--foreground-scripts` to be asked right away, or simply run `gitpagedocs`.

## Commands

| Command | What it does |
| --- | --- |
| `gitpagedocs` | Write the site in the current folder; a terminal is asked for the layouts, the repository, the AI provider and where to publish |
| `gitpagedocs --layoutconfig` | Generate the layouts in the project (`gitpagelayouts/`) instead of using the official ones |
| `gitpagedocs --layouts-dir <dir>` | Folder of the local layouts (default `gitpagelayouts`) |
| `gitpagedocs --output <dir>` | Documentation folder inside the project (default `gitpagedocs`) |
| `gitpagedocs --no-interactive` · `--yes` · `-y` | Never ask: use the options, the configuration and the defaults |
| `gitpagedocs -i` · `--interactive` | Ask in a terminal even when `config.interactive` is off |
| `gitpagedocs --push --owner <o> --repo <r> [--path <sub>]` | Write the site, the Pages workflow, commit, push and set GitHub Pages up |
| `gitpagedocs --home [--search true\|false]` | Build the site itself as static files in `gitpagedocshome/` (in a checkout of this repository); its home is the documentation, or the search of repositories with `--search true` |
| `gitpagedocs setup` | Ask the questions of the first run again |
| `gitpagedocs ai` | Set up the AI documentation of the project question by question, write it and publish it when you say so |
| `gitpagedocs document [repo\|file\|folder] [path]` | Write the documentation with AI from the saved settings; `--push` publishes it |
| `gitpagedocs document:repo` · `document:file [path]` · `document:folder [path]` | The same, one scope each |
| `gitpagedocs chat [question]` | Talk to a model: one answer with a question or piped text, a conversation without (`--system`, `--project`) |
| `gitpagedocs provider [id]` · `models [provider]` | List the AI providers and their models |
| `gitpagedocs deploy` · `pages` · `pages deploy` | Publish the documentation that exists with GitHub Pages (the starting site is written first when there is none) |
| `gitpagedocs pages actions` | Set GitHub Pages of the repository to be built by GitHub Actions, and nothing else |
| `gitpagedocs password` | Make the site ask for a password before it shows the documentation |
| `gitpagedocs config` | Change every setting step by step; prints the configuration where nobody can answer |
| `gitpagedocs config show [--json]` · `path [folder]` · `keys` · `get <key>` · `set <key> <value>` · `clear` | Read, move, change or remove the configuration file |
| `gitpagedocs config languages` · `config language [name] <on\|off\|path\|add\|remove> [file]` | List or change the languages registered in `site.languages` |
| `gitpagedocs info [topic] [--json]` | What the CLI does and how this project is set up |
| `gitpagedocs doctor` | Check what the CLI needs on this machine and in this project |
| `gitpagedocs docs` | Write the managed regions of README, CONTRIBUTING and SECURITY again |
| `gitpagedocs mcp start` | Start the MCP server of the project over stdio (`mcp` alone does the same) |
| `gitpagedocs version` · `--version` · `-v` | Print the version |
| `gitpagedocs update` | Tell whether a newer version was published and how to install it |
| `gitpagedocs help [command]` · `--help` · `-h` | Show the commands and options |

`--owner`, `--repo`, `--path`, `--push`, `--output`, `--layoutconfig`, `--layouts-dir`, `--provider`, `--model` and `--project-name` are accepted before or after a command. A command ends with `0` when it did what was asked, `1` when it could not, and `130` when the person cancelled a question.

### Where nobody can answer

Without a terminal (CI, a pipe), with `--no-interactive` or with `config.interactive: false`, nothing is asked:

- `gitpagedocs` writes the starting site, with the official layouts or the ones the site already has. The clone is not read: name the repository with `--owner` and `--repo` to write the site for it.
- `gitpagedocs --push`, `deploy` and `pages` take the repository from `--owner`/`--repo` or from the `origin` of the clone.
- An AI command reads the key from the environment variable of its provider (`gitpagedocs provider <id>` names it) and stops when there is none.
- Replacing documentation the project already has stops with the reason, unless `config.overwrite` is `true`.
- A generation the provider does not let end writes nothing: the command stops and names what is missing.

## The configuration: `.gitpagedocsconfig`

Every setting lives in one file. It starts in the folder of the CLI in the home of the user, on every platform:

- Windows: `C:\Users\<you>\.gitpagedocs\.gitpagedocsconfig`
- macOS: `/Users/<you>/.gitpagedocs/.gitpagedocsconfig`
- Linux: `/home/<you>/.gitpagedocs/.gitpagedocsconfig`

`gitpagedocs config path <folder>` keeps it in any other folder, for example `C:\Users\<you>\Documents\gitpagedocs`; the folder of the CLI then only remembers where the file is. `GITPAGEDOCS_CONFIG_DIR` names another folder of the CLI for one run.

Versions 0.0.38 to 0.0.58 kept a `.gitpagedocsconfig` at the root of each project, or in the configuration folder of the system. Those files are no longer read: set the values again with `gitpagedocs config` and delete them. `gitpagedocs doctor` names the one left in a project, with the docs folder it set when that is not the one in use.

```json
{
  "global": {
    "provider": "Anthropic (Claude)",
    "languages": ["pt", "en", "es"],
    "contextPrompt": "Write clear technical documentation for this project."
  },
  "projects": [
    {
      "project": "git-page-docs-example",
      "provider": "Anthropic (Claude)",
      "languages": ["pt", "en"],
      "paths": ["src"],
      "outputDir": "gitpagedocs/config.json"
    },
    {
      "project": "git-page-docs",
      "paths": [
        "https://github.com/Vidigal-code/git-page-docs/tree/main/cli",
        "https://github.com/Vidigal-code/git-page-docs/tree/main/tools"
      ],
      "languages": ["pt", "en"],
      "outputDir": "gitpagedocs/config.json"
    }
  ],
  "config": {
    "interactive": true,
    "autoUpdate": true,
    "versionControl": true,
    "backup": true,
    "overwrite": false,
    "logging": { "enabled": true, "level": "info", "outputDir": "logs" },
    "documentation": {
      "format": "markdown",
      "includeExamples": true,
      "includeDependencies": true,
      "includeArchitecture": true,
      "includeApiReference": true
    },
    "ai": { "temperature": 0.3, "maxRetries": 3, "timeout": 120000 }
  }
}
```

`global` holds what every project starts from. An entry of `projects` holds what one project changes; it is found by `project`, the name of the folder the command runs in (`--project-name` names another).

| Key (`global.*`, `project.*`) | What it holds |
| --- | --- |
| `provider` | AI provider, by name (`Anthropic (Claude)`, `OpenAI`) or id (`anthropic`); `gitpagedocs provider` lists them |
| `model` | Model of `provider`; its default one when left out. A project or a run that names another provider does not use it |
| `baseUrl` | Endpoint of `provider` when it is hosted somewhere else, such as Ollama or Azure. Like `model`, it is used with that provider only |
| `languages` | Languages of the pages (`pt`, `en`, `es`); they are written in the first and translated to the others. `pt` is Brazilian Portuguese; `br` and `pt-br` mean the same |
| `paths` | What the AI reads: folders and files of the project, a GitHub folder (`https://github.com/<owner>/<repo>/tree/<branch>/<folder>`) or a web page; the whole project when left out |
| `outputDir` | Folder of the site, or the path of its `config.json` (`gitpagedocs/config.json`) |
| `contextPrompt` | What the AI is told about the project and the documentation wanted |
| `layoutsDir` | Folder of the local layouts |
| `publishPath` | Folder of the address the site is published under (`docs`) |

| Key (`config.*`) | What it does |
| --- | --- |
| `interactive` | Ask in the terminal for what the command line leaves out |
| `autoUpdate` | Once a day, at a terminal, tell when a newer version of the CLI was published |
| `versionControl` | Keep the earlier versions of a generated documentation next to the new one |
| `backup` | Copy what a generation replaces to `<home>/.gitpagedocs/backups/<project>/` first (the newest five are kept) |
| `overwrite` | Replace an existing documentation without asking |
| `logging.enabled` · `level` · `outputDir` | Note in the log file of the day what a command wrote, published or changed, and why one failed; `debug` adds each request to the provider. A key is never written |
| `documentation.includeExamples` · `includeDependencies` · `includeArchitecture` · `includeApiReference` · `maxPages` | What the generated pages cover, and how many there are at most |
| `ai.temperature` · `maxRetries` · `timeout` · `contextChars` · `concurrency` | Limits of the requests sent to the provider |

`gitpagedocs config keys` prints every key with its meaning. Unknown sections and keys are refused by name, so a typing mistake never goes unnoticed.

```bash
gitpagedocs config                                        # every setting, step by step
gitpagedocs config show                                   # the file, and what a run in this folder uses
gitpagedocs config path ~/Documents/gitpagedocs           # keep the file in another folder
gitpagedocs config set global.provider "Anthropic (Claude)"
gitpagedocs config set project.paths src,https://github.com/owner/repo/tree/main/docs
gitpagedocs config set project.outputDir docs/config.json
gitpagedocs config set config.overwrite true
gitpagedocs config get project.languages
gitpagedocs config clear                                  # remove the file
```

A project whose documentation is not in `gitpagedocs/` tells the site where it is in `gitpagedocsconfig.json` at its root (`{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }`). The CLI writes and follows that file; one written by hand as `.xml`, `.js` or `.ts` is read and left to its author.

## API keys

- A key is asked for, in a masked prompt, **each time** an AI command runs (`gitpagedocs`, `ai`, `document`, `chat`). Where nobody can answer, it is read from the environment variable of the provider.
- It is sealed in memory with AES-256-GCM under a random one-time key, revealed only while a request is sent, and erased when the command ends.
- It is never written: not to `.gitpagedocsconfig`, not to the log files, not to the generated documentation, not to what the command prints. A key a provider echoes in an error message is replaced by `[redacted]` before the message is shown.
- Providers that need no key (Ollama, for example) are given their endpoint in `baseUrl`.

## AI documentation

```bash
gitpagedocs ai                       # asks the provider, the model, the languages, what to read and where to write
gitpagedocs document                 # writes with the saved settings
gitpagedocs document folder src/api  # documents one folder instead of the saved paths
gitpagedocs document --push          # writes, then publishes
```

The model first plans the pages from the list of the sources, then writes each page from the files it names, in the first language, and translates it to the others. What is written is a complete site:

```text
gitpagedocs/
├── config.json                      # the site: name, languages, layouts, versions
├── icon.svg
├── langs/                           # UI strings of each language
└── docs/versions/<version>/
    ├── config.json                  # routes and menu of the version
    └── <language>/md/<page>.md
```

`<version>` is the version of the project (`package.json`), or `1.0.0`. Sources larger than `config.ai.contextChars` are reduced to their most relevant passages, and what could not be read is listed as a note at the end.

What was installed, built or generated (`node_modules/`, `dist/`, lock files), the documentation and the layouts of the project, files over 200 KB and files that hold credentials (`.env`, `.npmrc`, `*.pem`, `credentials.json`, `secrets.yml`, `service-account.json`) are never sent to a model.

A GitHub address in `paths` is read without a login: one request to the GitHub API lists the repository (GitHub allows 60 such requests an hour without a token), then each file a page needs is fetched. Nothing is cloned. `GITHUB_TOKEN` or `GH_TOKEN` in the environment raises the limit and reaches private repositories.

A request that fails for a passing reason (too many requests, a provider that is overloaded or out of reach) is sent again, up to `config.ai.maxRetries` times, after the wait the provider asks for. When the provider stops answering before the documentation is complete, nothing else is sent to it: the run names what is missing and asks whether to write the documentation without it. A page the model declines to write is left out and named in a note at the end.

### `gitpagedocs chat`

```bash
gitpagedocs chat                                  # a conversation: /clear · /help · /exit (or Ctrl+C twice)
gitpagedocs chat "what does this project do?"     # one answer, then the command ends
git diff | gitpagedocs chat "review this diff"    # piped text is added to the question
gitpagedocs chat --provider gemini --model gemini-2.5-pro --system "Answer in Portuguese" "..."
gitpagedocs chat --project "where is the API key read?"
```

The provider is the one of `--provider`, then the one of the project settings; a terminal is asked when there is none. The answer streams to the standard output and everything else goes to the error output, so the answer can be piped. `--project` answers from the text files of the current folder, the same ones `document` reads: the passages most relevant to each question are sent with it and their sources are printed. A project with more than 50 MB of text is read in part, and the command says how many files it read. Ctrl+C stops an answer without ending the conversation.

## Writing a site again

A command that writes the site (`gitpagedocs`, `ai`, `document`) over one that exists leaves what is yours:

- **`config.json`**: every setting stays, the password included. A run changes the list of versions and the languages when it writes the pages, the layouts when they were chosen in that run, and the names and the links of the project while they are still as the CLI wrote them.
- **`langs/*.json`, `icon.svg` and the layouts folder** are left as they are. Delete one of them to have it written anew.
- **The pages, without an AI**: documentation the site can show stays, with its list of versions. Versions it cannot show, as the ones in the format of an earlier release, give way to the bundled documentation once you agree.
- **The pages, with an AI**: the run says which versions it replaces or removes and asks first. The bundled documentation gives way to the one of the project without a question.

With `config.backup`, what is replaced is copied to `<home>/.gitpagedocs/backups/<project>/` before, the bundled documentation included. A run that fails after the copy says where it is.

A `config.json` that cannot be read stops the command, which names the file: fix it, or delete it to have a new one written. One in the format of an earlier version is written anew, and only the password is taken from it.

## Publishing with GitHub Pages

```bash
gitpagedocs deploy                                              # publish what exists, asking to confirm
gitpagedocs --push --owner vidigal-code --repo energy-bill-ai-parser --path git-docs
```

Publishing writes `.github/workflows/gitpagedocs-pages.yml`, commits it with the documentation folder (and `gitpagedocsconfig.json` and the layouts folder when the project has them) as `docs: publish the documentation site`, pushes the branch and sets GitHub Pages to be built by GitHub Actions through the GitHub CLI. Nothing else the person has changed or staged is committed. When the remote received commits meanwhile, they are brought in and the push is tried again.

The workflow builds the site on every push to that branch. Its home is the documentation of the project, each version also has an address of its own (`/v/<version>/`), and an unknown address shows the 404 page of the site. A workflow of that name that said something else is replaced, and the command tells how to read what it said.

A publication is checked before anything is written. It stops, and says what to do, in a folder inside another git repository (GitHub only runs the workflow at its root), in a clone that is on no branch, and when the `origin` of the clone is not the repository that was named. A clone without an origin gets the one that was named. `deploy` also stops when the site cannot show what the documentation folder holds.

- Without `--path`, the site is at `https://<owner>.github.io/<repo>/`, or at `https://<owner>.github.io/` when the repository is named `<owner>.github.io`.
- With `--path <folder>`, it is at `https://<owner>.github.io/<repo>/<folder>/`, and the root of the site redirects there. The folder is one name made of letters, numbers, `.`, `_` and `-`. The question about it starts from the folder of the last run; `/` means the root.
- Without the GitHub CLI (`gh`), the command says where to choose "GitHub Actions" in the Pages settings of the repository. Run the workflow again after that: the run of the push failed for the lack of it.

```text
https://vidigal-code.github.io/energy-bill-ai-parser/git-docs/
```

## Password

`gitpagedocs password` asks for a password twice and writes `site.docsAccess = { enabled: true, publicKey }` to the site configuration. The private key, `SHA-256(password)`, is printed once; the public key is `SHA-256(privateKey)`, so neither the password nor the private key is stored. This is a gate of the viewer: the files of a public repository stay public.

## Generated documentation and themes

Version 0.0.60 registers documentation versions 0.0.60, 0.0.59, 0.0.58, 0.0.57, 0.0.56, 0.0.55, 0.0.54, 0.0.53, 0.0.52, 0.0.51, 0.0.50, 0.0.49, 0.0.48, 0.0.47, 0.0.46, 0.0.45, 0.0.44, 0.0.43, 0.0.42, 0.0.41, 0.0.40, 0.0.39, 0.0.38, 0.0.37, 0.0.36, 0.0.35, 0.0.34, 0.0.33, 0.0.32, 0.0.31, 0.0.30, 0.0.29, 0.0.28, 0.0.27, 0.0.26, 0.0.25, 0.0.24, 0.0.23, 0.0.22, 0.0.21, 0.0.20, 0.0.19, 0.0.18, 0.0.17, 0.0.16, 0.0.15, 0.0.14, 0.0.13, 0.0.12, 0.0.11, 0.0.10 and 0.0.9, newest first, with English, Portuguese and Spanish pages. Existing older folders are preserved. Source content lives in `content/`; defaults and UI labels live in `data/`; edit these sources before regeneration. The published package includes the English PDF guide and the local HTML integration for the externally hosted DOOM player.

The scaffold includes independent file pagination for Markdown, HTML, video, audio and PDF in page 50, with two localized HTML samples, local WAV tracks and a PDF reference. Configure shared controls in `site.containerPagination` and each sequence in its route's `pagination.items`. The PDF container of that page also ends with a button that returns to the top of the page, turned on with `backToTop: { enabled: true }` on its route; `site.containerBackToTop` holds the options every container shares. `site.containerActions` and `site.containerButtons` set, for every container, what stands above it and where the buttons an author puts on it stand; the `actions` and the `buttons` of a route set them for one. The generated pagination and Markdown markers guides explain defaults, route overrides, focus/search integration and theme-aware highlights linked from the document index. `routeGuideSpecificBrand` keeps its existing heading-filter behavior.

The scaffold demonstrates parent Markdown destinations with recursive submenus and navigable breadcrumbs, PDF routes/actions, and a page with ordered, repeated Markdown/HTML/video/audio/PDF blocks. Route titles and descriptions have independent placement settings. Focus mode provides source actions and eight document/section navigation controls; browser narration is configured separately. See the generated configuration, content-blocks, focus, accessibility and HTML/PDF guides for complete examples.

Markdown code blocks with a supported language, including JSON, use Shiki syntax highlighting in documentation, focus mode, fullscreen and source-viewer previews. The active theme controls readable token colors and a reading surface consistent with its surrounding card across the 254 themes. Unsupported or unspecified languages remain readable plain text; very large blocks may also remain plain text to keep the reader responsive. Copy and download preserve the original Markdown.

Mermaid fences render diagrams in Markdown pages, focus mode and source-viewer previews, with light/dark colors and a browser-only renderer. The generated Functionalities page contains accessible flowchart and sequence examples using `accTitle` and `accDescr`. Strict security disables click actions and callbacks; each block is limited to 50,000 source characters and 500 edges. Invalid, oversized or failed diagrams remain readable as source code, and copying/downloading preserves the original Markdown.

`gitpagedocs --layoutconfig` ships all 254 themes: 64 original themes, 20 standalone animated presets and 85 dark/light parallax pairs, including the 25 2027-inspired families and the 40 of the Horizon collection. New presets originate in `gitpagelayouts/config.json` and are compiled into package-local data by `pnpm run layouts:sync`; a standalone CLI installation does not need the source repository to emit them. Customize backgrounds through `site.backgroundEffects`, including global/per-theme settings, colors, density, speed and parallax. The master switch disables backgrounds; `overrides.accessibility.showPauseButton: false` hides only the pause control.

`site.icons.versionSelector` and `backgroundAnimationPause`/`backgroundAnimationResume` use the same `reactIcon`, `tag`, `size`, `colorDark` and `colorLight` contract as other controls. Pause/resume appears in the navigation menu beside its lock; a manual pause persists across theme and menu changes. `reactIcon: false` selects localized text independently for each control.

The [MCP reference](../mcp/README.md) documents installation, client configuration, all 22 tools and seven resources. MCP runs over stdio and reads provider credentials from its environment; it never stores them.

## Version repository links

Each `versionControl.versions` entry accepts `branch`, `release` and `commit` arrays of `{ name, url }`. Names support Unicode, preserve their configured order and remain unchanged when the interface language changes. Legacy URL strings use translated category labels; empty categories are hidden. HTTP(S) and safe relative URLs are supported, unsupported schemes and invalid entries are omitted, and exact duplicates within a category appear once. The responsive version-links dialog groups links by category, scrolls long lists internally, follows theme tokens and supports keyboard navigation and Escape. Native links open a new tab with `noopener noreferrer`; `site.icons.versionLinks` configures the trigger appearance. See Configuration for the historical 0.0.16 example and complete behavior.

The viewer's introduction guide changes one chapter per wheel/trackpad gesture, keyboard step or vertical swipe, without stopping text between scenes. Chapter-rail selections and back to top are immediate. One header play/pause button controls guide effects and the theme background without replacing content; reduced-motion preferences always prevail, with a disabled control explaining the system preference. The hero is visible from the first render, with optional small parallax offsets and brief section reveals. The CLI generates the documentation; the viewer itself is supplied by the source checkout or GitHub Pages build.

Expanding video, audio or HTML preserves the selected file and the same player or iframe instance when opening and closing. The viewer requests native fullscreen when available; Escape or browser controls close it and synchronize the URL. If fullscreen is unavailable or denied, the same content expands inside the page without a modal, with a close button and Escape handling within the expanded region. Markdown and PDF keep their existing viewing behavior.

Configure these arrays in `gitpagedocs/config.json`, independently for each documentation version. Merge entries with your existing catalog; do not replace other versions. See the [named-link example](../README.md#named-links-for-documentation-versions) for multiple branches, published releases and real commit URLs. The example's `develop` branch and owner/repository placeholders must be replaced with an existing branch in your repository. These fields link to existing resources; the CLI does not create those branches, commits or releases.

## Packaging and release

Root and frontend workspaces are private. The public packages are `@gitpagedocs/tools`, `@gitpagedocs/mcp` and `@gitpagedocs/cli`; their versions, internal ranges and lockfile must agree. The npm workflow checks a new CLI version, installs with a frozen lockfile, runs typecheck and contract self-tests, then stages the packages on npm, which publishes them once a maintainer approves them. GitHub Pages builds the viewer in its separate workflow. Neither workflow creates GitHub release notes or tags automatically.

The package lists what it ships in `files`: the entry, the install script, the sources, the generator with its templates and data. A test checks that every file the sources import is in that list. Run the full project checks and inspect the package contents before publication; verify the published package and the deployed site afterward.

## How the CLI is built

```text
cli/
├── index.mjs            # entry: checks the Node.js version, loads the TypeScript sources with tsx
├── postinstall.mjs      # asks the questions of the first run when a global install is watched
├── generator.mjs        # the one door to the site generator (builders/, content/, data/, runtime/)
├── src/
│   ├── main.ts          # the machine: real terminal, files, programs and network
│   ├── run.ts           # runs one command line and turns its outcome into an exit code
│   ├── program.ts       # every command and option, declared with commander
│   ├── context.ts       # what a command is given: output, prompter, store, programs, fetch, clock
│   ├── commands/        # one file per command: what it asks and in which order
│   ├── flows/           # steps commands share: the project, the starting site, the documentation, the publication
│   ├── config/          # .gitpagedocsconfig: where it is, how it is read, what each key means
│   ├── ai/              # the session key, the client, the sources and the generation of the pages
│   ├── site/            # the folders of a site, what a generation replaces, the project site
│   ├── publish/         # git, the GitHub CLI and the address of the site
│   ├── update/          # the registry check and its daily notice
│   ├── info/            # the topics of `gitpagedocs info`
│   ├── logging/         # the log file of the day and the secrets it never writes
│   └── ui/              # the prompts, the output and the progress display
├── builders/            # pure builders of the site configuration
├── content/             # the bundled documentation, in three languages
├── data/                # defaults, UI strings and layouts
├── contracts/           # names and paths other tools may rely on
└── runtime/             # the files a site is made of, the Pages workflow, running programs
```

- **One direction.** `commands/` uses `flows/`, and both use the folders below them. None of those folders knows a command; ESLint reports an import that goes the other way.
- **Everything a command touches is handed to it.** The terminal, the configuration store, the programs it runs (`git`, `gh`), the network and the clock arrive in `CliContext`. Tests give a scripted prompter, a recorded program runner and an in-memory output, and drive the commands through the same `buildProgram` the real entry uses.
- **The generator is behind one module.** `generator.mjs` is the only file `src/` imports from the JavaScript generator, with its types in `generator.d.mts`.
- **Errors have one exit.** A command throws; `run.ts` prints what the person can put right (a mistake on the command line or in the configuration, no connection, a file the system refuses to write) as one line and anything unexpected with its stack, removes the value of any key from what is printed, and erases the keys of the run.

## Authorized Routes Pipeline

The bundled documentation includes authorized-route pages and config entries in PT/EN/ES.

- Source content: `cli/content/docs.mjs` (`authorizedRoutes` key per language)
- Route metadata: `cli/data/route-metas.mjs` (`ROUTE_META_ID6`)
- Route path mapping: `cli/data/path-mappings.mjs` (`authorized-routes.md`)
- Version config composition: `cli/builders/version-config-builder.mjs`
- Doc key resolution: `cli/runtime/doc-path-resolver.mjs`

Generated artifacts include:

- `gitpagedocs/docs/versions/<version>/config.json` with `auth` and route `authorization`
- `gitpagedocs/docs/versions/<version>/{pt,en,es}/authorized-routes.md`
- `menusHeaderMd` entry dedicated to Authorized Routes

The authorization examples belong to the starting site written without a repository; a site written for a repository (`--owner`/`--repo`, or the answers of the terminal) links to that repository instead.
