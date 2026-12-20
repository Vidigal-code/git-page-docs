# git-page-docs: agent guide

General engineering rules (SOLID, Clean Code, skills and static analysis) are defined in the global `AGENTS.md`; this file covers repository-specific requirements.

## Stack

pnpm + Turborepo: `frontend/` (Next.js App Router, static export, Feature-Sliced Design), `cli/` (`@gitpagedocs/cli`), `tools/` (`@gitpagedocs/tools`, shared core), and `mcp/` (`@gitpagedocs/mcp`). Commands are in `package.json`; architecture is documented in `README.md` and `frontend/README.md`.

## Change workflow

1. **TDD**: create the first failing test in `D:/Prompts/tdd/files` (Vitest harness with a `node_modules` junction to this repository). Once it passes, move the scenario into the repository's test suite and empty the draft directory.
2. **Validation**: run `pnpm run typecheck`, `pnpm run lint`, `pnpm exec vitest run`, `pnpm run smoke:all` (includes `baseline:check`), `pnpm run build`, and `PORT=3100 pnpm run test:e2e`. Port 3000 belongs to Docker Desktop; never stop that process.
3. **Static analysis**: analyze each changed file, following the global `AGENTS.md`.
4. **Report**: write a Portuguese summary in `D:/Prompts/tdd/report/<date>-<topic>.md`.

## Generated artifacts

- UI strings (`langmenu`) and default configuration live in `cli/data/`. After changing them, run `pnpm run baseline:create`, which writes `gitpagedocs/` from nothing and then the baselines, and copy `gitpagedocs/` into `tools/gitpagedocs/`. The command itself leaves a site that exists as it is: its settings, its texts, its icon and its pages.
- Markdown pages under `gitpagedocs/docs/versions/<version>/` are generated from `cli/content/docs-{en,pt,es}.mjs`: edit the templates.
- Managed regions in README, CONTRIBUTING and SECURITY come from `tools/src/documentation/sections.ts`, generated with `node cli/index.mjs docs`.
- Layout sources live in `gitpagelayouts/source/`, a configuration in several files joined through `extends`: `config.json` names the others and holds `fallbackLayoutIds`, `base.json` holds shared values, and each `layouts/<family>.json` holds the layouts of one theme family (catalog metadata, colors and overrides; a layout that names another in `extends` writes only what differs, and the texts of `overrides` name the colors of the palette). `pnpm run layouts:sync` generates `gitpagelayouts/config.json` (the joined index sites read; never edit it by hand), `templates/` and their documentation.

## Compatibility

Official versions start at `0.0.1`: configurations and data from that version onward must remain compatible. Earlier formats (1.1.x) are unsupported.
