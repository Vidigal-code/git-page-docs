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

Keep `cwd` at the repository root, where `gitpagedocs/` lives. A normal production build uses the Next.js runtime; `GITHUB_ACTIONS=true` enables `output: "export"` and writes `frontend/out/` with the repository base path. `GITHUB_REPOSITORY` and `GITHUB_SHA` also tell the site which repository and which commit it is built from (`NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY`, `NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT`): read by its address, that repository is the documentation of the site itself, read at that commit, and its HTML pages are not isolated like those of a visited repository.

## Structure (Feature-Sliced Design)

```text
frontend/
|-- package.json              # @gitpagedocs/frontend (private) — declares next/react/… deps
|-- next.config.ts            # output:export, basePath logic, transpilePackages
|-- tsconfig.json             # extends ../tsconfig.base.json (@/* → ./src/*)
|-- public/                   # static assets, robots.txt, sitemap.xml (export-safe)
|-- .env / .env.example       # GITPAGEDOCS_REPOSITORY_SEARCH, GITPAGEDOCS_PATH
`-- src/
    |-- app/                  # App Router: [[...repo]] catch-all, /ai, /code-studio, /introduction-guide, /source-viewer, layout, not-found
    |-- page-slices/          # page compositions: code-studio, docs-route, introduction-guide, source-viewer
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
