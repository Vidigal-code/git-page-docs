# Git Page Docs — Frontend

The Next.js 15 App Router viewer for `git-page-docs` renders versioned, multilingual documentation with 254 themes, including 190 animated presets, an in-docs **AI chat drawer** and a standalone **`/ai` console**. GitHub Pages builds export plain HTML and static assets. The stack uses React 19, TypeScript 5.9 and Motion 13.

> This README covers the **frontend package only**. For the whole monorepo (CLI, MCP server, shared `tools/` core, deploy) see the [root README](../README.md).

## Where it lives

The frontend requires Node.js 20.9 or newer; the repository root, which builds it together with the CLI, requires Node.js 22.12 or newer.

The app lives in `frontend/` but is **built from the repository root** so the docs loaders can resolve `gitpagedocs/` via `process.cwd()`:

```bash
# from the repo root
pnpm dev                 # → next dev frontend with the repository-search home (http://localhost:3000/git-page-docs)
pnpm dev:e2e             # → next dev frontend opening the local docs directly (what Playwright runs)
pnpm build               # generate gitpagedocs/ + next build frontend
pnpm exec cross-env GITHUB_ACTIONS=true GITHUB_REPOSITORY=OWNER/REPO next build frontend
                         # Pages export: frontend/out/ (the workflow moves it to out/)
```

Keep `cwd` at the repository root, where `gitpagedocs/` lives. A normal production build uses the Next.js runtime; `GITHUB_ACTIONS=true` enables `output: "export"` and writes `frontend/out/` with the repository base path. `GITHUB_REPOSITORY` and `GITHUB_SHA` also tell the site which repository and which commit it is built from (`NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY`, `NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT`): read by its address, that repository is the documentation of the site itself, read at that commit, and its HTML pages are not isolated like those of a visited repository. Such a build also writes `site-files.json` (`app/site-files.json/route.ts`, a statically rendered Route Handler): every file the documentation of that repository asks for while it loads, as the commit holds it, read with `git` from the first clone that has the commit (`GITHUB_WORKSPACE`, then the folder of the build). The page of that repository reads that one file and asks the hosts of the repository only for what it does not hold; a build with no commit, or with no clone of it, writes an empty one and the page asks the hosts for everything.

## Structure (Feature-Sliced Design)

```text
frontend/
|-- package.json              # @gitpagedocs/frontend (private) — declares next/react/… deps
|-- next.config.ts            # output:export, basePath logic, transpilePackages
|-- tsconfig.json             # extends ../tsconfig.base.json (@/* → ./src/*)
|-- public/                   # static assets, robots.txt, sitemap.xml (export-safe)
|-- .env / .env.example       # GITPAGEDOCS_REPOSITORY_SEARCH, GITPAGEDOCS_PATH
`-- src/
    |-- app/                  # App Router: [[...repo]] catch-all, /ai, /code-studio, /create-docs, /introduction-guide, /source-viewer, layout, not-found
    |-- page-slices/          # page compositions: code-studio, create-docs, docs-route, introduction-guide, source-viewer
    |-- processes/            # ai-chat-settings, docs-loading, docs-routing, site-metadata
    |-- widgets/              # docs-shell, ai-chat-drawer (+ inactivity-lock-dialog), repository-source-browser,
    |                         #   search-shell-header, search-shell-layout, not-found-shell
    |-- features/             # ask-ai, ai-console, audio-player, video-playback, docs-access, route-authorization, route-guide,
    |                         #   language/theme/version selectors, quick-navigation, repository-search-form,
    |                         #   source-viewer-link, source-viewer-search, source-code-highlight, …
    |-- entities/             # docs (config/content/embed/layouts/theme), source-viewer
    `-- shared/               # ui (dropdown-selector, selection-dialog, confirm-popup, …), lib (media-playback, …), config, api
```

FSD import direction is checked by the root `eslint.config.mjs`, with warnings (`app → page-slices → processes → widgets → features → entities → shared`).

## What a page loads first

A page of the documentation carries what every page needs and asks for the rest when it is shown.

- **The cover** (`LazyHomeContainer`) brings the animation library with it. Its place is kept while it arrives, so the page does not move.
- **The source browser** and **the JSON context view** are loaded by the page that shows them. The entry of the containers (`content-type-containers/index.ts`) names neither the cover nor the source browser: naming them there would load them with every page.
- **The Markdown renderer** has an entry of its own, `@/entities/docs/markdown`. A page built ahead of time is already rendered, so only what renders Markdown in the browser imports it (the studio and the source browser), and the loader of a visited repository asks for it when it renders a page.
- **Code colors** come when a page has code. The highlighter (`features/source-code-highlight/lib/code-highlighter.ts`) runs the grammars as JavaScript expressions, so no WebAssembly engine is downloaded, and it fetches each language and theme when a code asks for it.
- **The icons every site starts with** are drawn from `shared/config/icons-baseline.json`, which keeps the drawing of each icon the default configuration names. An icon a site names beyond those brings its whole family, thousands of drawings, so `resolveReactIconByTag` looks in the kept drawings first. `pnpm run baseline:create` writes the file again; run it after changing a default icon or updating the icon library.
- Diagrams, PDF pages and the chat drawer are loaded the same way.

`tests/first-load-imports.test.ts` follows the static imports from the shell and fails when one of these comes back into the first load.

## Documentation studio

`/create-docs` (repository-search builds only; `src/app/create-docs`, `src/page-slices/create-docs`) edits a documentation in the browser. It opens with the official documentation, read at build time in the version its own settings open with (`readOfficialProject`, the server entry of the slice), and keeps what is written in IndexedDB between visits.

- **Two views.** The documentation, drawn by `DocsShell` itself through `loadMemoryDocsData` (`src/entities/docs/api/load-memory-docs-data.ts`), and a search of everything it has: containers, pages made of containers, menu items, settings and files. `ShellHost` (`src/widgets/docs-shell/model/shell-host.tsx`) is the seam the shell offers: through it the studio puts a bar above each container and each page made of several, controls inside each card of a list and a button under the list, a pencil and a bin beside each row of the menu, keeps the text of a program or of a diagram that was edited where it is drawn, and is told the page and the language being read. Of each container the shell says the route it shows now, the page it is read in and what a page made of several calls it, and it draws the bar right before the container, beside it. The shell leaves room for the bar of its host at the end of the page (`--docs-shell-bottom-inset`).
- **A bar above each container** (`ui/block-controls.tsx`, `ui/container-controls.tsx`). It edits what the container shows and its options, copies it below itself, moves it among what its page shows, gives it another page it shows after itself and removes it; `model/arrangement.ts` is what each of these does to the files. A container that shows several pages one at a time has the bar of the page being read: that page is edited, copied after itself and removed, the next page joins the same sequence, and moving still moves the container. A container that is removed takes the pages only it showed. A container of a type a page is not made of, as the source browser, is neither copied beside itself nor given pages. A menu item opens a container by its id, by a file of it or by the address it shows in place of one; whichever it names, it follows the container when that is edited, goes to the page a copy makes of it, and is removed with it only when nothing else answers to what it names. Moving is a button on every screen and a handle where a pointer drags. The bar follows its own width: it names its main buttons, keeps icons, or keeps the content button beside one that lists the rest at the center of the page.
- **Inside a container.** A links container and a downloads container have, in each card, what edits the card, copies it after itself, moves it and removes it, and under the list a button that adds one (`ui/card-controls.tsx`, `model/cards.ts`); a narrow card, and every card of a screen of 768 pixels or less, keeps the pencil beside a button that lists the rest at the center of the page. A change is made to the list of the language being read and to the list of every other language that has the same card at that place; the shell says the place a card has in its file (`places` of the list), which an entry the list leaves out does not change. A press is taken only while the page draws the list as it is (`drawn` of `useStudioDocs`), and the second press of a double one is not, since each would land on the card that took the place of the first. A list that is not written as JSON is edited as the file it is, so its cards have the pencil alone. A code container and a diagram container offer their own editor whatever their route says, and hand what was written to the studio when that editor closes or the container leaves the page (`use-kept-source.ts` in the shell, `model/sources.ts`): the loaded document says where its text is kept (`origin`), a file of its own or the `source` of a configuration, which is rewritten in a JSON file and in a script that writes it as one string.
- **A press on a container** opens what it shows to be edited while `Edit by click` is on, which it is when the studio opens (`ui/use-click-edit.ts`): a link is not followed and a frame or a player takes no press of its own, while the buttons and the fields of a container keep theirs. The editor opens where the press landed: at the card of a list, or with the caret where the text of the file says what was pressed (`placeOf` of `model/editor.ts`), which is the line as the page reads it or, where the file marks its words, the run of text under the press. Turned off, the documentation is used as its reader uses it. What an editor was opened from stays in sight: the page is scrolled, only as it has to, for what was pressed to be seen above an editor that stands under the page, or beside one at its side (`ui/use-pressed-in-view.ts`).
- **A row of the menu** is removed by its bin, after a question that names it, with the rows under it; the heading of a menu takes every row of that menu. What only those rows led to goes with them, a container with its files or a page made of several with the containers only it showed, and what something else still leads to stays (`model/menu-rows.ts`).
- **The bar of the studio** (`ui/dock.tsx`) undoes, redoes, adds and edits the content of the page being read on every screen, asking which when the page shows several containers or pages of a sequence; editing by a press, the header, the footer, the navigation, the menu, the look, the themes, the settings, importing, exporting, resetting and clearing are buttons where they fit and a list at the center of the page below 1024 pixels. It goes from one side of the window to the other at its end and is as tall as the room the documentation keeps for it, so nothing of the page shows around it. `model/site-sections.ts` says which settings and icons each part of the site is made of.
- **One part at a time, beside the page.** `PartEditor` is a dialog that is not modal (`src/shared/lib/use-panel-dialog.ts`): it stands at the side of a screen of 1200 pixels or more and under the page of a narrower one, and covers the page when its user asks. It has the form of a part above and the JSON of that part alone below, each writing the other, then a sheet for the file of each language: tabs where there is room, a list on a small screen. A text stays in the field it is written in however long it gets, and what the filter of the form found stays until the filter is another (`ui/json-form.tsx`), so neither the focus nor the field is lost in the middle of a word. A container that keeps what it shows among its options has no such sheet, so its content button opens the form at that option (`openingField` of `model/editor.ts`): the video, the audio, the PDF, the source browser, and an HTML container that shows the page of an address in place of a file (`showsAddress` of `model/containers.ts`), whose address is then written for each language. What is written is drawn at once: a moment after the last change the editor hands the part to the studio (`onDraft`), which draws the documentation with it and keeps the saved one until Save; Cancel, Escape and the close button leave the page as it was saved. The bar of the studio and the bars of the page leave the screen while a part is edited. The shell shows the theme and the container style the site starts with whenever those settings change (`followsStartingLook` of `ShellHost`), since what the address of the page says of the look wins over the site otherwise. `model/hints.ts` and `model/content-hints.ts` tell the form what a field is chosen from, what a new item starts as, what a part may be given or go without, which lists hold items inside one another (the menus) and which fields name an icon. `ui/field-pickers.tsx` puts beside a field what chooses its value: every icon of every family (`ui/icon-picker.tsx`, loaded when a field that names an icon is reached for), the color field of the browser for a color, and a list of what the documentation has for a field that is also written.
- **What the site draws.** Above the form of the header and of the navigation, `ui/control-list.tsx` lists what that part draws, one row each: the icon, which opens every icon there is, the name and a switch (`model/site-controls.ts`). The switches of the header write `site.headerControls`, the setting the shell follows to leave a control out (`showsHeaderControl` in `src/entities/docs`); the others write the setting that already turns their part on or off.
- **Themes and folders.** `model/themes.ts` keeps the list of themes of the project (`gitpagelayouts/config.json` and its templates): a theme is made as a copy of another, alone or as a light and dark pair, a template is brought in from a file (one that is no template, or is named as a theme there already is, is refused where it was chosen), and the official themes the site offers are chosen, each copied into the project. A copy the project changed stays as it is, whatever else is done to the themes, and goes when its theme is no longer offered; a template whose other mode is already a theme of the project (`<name>-dark` and `<name>-light`) is paired with it; what is ticked and not saved yet stays ticked while a template comes in. `readMemoryLayouts` (`src/entities/docs/api/layouts/read-layouts.ts`) draws a documentation in memory with its own list when it has one. `model/folders.ts` names the two folders of the project in `gitpagedocsconfig.json`: the files keep the standard names while they are edited, and take the names of the project when they are exported. A name is one the studio can write files under, and the one of the layouts is written once the project keeps themes of its own, since a site looks for a list in the folder it is told.
- **The model is plain data.** A project is its files by path (`model/project.ts`); every change returns a new one (`model/containers.ts`, `model/parts.ts`, `model/files.ts`), which is what makes undo, redo, reset and starting from nothing steps of one history (`model/use-project-history.ts`). A project whose configuration cannot be read is refused where it comes in.
- **What is brought in** (`readFiles` in `model/files.ts`) is files, a folder or a ZIP. Hidden files and folders are left out. Of a repository only its documentation is kept: its settings, its pages, its layouts and the file that names its folders, read under the standard names from wherever the repository keeps them; only what is kept counts against the limits of an import, and an archive says what it holds before anything is unpacked. The other archives the studio writes are not opened, which is said by name.
- **What is brought in is not the site.** A documentation in memory says so (`activeRepository.source: "memory"`): its HTML frames get no origin and its chat settings are not followed. `model/file-addresses.ts` gives each file an address by what the file is, so that nothing imported runs as the site that shows it.
- **Texts** are in `content/studio.content.json`, in English, Portuguese and Spanish, with the same keys.
- **The JSON context is written on export.** The studio starts without the JSON contexts of the official documentation, which repeat everything else; `model/json-context.ts` writes them again from the documentation as it is when it is exported, and is loaded only then.

## JSON context

`?jsoncontext=<file name>` shows the file that carries the whole documentation of one language (`src/features/json-context`), in place of the pages.

- **What builds the file is shared.** `@gitpagedocs/tools/json-context` builds it from a configuration through a port that reads files; the command line and the studio are its two adapters. The site only shows a stored file, so it imports the light entry `@gitpagedocs/tools/json-context/viewer`.
- **Where the file is.** Both loaders give `jsonContextFolders`, the address of the folder of each language of the version shown (`src/entities/docs/lib/json-context/json-context-address.ts`); the static build serves the `jsoncontext` folders as it serves downloads (`build/prepare-document-assets.ts`).
- **What the address asks for.** `requestedJsonContext` accepts one safe file name and follows `site.jsonContext.enabled`; `requestedJsonContextLanguage` takes the language from `lang`, then `menu`, then the one being read. The view is loaded on demand, after the password gate of a protected documentation, and never inside a page that hosts the documentation.
- **How it is shown.** As a `file`, the page is the text of the file and nothing else, the way a browser shows a JSON file: no heading, no button and no word of the site, so selecting the page and copying it takes the file as it is stored. As a `page`, the same text comes under its title, with what it holds and the ways to copy it, save it and go back. `requestedJsonContextView` takes the way from `jsoncontextview` in the address, then from `site.jsonContext.view`, which starts as `file`.
- **The button of the header.** `JsonContextButton` opens the file of each language in a dialog over the page and reads the dialog the first time it is pressed, so a page that never opens it carries only the button. `offeredJsonContext` (`src/widgets/docs-shell/model/json-context-control.ts`) says what a documentation offers: the file of each language that has a folder, by the name the site gives it, or nothing for a site that is written no file (`jsonContextAbsence` of `@gitpagedocs/tools/json-context/viewer`: the JSON context is off, or the site asks for a password). `site.headerControls.jsonContext` leaves the button out, as it does any control of the header. A file is fetched when its language is chosen; the tabs are the ones of the studio (`src/shared/ui/tab-list`).

## AI surfaces

Two independent surfaces share the same encrypted vault from `@gitpagedocs/tools`:

- **`/ai` console** (`src/app/ai`, `src/features/ai-console`) — full-page provider/model selection + chat.
- **Chat drawer** (`src/widgets/ai-chat-drawer`, `src/features/ask-ai`) — opens over the docs.

Both are gated by a **local password**: it creates/unlocks an AES-256-GCM vault (`src/shared/lib/ai-secure-storage.ts` → `EncryptedCredentialVault`), keys are kept encrypted in memory, or in the tab's `sessionStorage` (`gitpagedocs:vault`) with `site.aiChatEraseOnLock: false`, decrypted only for each request and erased when the tab or the browser closes — a vault that an earlier version persisted in `localStorage` is deleted when the one of `sessionStorage` is opened. The chat itself runs through the shared 14-provider AI core, so the service layer never reads keys from storage — credentials are injected per request.

**Inactivity auto-lock.** `useInactivityLock` (`src/shared/lib/inactivity-lock.ts`) measures the time without activity in the chat drawer and in the `/ai` console. `resolveAiChatSettings` (`src/entities/docs/lib/ai-chat-settings.ts`) reads `site.aiChatAutoLockSeconds` (default `10`, `0` disables) and `site.aiChatEraseOnLock` (default `true`). Before the limit, `InactivityLockDialog` (`src/widgets/ai-chat-drawer/ui/inactivity-lock-dialog.tsx`) opens centered over the drawer with a live countdown, focus trap (Tab/Shift+Tab/Escape), `aria-modal`, theme tokens and phone-width layout. The end of the idle time erases the conversations and the vault, kept in memory by `createMemoryStorage`; with `aiChatEraseOnLock: false` it only drops the in-memory password and the encrypted vault stays in `sessionStorage`. The padlock of the drawer always locks without erasing.

**Conversations.** `conversationsReducer` (`src/features/ask-ai/model/conversations.ts`) holds every conversation, its draft, its tab and the AI it may have chosen for itself; `useAiChat` keeps one request per conversation. `useChatVault` (`src/widgets/ai-chat-drawer/model/use-chat-vault.ts`) encrypts them with the keys when the chat locks, and as they change when the vault is in `sessionStorage`. `ChatTabs` and `ChatHistoryDialog`, which has pages, show them, and the gear of both opens `ConversationAiDialog`, which chooses the AI of one conversation. These dialogs share `useModalDialog` (`src/shared/lib/use-modal-dialog.ts`); the idle warning hides them without losing what was typed.

**Server of the site.** `site.aiChatServer` replaces the provider by a server that speaks the chat-completions format. `readServerSession` (`src/features/ask-ai/api/server-session.ts`) decides how a question proves who asks: the `HttpOnly` cookie of the server, or a JWT from `tokenEndpoint` or `tokenStorageKey`. Only the configuration of the site itself is read, never the one of a visited repository.

**Answers are untrusted.** `renderChatMarkdown` (`src/shared/lib/render-chat-markdown.ts`) sanitizes every message before it becomes HTML.

**Providers.** `src/shared/config/ai-config.ts` derives the drawer's provider/model options from `PROVIDER_CATALOG` (`@gitpagedocs/tools/ai`), so the picker uses the bundled model list and a stored model absent from that list is normalized to the provider default (`normalizeProviderAndModel`; Ollama models pass through). The catalog is not a live provider-availability check. Options are labelled `Provider · Model` (provider name from `langmenu`, model name from the catalog's `ModelDescriptor.label`), and `ProviderFields`, shared by `ApiKeyForm` and `ConversationAiDialog`, renders them through the shared `DropdownSelector` (the language/theme control) rather than a native `<select>`, whose popup ignores the theme.

**Theme tokens derived from the palette.** `entities/docs/lib/theme/to-css-vars.ts` emits, besides the layout colours, `--primary-foreground` (near-black on a light primary, white on a deep one, from WCAG luminance) and `--color-scheme` (the layout's `mode`, else read off the background) so primary buttons stay readable on every theme and native controls follow light/dark. `useDocumentThemeVars` mirrors them onto `<html>`, where `globals.css` applies `color-scheme: var(--color-scheme)`. `SharedLlmService` retries a whole failed attempt on transient statuses (408/425/429/500/502/503/504, `api/retry-policy.ts`, 3 attempts, exponential backoff) and keeps status-less errors status-less (no fake 500). Error messages rendered in the chat have no brackets and end with the `aiChatRetryHint` label ("Try again!").

## Documentation access gate

When `site.docsAccess.enabled` is set in `gitpagedocs/config.json` (via the `gitpagedocs password` CLI command), the whole documentation is blocked behind a full-page gate (`src/features/docs-access`). Visitors unlock with the **password or the private key**, verified against the stored public key with `verifyDocAccess` from `@gitpagedocs/tools/crypto/web` (double-hash SHA-256). The unlock is cached in `localStorage` (only the public hash), and a lock button in the sidebar re-blocks by clearing it. All gate/chat strings come from the language bundles (the `gitpagedocs/langs/<lang>.json` files that `site.languages` in `config.json` enables, folded into `site.langmenu` by `localizeConfig`; legacy inline `langmenu` still works).

## Theme backgrounds and introduction guide motion

The catalog contains 64 original themes, 20 standalone animated presets and 85 parallax families with both light and dark variants, including the 25 2027-inspired families and the 40 of the Horizon collection. The earlier entries retain their appearance. Paired entries share `supportsLightAndDarkModesReference`; the existing mode toggle resolves the matching entry by reference and mode.

`hideThemeSelector: true` fixes the `defaultTheme` family and hides its selector. It does not hide the light/dark control when a compatible pair exists. `defaultThemeMode` supplies the initial fallback; valid mode preferences from the URL, saved storage or the toggle can select either supported variant without replacing the fixed family. The toggle describes its destination mode and remains available through the mobile menu. Themes without a compatible pair retain their available mode.

`entities/docs` validates optional template `backgroundEffects` and merges `site.backgroundEffects.overrides` followed by `themes[themeId]`. Nested settings merge; `layers` replaces the array. The global `enabled: false` switch always disables the background. `features/theme-background` renders six seeded primitives: stars, streaks, Matrix characters, orbs, grids and waves. Particles use the native Web Animations API; Motion handles layer parallax. Pointer, scroll and resize events share at most one pending requestAnimationFrame update; idle input does not create a polling loop. Each particle retains its animation instance and phase while keyframes, speed or playback change, and cancels it on unmount. The shell loads the renderer dynamically when an active background needs it.

The shell owns playback state so a manual pause persists across theme changes and menu expansion. Its pause/resume control sits beside the navigation lock in the docs sidebar, collapsed rail and mobile menu; search pages place it in the header. `overrides.accessibility.showPauseButton` defaults to `true`; setting it to `false` hides the control without disabling the effect. `site.icons.backgroundAnimationPause` and `backgroundAnimationResume` support the usual icon/text, tag, size and theme-color settings. Reduced motion and hidden tabs suspend movement, including opacity and parallax; effects and listeners are cleaned up on unmount.

`backgroundEffects.performance.mode` accepts `auto` or `full`, following template → global overrides → per-theme overrides. Presets use `auto`: the whole background shares a budget of 8 particles at widths of at least 768 CSS pixels and 4 below that width, with a minimum of one per nonempty layer. Remaining slots are distributed deterministically according to layer counts. `full` displays all configured particles. An explicit `layers` override without a performance mode preserves its counts with `full`; set `auto` explicitly to adapt custom layers. Initially hidden particles do not create native animations until they become visible. Initialized particles stay mounted with their Web Animations paused so resizing can restore their phase. Density changes preserve colors, geometry, trajectories, blur/glow, speed and seed.

`/introduction-guide` (repository-search builds only) uses Motion for React (`motion`) through `src/page-slices/introduction-guide/ui/motion/`:

- `GuideMotionProvider` shares the manual pause state and operating system reduced-motion preference. It wraps the page in `MotionConfig` and `LazyMotion features={domAnimation} strict`, so the guide uses the lightweight `m.*` components.
- When the active theme has no configured background, `GuideParallaxBackdrop` draws three blurred glows tinted with `--primary` / `--secondary`. A configured theme background replaces this decorative backdrop so its pause control governs all background motion. The hero content still drifts and fades as it leaves the viewport; `GuideReveal` fades each section in once with `whileInView`.
- Distances, durations and easing live in `model/motion-config.ts`. The reduced-motion subscription has a stable server snapshot for hydration. The shared enabled state disables parallax, makes revealed content immediately visible and pauses the selected theme background; a system reduced-motion preference takes precedence over the manual control.

- `GuideHero` and its title are visible from the first render without blur or a per-character entrance. Words remain grouped visually and a visually hidden copy exposes one accessible heading. Optional hero movement uses small `HERO_PARALLAX.depthPx` offsets as the reader scrolls away.
- `GuideStory` (`ui/story/`) shows complete, stationary chapters before the full guide. Wheel/trackpad gestures, keyboard steps and vertical swipes select one chapter at a time; the chapter rail jumps immediately. The scrollbar still selects a chapter from page position, a skip link reaches the full guide, and short landscape viewports use a stacked layout. Back to top jumps immediately and focuses the hero.

## Media playback

`shared/lib/media-playback` holds the page-wide playback arbiter: every player registers a `pause`
and calls `claim` before it starts, which pauses all the others. The radio and the audio tracks
(`features/audio-player`) and the route videos (`features/video-playback`) use it, so with
`site.mediaExclusivePlayback` (default `true`) only one of them sounds at a time.

Native Web Speech narration participates in the same coordination: starting narration pauses other audible media, and starting another source stops narration. Voice, rate and volume controls are shared between the document and its focus view while mounted. Narration starts only after a user action and depends on voices available through the browser.

`features/video-playback` picks a controller per source (`resolveVideoProvider`): the official YouTube
IFrame Player API attached to the existing iframe (`enablejsapi=1&origin=…`; it falls back to the
generic rule if the script cannot load), the Vimeo player `postMessage` protocol, the native media
`play` event, or, for any other embed, focus moving into the iframe (paused by reloading it).
`useVideoPlayback` wires the controller to the arbiter and rebuilds it when the source changes; the
page origin comes from `usePageOrigin`, empty in the static render so the exported markup stays
stable. A route video with `video.muted: true` starts without sound and stays out of the rule.

## Documents, navigation and containers

Markdown fences marked `mermaid` render diagrams in documentation pages, focus mode and source-viewer previews. Mermaid 11.17.2 loads only in the browser when needed and follows the active light or dark mode. Strict security disables diagram click actions and callbacks; diagram declarations cannot relax protected settings or the limits of 50,000 source characters and 500 edges. Invalid, oversized or failed diagrams remain readable as code. Add `accTitle` and `accDescr` for accessible SVG descriptions; source copy/download preserves the original Markdown.

The source viewer follows GitHub repository browsing with a repository/branch header, path breadcrumbs, directory tables and expandable sidebar folders. Selecting a file gives its code or Markdown preview the main panel; the initial README appears below the root listing. Compact screens can collapse file navigation, and long code scrolls inside the viewer. The existing repository tree supplies directory entries without per-file metadata requests.

Version configs support Markdown, HTML, video, audio, source-viewer and PDF routes. `pages[].blocks` composes ordered, repeatable Markdown/HTML/video/audio/PDF blocks into one destination; each block references an existing route. Recursive `submenus` can have their own Markdown destination, with a title link and separate expand control. Breadcrumb ancestors navigate to those parent documents; their spacing leaves 1.75rem (28px at the default root font size) above and below the trail. The accessibility panel has 1rem of vertical margin, and the document heading block leaves 1.5rem before its content. Above 1024px, the document guide fits its entries instead of stretching to the article height, and a small theme-colored bar follows the active section. Smaller layouts retain their existing dimensions.

With the navigation padlock unlocked, Previous and Next center the active item inside the desktop sidebar or mobile drawer, within its available scroll range. Opening, unlocking or resizing the menu centers it too. The document does not scroll with the menu. Manual menu scrolling survives unrelated renders and a locked menu preserves its position. The responsive checks cover widths of 280, 320, 344, 390 and 768 CSS pixels, including folding and orientation changes.

`site.documentNavigation.position` groups Previous, Next and Back to top at the document footer. It accepts `left`, `center` or `right`, defaulting to `center` for omitted or invalid values. The group retains its order and alignment on desktop and mobile. `site.backToTop` independently controls whether the top arrow appears on a long page; the introduction-guide arrow keeps its existing position.

Routes for Markdown, HTML, video, audio and PDF can define ordered `pagination.items` referencing routes of the same type. Each container selects its own file without changing the page URL. `site.containerPagination` defaults to bottom/right icon controls for first, previous, next and last plus a current/total count; route options override enablement, placement, alignment, appearance, labels and individual controls. Focus mode keeps Markdown file pagination available, and Ctrl+K can open available items in their owner container. The generated page 50 demonstrates all five types; `container-pagination.md` documents the contract.

A container can end with a button that returns to the top of a long page. `site.containerBackToTop` holds its options for every container (`enabled`, `minPageHeightViewports`, `alignment`, `display`, `icon` and `iconSize`) and is off by default; `backToTop` on a route overrides them for that container, option by option, and invalid values fall back to the site and then to the shipped defaults. The button shares one row with the pagination that closes the container, right after its controls, and follows the alignment of that pagination; alone, it follows its own. It is offered where the page is what scrolls, so a container in fullscreen does not show it. The generated page 50 turns it on in its PDF container.

`routesMd[].routeGuideTags` chooses safe element types for the automatic Markdown guide after sanitization. The official pages explicitly use `h1`, `h2` and `h3`; omission retains the six legacy heading levels and `[]` disables automatic entries. `routeGuideBrand` enables automatic indexing and `routeGuideSpecificBrand` filters eligible IDs. Labels prefer `title`, then `alt`, then visible text and are limited to 96 characters plus an ellipsis. Duplicate destinations are resolved and links into collapsed `details` open their disclosure ancestors. See `route-guide.md` for examples and validation rules.

`routesMd[].markdownMarkers` selects visible text or Markdown elements and always combines a theme-aware highlight with a scrolling index link. Configure exact `text` or scoped CSS `selector`, unique `id`, one-based `occurrence`, localized `label`, enablement and color overrides. Shared defaults live in `site.markdownMarkers`. Markers remain available with `routeGuideTags: []` or `routeGuideBrand: false`; their explicit labels take precedence when an automatic entry shares the target. Repeated Markdown blocks receive unique targets; copy/download retains the original source. See the generated `markdown-markers.md` reference.

The native focus dialog supports Markdown source copy/download and first/previous/next/last navigation for both documents and sections. Authorized Markdown blocks from a composed page remain readable in order. PDF preview, download and new-tab actions fetch and validate PDF bytes and use an `application/pdf` Blob; external files need CORS, and browser viewer/pop-up capabilities still apply. Local PDFs and supported native audio/video files under `gitpagedocs/` are staged into public assets during dev/build, respecting the deployment subpath. Remote repository loaders resolve native media against raw-file URLs.

Language, theme, version, focus, Ctrl+K, PDF actions and footer navigation support `site.icons` configuration. `versionSelector` defaults to `LuGitBranch`; `reactIcon: false` shows the selected version text. It is hidden for zero/one unique version. The selector keeps a localized accessible name; its tooltip includes the selected version. The chat title icon has no circular background or shadow and retains its configured size and theme color.

Standalone headers resolve `SITE_CONFIG_DEFAULTS` before remote settings arrive, including documentation loading, repository opening, the introduction guide and not-found states. Missing or failed settings keep icon defaults; an explicit text preference in a loaded configuration remains authoritative. Search, source-viewer and documentation pages receive normalized settings through their data-loading boundary. The `/ai` console has its own interface and does not consume this shared header.

## Environment

`.env` (frontend-local; copy from `.env.example`):

| Variable | Purpose |
| --- | --- |
| `GITPAGEDOCS_REPOSITORY_SEARCH` | `true` shows the repo-search home; `false` opens docs directly (typical local dev, and what the workflow of a project uses) |
| `GITPAGEDOCS_PATH` | Optional subpath the site is served under: `localhost:3000/<path>` in local dev, `/<repository>/<path>` on GitHub Pages |

With `GITHUB_ACTIONS=true` the build is a static export under the name of the repository. Its home searches repositories unless `GITPAGEDOCS_REPOSITORY_SEARCH` is `false`: then it is the documentation, and each version also has a page at `/v/<version>/`.

## Testing

End-to-end specs live in the repo-root `e2e/`. Playwright starts two dev servers: `pnpm dev:e2e` (local docs mode, on `PORT`) for the docs shell specs, and `pnpm dev:e2e:guide` (repository-search mode, on `PORT + 1`, build folder `frontend/.next-guide`) for the introduction guide, which only exists in repository-search builds. The `desktop`/`mobile` projects run against the first, `guide-desktop`/`guide-mobile` against the second.

```bash
# from the repo root
pnpm run test:e2e                   # all projects
PORT=3100 pnpm run test:e2e         # ports 3100 and 3101 when 3000 is taken
```

- `e2e/ai-console.spec.ts` and `e2e/ai-chat-drawer.spec.ts` verify the password gate, the encrypted session vault (no plaintext key in `sessionStorage`, nothing in `localStorage`), and reload behavior. The second one also covers the pages of the history and the AI of each conversation, from 320px to a desktop.
- `e2e/docs.spec.ts` checks the docs home renders with no horizontal overflow.
- `e2e/audio-playback.spec.ts` covers the audio route's centered fullscreen view and the mutual exclusion between the route player and the header radio.
- `e2e/media-playback.spec.ts` plays the YouTube route video over the header radio and back (needs network access to youtube.com).
- `e2e/introduction-guide.spec.ts` checks the guide's backdrop, reveal and layout across light, dark and white-primary themes.
- `e2e/animated-themes.spec.ts` covers the catalog, light/dark pairing, theme backgrounds, pause/resume, reduced motion and narrow screens.
- `e2e/ai-chat-title-icon.spec.ts` checks the transparent chat title icon in light/dark themes and desktop/mobile layouts.

## Static export notes

- Pages builds use `output: "export"`, without a server runtime; `images.unoptimized` is required and respected.
- SEO files are **static** (`public/robots.txt`, `public/sitemap.xml`) — dynamic `app/robots.ts`/`sitemap.ts` routes break `output: export`.
- The deployed site shape and public URLs are documented in the [root README](../README.md#url-routes-and-query-parameters).
