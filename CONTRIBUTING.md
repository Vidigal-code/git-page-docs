<!-- gitpagedocs:start -->
### Development

This is a pnpm + turbo monorepo: `frontend/` (Next.js viewer), `cli/` (the published `gitpagedocs` npm package), `tools/` (`@gitpagedocs/tools` shared core), and `mcp/` (`@gitpagedocs/mcp` server).

- `pnpm install` — install workspace dependencies
- `pnpm run typecheck` — type-check frontend + tools + mcp
- `pnpm run lint` — lint the project
- `pnpm run test:unit` — run the Vitest unit/integration suite
- `pnpm run test:cov` — unit tests with coverage
- `pnpm exec cross-env PORT=3100 pnpm run test:e2e` — Playwright frontend E2E on ports 3100 and 3101
- `pnpm run smoke:all` — CLI/contract/tools/mcp regression wall
- `pnpm run build` — build the Next.js production runtime; Pages export additionally requires its build environment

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
