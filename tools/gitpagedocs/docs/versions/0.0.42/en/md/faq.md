# FAQ

## Why are remote repositories not opening locally?

Check:

- `GITPAGEDOCS_REPOSITORY_SEARCH=true` in `.env`
- target repo contains `gitpagedocs/config.json`
- target repo markdown paths match its routes config

## Why does a version path return wrong content?

Check:

- `versionControl.versions[*].path` in `gitpagedocs/config.json`
- that version config has valid `routes` and `menusHeader`
- markdown files exist for each language

## Why does theme selection not apply correctly?

Check:

- `gitpagelayouts/config.json` references valid template files
- template ids are unique
- selected theme exists in loaded themes map

## Why can GitHub Pages behave differently from local?

Because GitHub Pages build mode enables repository-search home and static-export specific behavior.

## Why does an icon still show text?

Set `site.icons.<control>.reactIcon` to the boolean `true`, with an exact React Icons export name in `tag`. languageSelector, themeSelector, versionSelector, focusMode, quickNavigation, pdfDownload, pdfOpenInNewTab, documentPrevious and documentNext use icons by default; set any entry to `false` for text. Flat `Icon*ReactIcones` fields of earlier releases are no longer read. Check whether the feature itself is disabled, such as `hideThemeSelector`, `focusMode` or the PDF action flags.

## Why do menu children or breadcrumbs differ?

`nestedMenusEnabled: false` intentionally flattens destinations. Check `submenus`, language objects and `pathClick`, then confirm that referenced pages exist and are accessible. Breadcrumbs use `RouteGuide` with route > version > site priority. `routeGuideBrand` controls the heading outline instead.

## Why is narration silent or interrupted?

Check browser support, available voice, language, volume and system output. Voices can load asynchronously or require a remote service. With `mediaExclusivePlayback: true`, another audio/video source stops narration by design. Switching documents cancels the old speech. See Accessibility for setup.

## Why does the MCP command wait or a tool fail?

`mcp start` waits for an MCP client over stdio; it is not a terminal chat prompt. Confirm the process cwd and use the published CLI entry or `mcp/src/bin.ts`. Filesystem/catalog tools need no provider, but generation requires credentials in the MCP process environment. `.gitpagedocsconfig` and `.env` are not loaded automatically; inspect `isError` and the client's stderr log.

## Why did regeneration change my pages?

A generation replaces the pages and the routes of the versions it writes; it says which ones and asks first when they are not the bundled ones. The settings of `config.json`, the texts in `langs/`, the icon and the layouts stay. With `config.backup`, the pages that were replaced are in `<home>/.gitpagedocs/backups/<project>/`. Review changes in Git and keep project-specific content in your chosen source files. In this repository, edit `cli/content/docs-{en,pt,es}.mjs` and route metadata before regeneration; do not edit generated copies as the only source.

> Version: 0.0.42
