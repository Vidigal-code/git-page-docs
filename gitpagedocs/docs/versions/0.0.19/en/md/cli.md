# CLI reference

Install globally with `npm install -g @gitpagedocs/cli`, or run one-off with `npx @gitpagedocs/cli`. Node.js 22.12 or newer is needed. In a terminal the commands ask, in English, for what the command line leaves out; `--no-interactive`, `--yes` or `-y` asks nothing.

## CLI commands

| Command | Description |
|---------|--------------|
| `gitpagedocs` | Write the site in `gitpagedocs/`; a terminal is asked for the layouts, the repository, the AI provider and where to publish |
| `gitpagedocs --layoutconfig` | Also generate local layouts/templates in `gitpagelayouts/` |
| `gitpagedocs --home` | Standalone distribution (`gitpagedocshome/`) |
| `gitpagedocs --push --owner X --repo Y` | Write the site and the workflow, commit, push |
| `gitpagedocs --interactive` / `-i` | Ask in a terminal even when `config.interactive` is off |
| `gitpagedocs --no-interactive` / `--yes` / `-y` | Never prompt; use the options, the configuration and the defaults |
| `gitpagedocs help [command]` / `--help` / `-h` | List every command and option; nothing is generated. An unknown command or option stops with a message instead of generating |
| `gitpagedocs setup` | Ask the questions of the first run again: where the configuration is kept and the defaults |
| `gitpagedocs ai` | Set up the AI documentation of the project question by question, write it and offer to publish it |
| `gitpagedocs document [repo\|file\|folder] [path]` | Write the documentation with AI from the saved settings (also `document:repo`, `document:file`, `document:folder`) |
| `gitpagedocs chat [question]` | Streaming AI chat in the terminal (a conversation on a terminal; one answer with a question or piped stdin) |
| `gitpagedocs provider [id]` / `models [provider]` | List AI providers / catalog models |
| `gitpagedocs deploy` / `pages [actions\|deploy]` | Publish with GitHub Pages / only set Pages to be built by GitHub Actions |
| `gitpagedocs docs` | Refresh README/CONTRIBUTING/SECURITY managed regions |
| `gitpagedocs password` | Set a documentation access password (public key in `site.docsAccess`) |
| `gitpagedocs config` | Change every setting step by step; print the configuration where nobody can answer |
| `gitpagedocs config show` / `path [folder]` / `keys` / `get <key>` / `set <key> <value>` / `clear` | Read, move, change or remove the configuration file |
| `gitpagedocs config languages` / `config language [name] <on\|off\|path\|add\|remove> [file]` | List or change the languages of the site |
| `gitpagedocs info [topic] [--json]` | What the CLI does and how this project is set up |
| `gitpagedocs doctor` / `version` / `update` | Diagnostics / version / registry update check |
| `gitpagedocs mcp start` | Start the MCP server over stdio |

## CLI options

| Option | Description |
|--------|-------------|
| `--owner <owner>` | GitHub owner |
| `--repo <repo>` | GitHub repository |
| `--path <folder>` | Folder of the address the docs are published under (e.g. `docs`); without it the site is at the root of the project site |
| `--output <folder>` | Documentation folder (default: `gitpagedocs`) |
| `--search <true-or-false>` | With `--home`: its home is the search of repositories (`true`) or the documentation (`false`) |
| `--layoutconfig` | Generate local layouts in `gitpagelayouts/` |
| `--layouts-dir <folder>` | Folder for local layouts (default: `gitpagelayouts`) |
| `--push` | Create workflow, commit the documentation, push |
| `--provider <name>` / `--model <name>` | AI provider and model of this run |
| `--project-name <name>` | Entry of the configuration to use (default: the name of the folder) |
| `--home` | Generate `gitpagedocshome/` (static + .env + Dockerfile) |

## Generated output

- `gitpagedocs/config.json` – root config
- `gitpagedocs/icon.svg` – default icon
- `gitpagedocs/langs/<lang>.json` – UI strings of each language
- `gitpagedocs/docs/versions/<ver>/config.json` – per-version routes
- `gitpagedocs/docs/versions/<ver>/{en,pt,es}/md/*.md` – markdown docs
- `gitpagelayouts/` – only with `--layoutconfig` (folder configurable with `--layouts-dir`)

## Examples and command boundaries

```bash
npx @gitpagedocs/cli --no-interactive --owner octocat --repo handbook
npx @gitpagedocs/cli --layoutconfig --layouts-dir assets/layouts --no-interactive
npx @gitpagedocs/cli chat "Explain this project" --provider ollama --model llama3
npx @gitpagedocs/cli document folder src/api --push
npx @gitpagedocs/cli pages deploy --owner octocat --repo handbook --path docs
npx @gitpagedocs/cli mcp start
```

- `--version` and `-v` print the version, like `version`. The options are accepted before or after a command.
- `ai` asks the provider, the model, the languages, what to read (folders and files of the project, GitHub folders, web pages), the folder of the site and what the AI should know; it saves the answers as the settings of the project and writes the documentation. `document` writes with the saved settings; `document repo`, `document file <path>` and `document folder <path>` document one scope instead of the saved paths.
- The key of the provider is asked in a masked prompt on every run, or read from the provider's environment variable where nobody can answer. It stays in memory for that run and is never saved.
- `ai` ends by offering to publish; `document` publishes only with `--push`. Publishing writes the Pages workflow, commits the documentation folder and pushes. The repository is the `origin` of the clone, which has to be on GitHub; `--owner` and `--repo` name it for a clone that has no origin yet. Before anything is written, a publication stops when they name another repository than the origin, in a folder inside another git repository, and in a clone that is on no branch.
- When the folder already holds documentation of the project, the run says what it replaces or removes and asks first; where nobody can answer it stops unless `config.overwrite` is `true`. `config.backup` keeps a copy of what is replaced.
- When the provider stops answering before the documentation is complete, the run names what is missing and asks whether to write it all the same; where nobody can answer, nothing is written. A request that fails for a passing reason is sent again up to `config.ai.maxRetries` times first.
- Writing a site again leaves what is yours: every setting of `gitpagedocs/config.json` (the password included), the texts in `langs/`, `icon.svg` and the layouts folder. Without an AI, documentation the site can show stays too. Delete one of these files to have it written anew. A `config.json` that cannot be read stops the command, which names it.
- Files that were installed, built or generated, the documentation and the layouts of the project, files over 200 KB and files that hold credentials (`.env`, `.npmrc`, `*.pem`, `credentials.json`, `secrets.yml`) are never sent to a model.
- Sources larger than the context size are reduced to the passages most relevant to the documentation. `config.ai.contextChars` (default 120,000) changes the size.
- `chat --project` answers from the text files of the current directory, the same ones `document` reads: the passages most relevant to each question are sent with it and their sources are printed.
- `chat` accepts `--provider <name>`, `--model <name>` and `--system <prompt>`. With a question or piped stdin it answers once; a terminal without a question starts a conversation.
- `--home` builds `frontend/` from a runtime checkout and writes the static export plus supporting files into a folder inside the project (`gitpagedocshome/`, or `--output`). A folder holding files that are not an earlier home is replaced only after confirmation, or with `config.overwrite`. Installing the CLI alone does not supply `frontend/`.
- `pages actions` only configures the Pages source; `deploy`, `pages deploy` and `--push` commit and push. A printed URL does not mean the remote build has finished: check GitHub Actions.
- `update` checks npm and prints an installation command; it does not silently upgrade the CLI. With `config.autoUpdate`, a terminal is told once a day when a newer version exists.

## Configuration and credentials

Site display settings are in `gitpagedocs/config.json`. The settings of the CLI live in one file, `.gitpagedocsconfig` (settings only, never an API key), kept in `<home>/.gitpagedocs/` on Windows, macOS and Linux until `gitpagedocs config path <folder>` moves it. `global` holds what every project starts from; an entry of `projects` holds what one project changes (`provider`, `model`, `languages`, `paths`, `outputDir`, `contextPrompt`, `publishPath`); `config` says how the CLI behaves (`interactive`, `autoUpdate`, `versionControl`, `backup`, `overwrite`, `logging`, `documentation`, `ai`). `gitpagedocs config keys` lists every key and `config clear` removes the file. MCP uses its own project-local `.gitpagedocs-mcp.json` plus process environment; see the MCP page.

`gitpagedocs docs` updates only marker-bounded regions of README.md, CONTRIBUTING.md and SECURITY.md, preserving surrounding prose. `password` configures the documentation access key pair; client-side presentation controls do not make public repository files confidential.

> Version: 0.0.19
