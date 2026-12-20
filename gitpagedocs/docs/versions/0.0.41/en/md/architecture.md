# Architecture

A pnpm + turborepo monorepo where all business logic lives in one shared core (`tools/`); the frontend, CLI, and MCP server are thin consumers of it.

## Packages

- **frontend/** — Next.js viewer (Feature-Sliced: `app / widgets / features / entities / shared`); static export.
- **cli/** — the published `gitpagedocs` bin. `cli/src/` holds the commands (`commands/`), the conversations they share (`flows/`) and what they use (`ai/`, `config/`, `site/`, `publish/`, `ui/`); the generator of the starting site stays in `builders/`, `content/` and `data/`.
- **tools/** — `@gitpagedocs/tools`: `ai/ security/ crypto/ cache/ config/ logger/ errors/ filesystem/ documentation/ i18n/ ports/`.
- **mcp/** — `@gitpagedocs/mcp`: MCP tools + resources delegating to `tools/`.

## Main runtime modules (frontend)

- `frontend/src/app/[[...repo]]/page.tsx` — route parser, static params, shell selection (docs vs repository-search).
- `frontend/src/entities/docs/api/load-docs-data.ts` — local/remote config loading, version resolution, markdown parse, layouts + themes.
- `frontend/src/widgets/docs-shell/docs-shell.tsx` — UI rendering, language/version/theme state, URL sync, AI chat drawer mount.

## Security: session-only AI credentials

The `/ai` console and the chat drawer gate access behind a local password that derives (PBKDF2) an AES-256-GCM key; keys stay encrypted in the memory of the page and are decrypted only for each request. After `site.aiChatAutoLockSeconds` idle seconds (default 10; `0` disables), the conversations, the keys and the password are erased. The padlock of the chat only locks: keys and conversations stay encrypted until the password is typed. With `site.aiChatEraseOnLock: false`, the encrypted vault stays in `sessionStorage` until the tab closes and only the password is asked again. With `site.aiChatServer`, the provider key stays on your server and never reaches the browser. In the CLI the key is never written to disk: it comes from the provider's environment variable or a masked prompt, is sealed in memory for that run and destroyed when the command ends; keys stored by earlier versions are erased on the next run. Every provider receives the key in a request header, never in the URL.

## Data flow

1. Request route arrives (`/owner/repo/v/x.y.z` or local equivalent)
2. Config is resolved (local or remote repo)
3. Version config overrides base routes/menus
4. Markdown is loaded and converted to HTML
5. Layout template is resolved and CSS vars applied
6. Shell renders content + controls

## Reliability points

- fallback strategy for layout/template loading
- resilient markdown loading per language
- localStorage sync for user language/version/theme

> Version: 0.0.41
