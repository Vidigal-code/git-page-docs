import { PACKAGE_VERSION } from "../contracts/doc-versions.mjs";
import { practicalEn } from "./practical-en.mjs";
import { operationsEn } from "./operations-en.mjs";
import { overviewsEn } from "./overviews-en.mjs";
import { CONTENT_BLOCKS_DOCS } from "./content-blocks.mjs";
import { MERMAID_DOCS } from "./mermaid-docs.mjs";
import { CODE_DOCS } from "./code-docs.mjs";
import { DOWNLOADS_DOCS } from "./downloads-docs.mjs";
import { LINKS_DOCS } from "./links-docs.mjs";
import { HOME_DOCS } from "./home-docs.mjs";
import { PARENT_MENU_JSON } from "./configuration-examples.mjs";
import { THEME_BACKGROUND_DOCS } from "./theme-backgrounds.mjs";
import { THEME_LOOK_DOCS } from "./theme-look.mjs";
import { PAGINATION_DOCS, PAGINATION_FIRST_DOCS } from "./container-pagination.mjs";
import { CONTAINER_BACK_TO_TOP_DOCS } from "./container-back-to-top.mjs";
import { CONTAINER_OPTIONS_DOCS } from "./container-options.mjs";
import { DOCUMENT_LINKS_DOCS } from "./document-links.mjs";
import { DOCUMENTATION_STUDIO_DOCS } from "./documentation-studio.mjs";
import { MARKDOWN_MARKER_DOCS } from "./markdown-markers.mjs";
import { MARKDOWN_GUIDE_DOCS, RESPONSIVE_LAYOUT_DOCS } from "./markdown-guide.mjs";
import { JSON_CONTEXT_DOCS } from "./json-context.mjs";
import { MODERN_STYLE_DOCS } from "./modern-style.mjs";

export const docsEn = {
    containerPagination: PAGINATION_DOCS.en,
    paginationFirst: PAGINATION_FIRST_DOCS.en,
    markdownMarkers: MARKDOWN_MARKER_DOCS.en,
    routeGuide: MARKDOWN_GUIDE_DOCS.en,
    responsiveLayout: RESPONSIVE_LAYOUT_DOCS.en,
    ...practicalEn,
    ...operationsEn,
    ...overviewsEn,
    contentBlocks: CONTENT_BLOCKS_DOCS.en,
    containerOptions: CONTAINER_OPTIONS_DOCS.en,
    documentationStudio: DOCUMENTATION_STUDIO_DOCS.en,
    mermaid: MERMAID_DOCS.en,
    code: CODE_DOCS.en,
    downloads: DOWNLOADS_DOCS.en,
    home: HOME_DOCS.en,
    links: LINKS_DOCS.en,
    pdf: `# PDF documents

PDF is a first-class content type alongside Markdown, HTML, source code, video and audio. The viewer uses the browser's native PDF preview; on narrow and touch screens it draws the pages itself, at the width of the container. Download and open-in-new-tab actions remain independently configurable.

## Included English project guide

The scaffold includes [GitPageDocs project guide (PDF, English)](https://github.com/Vidigal-code/git-page-docs/blob/main/cli/content/assets/gitpagedocs-project-guide.pdf). It explains the project, packages, configuration, icons, focus mode, narration, CLI, MCP and deployment. The PDF is in English; the reference page is translated into English, Portuguese and Spanish.

The CLI copies the bundled PDF bytes into \`gitpagedocs/docs/versions/<version>/en/pdfs/gitpagedocs-project-guide.pdf\`. All three language paths in the example point to this English file. To provide translations, add the translated PDFs and change each language path.

## Site defaults

Add this block inside \`site\` in \`gitpagedocs/config.json\`:

\`\`\`json
{
  "pdf": {
    "enabled": true,
    "previewEnabled": true,
    "downloadEnabled": true,
    "openInNewTabEnabled": true
  }
}
\`\`\`

\`enabled\` is the master switch for PDF content. The other fields control the preview, download button and new-tab button. Every field defaults to \`true\` when omitted, including older configurations.

Action precedence is \`route.pdf.<flag>\` > \`site.pdf.<flag>\` > \`true\`. An explicit route \`true\` enables that action even when its site default is \`false\`; \`site.pdf.enabled: false\` still disables PDF content everywhere. A missing path for the selected language makes the PDF unavailable; there is no automatic language fallback.

PDF actions use icons by default. Configure \`site.icons.pdfDownload\` (\`LuDownload\`) and \`site.icons.pdfOpenInNewTab\` (\`LuExternalLink\`) independently with \`reactIcon\`, \`tag\`, \`size\`, \`colorDark\` and \`colorLight\`. For example, \`"pdfDownload": { "reactIcon": false }\` shows download text while the new-tab action remains an icon. Changing appearance does not change the action flags above.

## Route and menu example

In \`gitpagedocs/docs/versions/0.0.60/config.json\`, keep route and menu arrays at the top level:

\`\`\`json
{
  "routesPdf": [{
    "id": 23,
    "title": { "en": "Project guide (English)", "pt": "Guia do projeto (inglês)", "es": "Guía del proyecto (inglés)" },
    "pdf": {
      "pathPdf": {
        "en": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf",
        "pt": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf",
        "es": "gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf"
      },
      "previewEnabled": true,
      "downloadEnabled": true,
      "openInNewTabEnabled": true
    }
  }],
  "menusHeaderPdf": [{
    "id": 23,
    "en": { "title": "Project guide (English)", "pathClick": "page:23" },
    "pt": { "title": "Guia do projeto (inglês)", "pathClick": "page:23" },
    "es": { "title": "Guía del proyecto (inglés)", "pathClick": "page:23" }
  }]
}
\`\`\`

The \`pdf.pathPdf\` map selects the file for the current language. Use \`page:<id>\` in PDF menu destinations. The same recursive \`submenus\` structure used by other menus is supported. The scaffold reserves ID 23 for the PDF example and ID 24 for this Markdown reference; use unique IDs for additional pages.

The optional route flags live inside \`pdf\`. Shared presentation, \`container\`, \`routeGuide\` and authorization options remain route-level fields. \`routeDefaults\` also applies to PDF routes. Add \`"pdf": 5\` to \`hierarchyPage\` and \`hierarchyMenu\` to position PDFs after audio; change the order values to suit your site.

## Files and deployment

PDFs and supported native audio/video files under the repository's \`gitpagedocs/\` tree are copied into the viewer's public assets when Next.js starts or builds. The URL respects the configured deployment subpath on GitHub Pages. Keep these files tracked in Git and publish them with the generated documentation. Assets outside \`gitpagedocs/\` must already be in the viewer's \`frontend/public/\` directory or be reachable through an HTTP(S) URL.

Use the binary PDF URL, not an HTML repository preview URL. For remote repositories, the configured path resolves against that repository. Preview, download and opening a new tab fetch the file bytes, so an external server must allow CORS for all three actions. The viewer validates the PDF signature and creates a temporary \`application/pdf\` Blob URL. Preview and new-tab viewing use the browser's native PDF viewer; the origin server's framing policy and MIME/disposition headers do not control the Blob view.

The new-tab button opens the validated PDF Blob instead of navigating to the raw repository URL. This also works when preview is disabled: loading starts when the reader downloads or opens the document. Previously loaded bytes are reused for the current PDF. Network/CORS failures, invalid PDFs and blocked new tabs produce a visible error; there is no automatic fallback to the raw URL. Native PDF support and the browser's own download preferences still determine how the new tab displays the file.

## Reading and troubleshooting

- Native PDF controls, keyboard support, zoom and page navigation depend on the browser's PDF viewer. Some mobile browsers open or download the file instead of embedding it.
- Preview does not convert the PDF to Markdown. Markdown focus mode, section navigation, copy-as-Markdown and narration operate on Markdown documents, not the embedded PDF.
- Disabling preview can keep the download and new-tab actions available. Turning off every PDF action leaves no interactive PDF control.
- A disabled button is not access control. Publicly hosted PDFs remain downloadable by URL. Use protected hosting for confidential documents.
- If a preview is blank, verify that the path returns a PDF and that CORS permits access, then try the new-tab action. Allow pop-ups for the site if the browser blocks that action. Download and new-tab failures are reported on the page.
`,
    index: `# Git Page Docs

Git Page Docs is a multilingual documentation runtime for repositories that ship a \`gitpagedocs/\` folder.

## What this project delivers

- Multilingual markdown rendering (\`en\`, \`pt\`, \`es\`)
- Version-aware docs routing (\`/v/:version\`)
- Theme system with JSON templates
- Local and GitHub Pages execution modes
- Optional repository search + remote rendering

## Folder contract

The runtime expects this structure:

- \`gitpagedocs/config.json\`
- \`gitpagedocs/docs/<lang>/*.md\`
- \`gitpagedocs/docs/versions/<version>/config.json\`
- \`gitpagedocs/docs/versions/<version>/<lang>/md/*.md\`
- \`gitpagelayouts/config.json\` (only with \`--layoutconfig\`)
- \`gitpagelayouts/templates/*.json\` (only with \`--layoutconfig\`)

## Quick navigation

- Open **Getting Started** for local setup.
- Open **Configuration** for full \`config.json\` explanation.
- Open **Deployment** for local, server, and GitHub Pages behavior.
- Open **Architecture** for code map and data flow.
- Open **Themes and layouts** for template authoring details.
- Open **Authorized routes** for key, roles, and external auth setup.
- Open **FAQ** for troubleshooting.

## Detailed references

- **CLI reference**: installation, every command and compatibility flags.
- **MCP server**: client setup, all 22 tools, 7 resources and provider configuration.
- **Navigation and nested menus**: recursive trees, URLs and breadcrumb overrides.
- **Ordered content blocks**: repeat and reorder Markdown, HTML, video, audio and PDF in one page; independently position configured titles and descriptions.
- **Focus mode**: copy/download Markdown and section/document navigation.
- **Accessibility and narration**: browser voices, controls and media interaction.
- **PDF documents**: native previews, download/new-tab controls and the included English guide.
- **Configuration recipes**: a complete multilingual site and a menu with sections inside sections.
- **Migration and compatibility**: upgrade configurations from 0.0.1 onward while preserving your content.
- **Troubleshooting**: UTF-8, local and Pages paths, PDF loading, browser voices and MCP startup.
- **Contributing and validation**: source files, generation, public contracts and release checks.
- **HTML containers**: local and external pages, route/menu configuration and the interactive DOOM example.

The generated menu keeps Getting Started and Project overview first. Guides contains Configure your site, Read and explore, and Automate and integrate; each category contains its related pages. Operations and development groups publishing, maintenance and contribution guides. Git and GitHub contains the repository examples. Categories can contain further categories without a fixed nesting limit.
`,
    gettingStarted: `# Getting Started

Git Page Docs separates the documentation files from the viewer. Install the CLI to create the files; use the official viewer, GitHub Pages or a checkout of the runtime to display them.

## Requirements and installation

Use Node.js 22.12 or newer for the CLI and to develop or build the runtime from its repository; the MCP server and the shared tools, used on their own, support Node.js 20 or newer. Git is needed for publishing; GitHub CLI is needed when asking the CLI to configure Pages automatically.

\`\`\`bash
npm install --save-dev @gitpagedocs/cli
npx gitpagedocs --no-interactive --owner YOUR_USER --repo YOUR_REPOSITORY
\`\`\`

For a one-off run, use \`npx --yes @gitpagedocs/cli --no-interactive --owner YOUR_USER --repo YOUR_REPOSITORY\`. For a global command, use \`npm install -g @gitpagedocs/cli\`, then \`gitpagedocs\`. Run from the repository root.

## Generated contract

- \`gitpagedocs/config.json\`: site options and version references.
- \`gitpagedocs/langs/{en,pt,es}.json\`: UI strings.
- \`gitpagedocs/docs/versions/<version>/config.json\`: routes and menus.
- \`gitpagedocs/docs/versions/<version>/{en,pt,es}/<kind>/\`: what each language shows, kept apart by kind: \`md/\` (Markdown pages), \`html/\` (HTML pages), \`mmd/\` (diagrams and their configuration), \`code/\` (programs and their configuration), \`pdfs/\` (PDF files) and \`audio/\` (audio files). Filenames stay in English across languages. The viewer reads the path written in each route, so a version kept in one folder per language still opens.
- \`gitpagedocs/icon.svg\`: site icon.
- \`--layoutconfig\` additionally writes \`gitpagelayouts/\`; use \`--layouts-dir\` to change that directory.

The generator writes configuration and content; it does not install a Next.js application into your repository. Rerunning it writes the scaffold files again: review the Git diff before keeping changes to hand-edited documentation.

## Read and publish

Commit and push the generated folder, then open \`https://vidigal-code.github.io/git-page-docs/YOUR_USER/YOUR_REPOSITORY/\` for a public repository. To publish your own site, authenticate with \`gh auth login\`, then run \`npx gitpagedocs pages deploy --owner YOUR_USER --repo YOUR_REPOSITORY\`. This generates files, commits and pushes; inspect the resulting GitHub Actions run. See Deployment for the subpath and workflow contract.

## Develop the viewer locally

The following commands belong to a checkout of Git Page Docs, not to a repository containing only generated files:

\`\`\`bash
git clone https://github.com/Vidigal-code/git-page-docs.git
cd git-page-docs
corepack enable
pnpm install --frozen-lockfile
pnpm dev
\`\`\`

The repository pins pnpm in \`packageManager\`. \`pnpm dev\` enables repository search; \`pnpm dev:e2e\` uses the local documentation. For a production build, run \`pnpm start\`: it builds the site and serves it at \`http://localhost:3000/git-page-docs/\`. Use \`PORT=3100\` in the process environment when port 3000 is occupied.

## Next steps

Use the Documentation studio to edit a documentation in the browser; Configuration for languages, icons, navigation, focus and narration; Functionalities for CLI and MCP; Themes and layouts for visual tokens; FAQ for diagnostics.
`,
    projectOverview: `# Project Overview

Git Page Docs is a **pnpm + turborepo monorepo** that turns a repository's \`gitpagedocs/\` folder into a multilingual, versioned documentation site — with an integrated AI assistant and a Model Context Protocol (MCP) server.

## Monorepo packages

- **frontend/** — Next.js 15 (App Router, React 19) documentation viewer, static-exported for GitHub Pages.
- **cli/** — the published \`@gitpagedocs/cli\` npm package (\`npm install -g @gitpagedocs/cli\`): scaffolds the docs contract, generates docs with AI, configures Pages, and runs the MCP server.
- **tools/** — \`@gitpagedocs/tools\`, the shared business-logic core: the 14-provider AI system, session-only secrets and the browser's encrypted session vault, the config loader, caches, and the logger.
- **mcp/** — \`@gitpagedocs/mcp\`, a Model Context Protocol server (22 tools + 7 resources).
- **gitpagedocs/** — the user contract: \`config.json\`, versioned docs, and layouts.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript; static export for GitHub Pages
- gray-matter + marked + hast-util-sanitize for Markdown; react-icons
- pnpm workspaces + turborepo; Vitest + Playwright; ESLint

## Highlights

- Multilingual (\`en\`, \`pt\`, \`es\`) and version-aware routing (\`/v/:version\`)
- 14-provider AI system (OpenAI, Anthropic, Gemini, Ollama, Mistral, DeepSeek, Cohere, Groq, xAI, and more) with streaming
- AI API keys kept **only for the session**, encrypted (AES-256-GCM) — never saved on the computer, never plaintext
- In-docs **AI chat drawer** plus a dedicated **\`/ai\` console**
- 254-theme layout system (dark and light variants); local and GitHub Pages execution modes
`,
    functionalities: `# Functionalities

Markdown rendering supports GitHub-flavored tables, task lists, strikethrough and autolinks. Rendered HTML is sanitized before display; scripts, unsafe link schemes and executable attributes are removed. Tables and code blocks scroll within narrow containers, while text, links, borders and surfaces follow the selected theme.

Markdown uses a reading surface consistent with its surrounding card in documentation, focus mode, fullscreen and source-viewer previews. Text, links, muted text and inline code derive colors with at least 4.5:1 contrast across the 254 shipped themes.

Fenced code blocks with a supported language, such as JSON, use Shiki syntax highlighting. Token colors follow the active theme and remain readable against the code surface. Blocks without a language or with an unsupported language remain readable plain text; very large blocks may also remain plain text to keep the reader responsive. Copy and download keep the original Markdown.

Complete reference of CLI options, configuration keys, and runtime features.

## Mermaid diagrams

Since 0.0.31, fenced blocks marked with \`mermaid\` render diagrams in Markdown pages, focus mode and Markdown previews in the Source code viewer. The renderer loads only in the browser when a diagram is present. Diagrams follow the active light or dark mode; copying or downloading the page preserves the original Mermaid source.

Add \`accTitle\` and \`accDescr\` to provide an accessible title and description. This flowchart shows a simple documentation workflow:

\`\`\`mermaid
flowchart TD
    accTitle: Documentation workflow
    accDescr: Write a Markdown page, review it, then publish the documentation.
    Write[Write Markdown] --> Review[Review the page]
    Review --> Publish[Publish documentation]
\`\`\`

Sequence diagrams use the same fence:

\`\`\`mermaid
sequenceDiagram
    accTitle: Reading a diagram
    accDescr: The reader opens a Markdown page and the viewer displays its diagram.
    participant Reader
    participant Viewer
    Reader->>Viewer: Open the Markdown page
    Viewer-->>Reader: Show the diagram
\`\`\`

The viewer uses Mermaid strict security: diagram click actions and callbacks are disabled, and diagram declarations cannot relax the security policy or rendering limits. Keep each block within 50,000 characters; flowcharts also have a limit of 500 edges. If syntax is invalid, a limit is exceeded or rendering fails, the original block remains readable as code. Correct its source or split a large diagram into smaller blocks. Existing Markdown without Mermaid fences keeps its rendering.

See the [Mermaid syntax reference](https://mermaid.js.org/intro/syntax-reference.html) for other diagram types. Test the diagram in the documentation page, focus mode, both color modes and a narrow viewport.

## Command line

See **CLI reference** for all commands, flags, examples and compatibility behavior. See **MCP server** for editor integration.

## Content types

| Type | Config key | Description |
|------|------------|-------------|
| Markdown | \`routesMd\` | .md files with \`path\` per language |
| HTML | \`routesHtml\` | local \`path\` or external \`url\` |
| Video | \`routesVideo\` | \`video.pathVideo\`, \`video.videoType\` |
| Audio | \`routesAudio\` | \`audio.pathAudio\`, \`audio.audioType\` |
| PDF | \`routesPdf\` | \`pdf.pathPdf\` per language; native preview and download |

## Source code viewer

The version config can render a **Source code** container through \`routesSourceViewer\` and \`menusHeaderSourceViewer\`. The viewer reads GitHub repository trees at runtime and applies the current documentation theme.

Since 0.0.27, the main Source code pane has a maximum height of 70% of the dynamic viewport height. Long directory listings, README previews and file contents scroll inside this pane; the sidebar keeps its own scroll area. Code retains horizontal scrolling for long lines. This behavior applies to configured source-viewer routes and does not add a route automatically.

Since 0.0.30, Source code recognizes UTF-16LE and UTF-16BE files with a byte order mark (BOM) and keeps UTF-8 as the default for files without one. This preserves accented characters and non-Latin text in the source view without changing the repository files.

The Files tree scrolls horizontally and vertically and shows complete file and folder names. Clicking a folder row expands or collapses its children without replacing the open file or changing the current URL. The central directory listing, breadcrumbs and filtered folder results continue to navigate directories.

- Repository tree from \`sourceViewerPath\`; branch defaults to \`main\`
- Folder navigation and file filtering
- GitHub-style directory listing
- Code rendering with line numbers
- Markdown preview/code toggle, including \`README.md\`
- Collapsible folders in the sidebar

The browser uses a GitHub-style repository header, branch, path breadcrumbs and directory table, with folders before files and the available file sizes. Open a folder or use the parent row to navigate; selecting a file gives its contents the main panel. The initial README remains below the root listing. The sidebar has expandable folders and can be collapsed on narrow screens. Code keeps its own horizontal scrolling, while the surrounding page fits mobile widths. The active light or dark theme applies to the browser and syntax highlighting. File listings reuse the repository tree instead of requesting metadata for each row.

## Config keys (site)

- \`name\`, \`defaultLanguage\`
- \`docsVersion\`, \`rendering\`, \`defaultTheme\`, \`defaultThemeMode\`
- \`projectLink\`, \`layoutsConfigPathOfficial\`, \`layoutsConfigPath\`
- Languages: \`site.languages\` (enable/disable each one); UI strings: \`gitpagedocs/langs/<lang>.json\`

## Media playback (one sound at a time)

\`site.mediaExclusivePlayback\` (default \`true\`): playing a route video pauses the radio and the audio tracks, and playing the radio or an audio track pauses the video. It works with YouTube and Vimeo (through their player APIs), native files (\`mp4\`, \`webm\`, …) and any other embed.

To show a video without sound while the radio or an audio track explains it, set \`"muted": true\` in that route's \`video\` object: the video plays only the picture and stays out of the rule. \`"mediaExclusivePlayback": false\` turns the rule off for the whole site.

## Environment variables

- \`GITPAGEDOCS_REPOSITORY_SEARCH\` – what the home is: the search of repositories (\`true\`) or the documentation (\`false\`)
- \`GITHUB_ACTIONS\` – GitHub Pages build mode

## AI assistant

The docs ship an AI assistant in two surfaces: an in-docs **chat drawer** (the AI chat button in the sidebar, enabled via \`site.aiChatEnabled\`) and a dedicated **\`/ai\` console** page.

- **14 providers** via one shared core: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Model selection** — pick from each provider's catalog (\`gitpagedocs models <provider>\`); a stored model id the provider has retired is replaced by the provider default automatically.
- **Encrypted at rest** — your API key is sealed with AES-256-GCM behind a **local password** and is never stored in plaintext or logged.
- **Erased by default** — with \`site.aiChatEraseOnLock\` (default \`true\`), \`site.aiChatAutoLockSeconds\` idle seconds (default 10, \`0\` disables) erase every conversation, the keys, the password and the chosen provider. A countdown lets the reader keep the session, the time does not count while the AI answers, and the key stays only in the memory of the page. With \`false\`, the chat only locks: the encrypted key stays in the tab until it closes and the password is asked again.
- **Padlock** — locks the chat without erasing anything, whatever the configuration: the keys and the conversations stay encrypted until the password is typed, with no time limit. **Reset password**, under the password button, erases everything and starts again.
- **Several conversations** — each one in a tab, with its own draft; the answer of one keeps arriving while another is read. The history lists the conversations by day, in pages and with a search, and opens or deletes each one. It lasts for the session: in the memory of the page or, with \`site.aiChatEraseOnLock: false\`, encrypted in the tab until it closes.
- **An AI per conversation** — the settings of the chat choose the provider and the model of every conversation or only of the current one. The gear of each tab and of each entry of the history changes the AI of that conversation at any time, or gives it back the one of all; the AI that answers receives the whole conversation, with what another one said.
- **What a site cannot erase** — the Network tab of the developer tools, the browser history and what the provider already received. For the key never to reach the browser, use a server of your own.
- **Resilient providers** — transient provider errors are retried (3 attempts) and a final failure is a plain message ending with "Try again!".
- **AI documentation generation** — \`gitpagedocs ai\` reads the chosen paths (folders and files of the project, GitHub folders, web pages) and writes a complete multilingual site (pt/en/es); its settings are kept in \`.gitpagedocsconfig\`, which stores settings only: the API key is asked in a masked prompt on every run, or read from the provider's environment variable where nobody can answer, lives in memory for that run and is never saved. \`gitpagedocs chat\` brings the same assistant to the terminal.

### A server of your own with JWT

With \`site.aiChatServer\`, the chat talks to your server instead of the AI provider. The provider key stays on the server, nobody is asked for a key, and the reader is recognized by the login of your site.

\`\`\`json
{
  "site": {
    "aiChatServer": {
      "url": "https://ai.example.com/v1",
      "loginUrl": "https://login.example.com"
    }
  }
}
\`\`\`

| Key | What it does |
| --- | --- |
| \`url\` | Base address of the server; the chat posts to \`<url>/chat/completions\`. It must be \`https\`, or \`http\` on \`localhost\` |
| \`model\` | Model name sent to the server (default \`default\`); the server may ignore it |
| \`loginUrl\` | Page where the reader signs in, shown when the server answers 401 |
| \`tokenEndpoint\` | Address that answers \`{ "token": "<JWT>" }\` for the session cookie. The token is read for each question, sent as \`Authorization: Bearer\` and never stored |
| \`tokenStorageKey\` | Key of \`sessionStorage\` or \`localStorage\` where your login keeps the JWT. Any script of the page can read it: use it only when a cookie is not possible |

With only \`url\`, the JWT travels in a cookie your server created as \`HttpOnly; Secure; SameSite=Lax\`. No script can read it, so this is the recommended way. The cookie needs the site and the server under the same domain, such as \`docs.example.com\` and \`ai.example.com\`. When another address creates it, such as \`login.example.com\`, it also needs \`Domain=example.com\`. A site at \`github.io\` needs a custom domain for that, or \`tokenStorageKey\`.

The server of a visited repository is ignored: only the configuration of the published site itself is used. The inline HTML pages of a visited repository run isolated from this site, without its storage or the session of the reader. The HTML pages of the repository the site was built from are the site's own and are not isolated, even when the site reads that repository by its address: it reads them at the commit it was built from, not as the repository is at that moment. A configuration that is not valid is reported in the chat, which never goes back to asking for a key.

**What the server receives.** \`POST <url>/chat/completions\` with \`{ "model", "messages", "stream": true }\`, in the chat-completions format. The first message, with the role \`system\`, carries the text of the open page.

**What it answers.** A \`text/event-stream\` with the pieces of the answer:

\`\`\`text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
\`\`\`

\`401\` and \`403\` ask the reader to sign in. \`408\`, \`425\`, \`429\`, \`500\`, \`502\`, \`503\` and \`504\` are tried up to 3 times. Other statuses show an error.

**Example in Node.js**, with the \`jose\` library:

\`\`\`js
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
    headers: { "Content-Type": "application/json", Authorization: \`Bearer \${process.env.OPENAI_API_KEY}\` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: body.messages, stream: true, max_tokens: 1024 }),
    signal: reader.signal,
  }).catch(() => null);
  if (!answer?.ok) return answerWith(answer?.status === 429 ? 429 : 502);

  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  await pipeline(Readable.fromWeb(answer.body), response).catch(() => response.destroy());
}).listen(8080);
\`\`\`

**Before publishing the server:**

1. Keep the provider key in an environment variable or a secret manager, never in the repository or in \`config.json\`.
2. Check the signature with a fixed algorithm, and the issuer, the audience and the expiration of the JWT. Prefer tokens that last minutes.
3. Accept only the address of your site in \`Origin\` and in CORS, never \`*\`, and only \`application/json\`.
4. Choose the model and the size of the answer on the server, and limit the size of the request and the questions of each person.
5. Do not return the errors of the provider, and do not record tokens or conversations.
6. Set a spending limit at the provider.

## MCP server

\`gitpagedocs mcp start\` runs a Model Context Protocol server (stdio) exposing **22 tools** (filesystem, AI, doc generation/analysis) and **7 resources** (\`project://structure|docs|config|repository|readme|ai/providers|ai/models\`) for editors and AI agents.
`,
    githubIssuesProjects: `# GitHub Issues and Projects

Learn how to use GitHub Issues and Projects to manage your work.

## Issues

- Track bugs, features, and tasks
- Assignees, labels, milestones
- Discussions and linked PRs

## Projects

- Kanban boards
- Tables and roadmaps
- Custom fields and automation
`,
    gitIntroduction: `# Introduction to Git

Basic Git concepts for beginners.

## Key concepts

- **Repository**: A project folder tracked by Git
- **Commit**: A snapshot of changes
- **Branch**: Alternative line of development
- **Remote**: Shared repository (e.g. on GitHub)

## Common commands

- \`git init\` - Initialize a repo
- \`git add\` - Stage changes
- \`git commit\` - Create a snapshot
- \`git push\` - Send to remote
`,
    authorizedRoutes: `# Authorized Routes

Protect routes by access key, required roles, and external authentication providers.

## Version config location

Configure this at:

- \`gitpagedocs/docs/versions/<version>/config.json\`

## Global auth section

Use top-level \`auth\` in version config:

- \`accessKeys\`: map of key ids to expected secrets
- \`rolesStorageKey\`: localStorage key for role bootstrap
- \`providers\`: external providers list (\`authjs\`, \`clerk\`, \`firebase\`, \`jwt\`)

## Route-level authorization

Inside each route (\`routesMd\`, \`routesHtml\`, \`routesVideo\`):

- \`authorization.accessKeyId\`
- \`authorization.requiredRoles\`
- \`authorization.requireExternalAuth\`
- \`authorization.allowedProviders\`

## Phases

### Phase A - Access key

Set \`authorization.accessKeyId\` and define that key in \`auth.accessKeys\`.

### Phase B - Roles

Set \`authorization.requiredRoles\` with one or more roles.

Roles can come from:

- query param \`?authRoles=admin,maintainer\`
- localStorage (\`rolesStorageKey\`)
- external provider claims

### Phase C - External providers

Set \`authorization.requireExternalAuth=true\` and optionally \`allowedProviders\`.

Supported adapters:

- Auth.js (\`type: "authjs"\`)
- Clerk (\`type: "clerk"\`)
- Firebase Auth (\`type: "firebase"\`)
- Custom JWT (\`type: "jwt"\`)

## Example

\`\`\`json
{
  "auth": {
    "accessKeys": {
      "docsKey": "open-gitpagedocs-docs"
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
        "en": "gitpagedocs/docs/versions/${PACKAGE_VERSION}/en/md/authorized-routes.md",
        "pt": "gitpagedocs/docs/versions/${PACKAGE_VERSION}/pt/md/authorized-routes.md",
        "es": "gitpagedocs/docs/versions/${PACKAGE_VERSION}/es/md/authorized-routes.md"
      },
      "authorization": {
        "accessKeyId": "docsKey",
        "requiredRoles": ["maintainer"],
        "requireExternalAuth": true,
        "allowedProviders": ["authjs", "jwt"]
      }
    }
  ]
}
\`\`\`
`,
    configuration: `# Configuration

Runtime configuration lives in \`gitpagedocs/config.json\`. UI text lives next to it, one file per language.

## A configuration in several files (\`extends\`)

Any configuration file can name other files in \`extends\`, so that a large file becomes several small ones: \`gitpagedocs/config.json\`, the \`config.json\` of a version, a language file in \`langs/\`, \`gitpagelayouts/config.json\` and the configuration file of a container, the one the \`path\` of an item of \`routesHome\`, \`routesLinks\`, \`routesDownloads\`, \`routesCode\` or \`routesMmd\` names.

\`\`\`json
{
  "extends": ["config/site.json", "config/links.xml", "config/names.txt", "config/versions.ts"],
  "site": { "docsVersion": "1.0.0" }
}
\`\`\`

\`\`\`txt
# config/names.txt
site.name = My project
site.headerName = My project docs
\`\`\`

\`\`\`xml
<!-- config/links.xml -->
<config>
  <site>
    <projectLink>https://github.com/me/project</projectLink>
  </site>
</config>
\`\`\`

- \`extends\` takes one path or a list of paths, relative to the file that names them. A named file can name others, up to 4 levels and 128 files.
- Formats: \`.json\`, \`.xml\`, \`.js\`, \`.mjs\`, \`.ts\`, \`.txt\` and \`.ini\`. An \`.ini\` file is a \`.txt\` one with sections: the keys after \`[site.footer]\` go inside \`site.footer\`, and \`[]\` goes back to the top. Script files are read as data (\`export default { ... }\`) and never executed. A \`.txt\` file has one \`key.path = value\` per line; \`#\` and \`;\` start a comment. In XML the root element can have any name, an element with only text is a value, and a list is a sequence of \`<item>\`.
- Every configuration file accepts these formats, not only the parts: the main file (\`gitpagedocs/config.json\`, \`.js\`, \`.ts\`, \`.xml\`, \`.txt\` or \`.ini\`, looked for in this order), a version configuration, a language bundle, the layouts index and its templates. For a file the configuration names by its path, the extension of that path tells the format. The keys are the same camelCase ones in every format.
- A language file can also name another language by its code, to start from its texts and write only the ones that change: \`{ "extends": "en", "langmenu": { "backToTop": "Top" } }\`. That language is read from the file \`site.languages\` gives it, or from \`langs/<language>.json\`, in any format, even when it is turned off or not registered. A code and a path can stand in the same list, and a language can extend one that extends another.
- The configuration file of a container is joined in the same way, and its guide shows it in several files. An \`.xml\` file of a container, the configuration or one it names, is written with the elements of that container and names each file in an \`<extends>\` element; a diagram has no XML of its own, so an \`.xml\` file it names follows the rule above. A path written inside a joined file, as the \`file\` of a download, starts at the folder of the configuration the route names.
- The files are joined in the order they are named: objects are joined key by key, lists are put one after the other, and for any other value the later file wins. The keys of the file that has \`extends\` are applied last.
- A file must be inside the folder of the configuration that names it: no \`..\`, no absolute path and no web address.
- When a file is missing, cannot be parsed or leads back to itself, the site shows a page that names the file instead of rendering half of the documentation; the build of your own site stops with the same message. A language file with that problem is skipped, broken layouts give way to the official ones, and a container shows the message in the place of its content.
- A file without \`extends\` is read exactly as before.

## Languages (\`site.languages\` + \`langs/\`)

- \`site.languages\` in \`gitpagedocs/config.json\` switches each language on (\`true\`) or off (\`false\`), in menu order: \`{ "languages": { "en": true, "pt": true, "es": false } }\`. A language set to \`false\` disappears from the language selector and its strings are not loaded, even when its docs exist.
- \`gitpagedocs/langs/<lang>.json\` holds that language's strings: \`langmenu\` (header, search, source viewer, audio player, AI chat and docs-access labels) and \`translations\` (\`notFound\`, \`navigation\`, \`footer\`).
- To add a language, create \`langs/<lang>.json\` and add \`"<lang>": true\` to \`site.languages\`.
- A language can start from another one instead of repeating every text: \`langs/pt-BR.json\` with \`{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }\` has every text of \`pt\` and replaces the ones it writes. The rules are in the section above.
- Older \`config.json\` files that still inline \`site.langmenu\` / \`translations\` keep working; when both exist, the \`langs/\` files win and any missing key is backfilled from the current release.

## \`site\` section

Important keys:

- \`name\`
- \`defaultLanguage\`
- \`docsVersion\`
- \`rendering\`
- \`hideThemeSelector\`: hide the theme selector and keep the configured theme family; supported light/dark switching remains available
- \`headerControls\`: leave any control out of the header, each by its name, while it keeps what it does
- \`defaultTheme\`
- \`defaultThemeMode\`
- \`projectLink\`

## Document navigation position

Configure the document-footer group in \`gitpagedocs/config.json\`:

\`\`\`json
{ "site": { "documentNavigation": { "enabled": true, "position": "center", "display": "icon" } } }
\`\`\`

\`position\` accepts \`left\`, \`center\` or \`right\`; the default is \`center\`. Omitted or invalid values use that default. Previous, Next and Back to top stay together in this order, with the same alignment on desktop and mobile. This setting positions the group; \`site.backToTop\` still determines whether the top arrow is visible. It does not reposition the introduction-guide arrow.

\`enabled: false\` leaves Previous and Next out, and Back to top keeps its place. \`display\` draws the two as an \`icon\` (the default) or as \`text\`; the icons are \`site.icons.documentPrevious\` and \`site.icons.documentNext\`, and the text is the one of the language. \`mode\` chooses the documents they go through; see Paginated containers.

Since 0.0.29, the group sits inside the Markdown container after its content, with 8px of separation in normal flow so text, tables and code remain unobstructed. Icon buttons share the copy/download styling: 36 × 36 CSS pixels on desktop and 44 × 44 on touch screens and on screens up to 640px wide, with 6px between buttons; text labels can expand the buttons. Pages with multiple Markdown blocks place the group in the last visible Markdown block. If no Markdown is visible, the controls remain after the page content instead of disappearing.

## Back to top on long pages

The back-to-top arrow on documentation pages and \`/introduction-guide\` is controlled by \`site.backToTop\` in \`gitpagedocs/config.json\`:

\`\`\`json
{ "site": { "backToTop": { "enabled": true, "minPageHeightViewports": 3 } } }
\`\`\`

The default enables the arrow only on a scrollable page whose total height is at least three viewport heights. Set \`enabled: false\` to hide it. \`minPageHeightViewports\` accepts a finite number greater than \`1\`; omitted or invalid values use \`3\`. For example, \`4\` requires a page at least four viewport heights tall. The threshold measures total page height, not distance already scrolled. The same setting controls documentation pages and the introduction guide.

${CONTAINER_BACK_TO_TOP_DOCS.en}

## Layout source keys

- \`layoutsConfigPathOfficial\`
- \`layoutsConfigPathOfficialUrl\`
- \`layoutsConfigPathTemplatesOfficial\`
- \`layoutsConfigPath\`
- \`layoutsConfigPathTemplates\`

Behavior:

- The layouts of the project (\`gitpagelayouts/\` or the folder named in \`gitpagedocsconfig\`) are shown before the official ones.
- If \`layoutsConfigPathOfficial=true\`, a project without layouts of its own shows the official ones.
- If \`layoutsConfigPathOfficial=false\`, \`layoutsConfigPath\` is read before \`gitpagelayouts/\`.
- When a file of the project's layouts is missing or broken, the official layouts are shown and a message names the file.

## Language, theme, focus, quick navigation, PDF and document controls

In \`gitpagedocs/config.json\`, these \`site.icons\` entries configure the language selector, theme selector, focus, Ctrl+K navigation, PDF actions and document-footer navigation. All nine controls use React Icons by default:

\`\`\`json
{
  "site": {
    "icons": {
      "languageSelector": {
        "reactIcon": true, "tag": "SiGoogletranslate", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "themeSelector": {
        "reactIcon": true, "tag": "LuPencil", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "versionSelector": {
        "reactIcon": true, "tag": "LuGitBranch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "focusMode": {
        "reactIcon": true, "tag": "LuScanEye", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "quickNavigation": {
        "reactIcon": true, "tag": "LuSearch", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfDownload": {
        "reactIcon": true, "tag": "LuDownload", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "pdfOpenInNewTab": {
        "reactIcon": true, "tag": "LuExternalLink", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentPrevious": {
        "reactIcon": true, "tag": "LuChevronLeft", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      },
      "documentNext": {
        "reactIcon": true, "tag": "LuChevronRight", "size": "22px",
        "colorDark": "currentColor", "colorLight": "currentColor"
      }
    }
  }
}
\`\`\`

Each control is independent: \`reactIcon: true\` shows its icon (the default); \`false\` displays text. Customize \`tag\`, \`size\`, \`colorDark\` and \`colorLight\` per control; \`currentColor\` follows the active theme. Icon controls keep their accessible names, and selectors keep their menus. The Ctrl+K shortcut remains available. \`site.focusMode.enabled\` still enables focus mode; \`site.icons.focusMode\` only changes the button's appearance. \`site.icons.pdfDownload\` and \`site.icons.pdfOpenInNewTab\` independently select text or icons; the corresponding \`site.pdf\` and route \`pdf\` flags control whether each action is available.

Compact configs may move shared values into \`site.icons.defaults\`; omitted fields inherit those defaults. Set \`reactIcon: false\` on a specific entry to override the default icon presentation with text.

## \`versionControl\` section

\`site.icons.versionSelector\` uses \`LuGitBranch\` by default. Set \`reactIcon: false\` to display the selected version as text; \`true\` displays its icon. Customize the same \`tag\`, \`size\`, \`colorDark\` and \`colorLight\` fields. The selector appears only when more than one documentation version is available, retains the localized accessible name of the selector and shows the selected version in its tooltip.

\`versionControl.versions\` defines:

- \`id\`
- \`path\`
- optional metadata links (\`projectLink\`, \`branch\`, \`release\`, \`commit\`)
- optional source viewer metadata (\`sourceViewer\`, \`sourceViewerPath\`)

### Named repository links

Each version entry can define \`branch\`, \`release\` and \`commit\` as arrays of \`{ "name": "Display name", "url": "https://..." }\`. Add as many links as needed to each category. \`name\` is the displayed text, including Unicode characters and accents, and the configured order is preserved. \`projectLink\` remains a single repository URL.

Merge the following historical \`0.0.16\` entry into \`versionControl.versions\` in \`gitpagedocs/config.json\`; retain your other versions and fields. The release and commit URLs refer to published project history. \`develop\` is only an example: replace \`YOUR_OWNER\`/\`YOUR_REPOSITORY\` and create or select that branch in your own repository before using its URL.

\`\`\`json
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
\`\`\`

An empty array hides that category. Legacy single URL strings still work, such as \`"branch": "https://github.com/Vidigal-code/git-page-docs/tree/main"\`; they use the translated category label. Named entries keep the author's label when the interface language changes. Leading/trailing whitespace is trimmed; blank names/URLs and malformed entries are ignored. Exact duplicate links within a category are shown once, preserving the first occurrence.

Use HTTP(S) URLs, preferably absolute URLs for external repositories. Safe relative links remain supported and resolve against the viewer's current page URL, not the Git repository root. Unsupported schemes such as \`javascript:\` or \`data:\` are omitted. Link validation does not check whether a branch, release or commit exists; keep those destinations current.

The version-links button opens a responsive dialog for the active documentation version, grouped into Branch, Release and Commit. Empty groups are omitted; when all three groups are empty there is no links button. Long lists scroll inside the dialog, and colors, borders and surfaces follow the selected theme. Use Tab/Shift+Tab and Enter to navigate links, or Escape/the close button to dismiss the dialog. Links are native anchors that open a new tab with \`noopener noreferrer\`; they do not change the selected documentation version. Configure the trigger's icon or image (reactIcon: false uses a configured image; without one, the icon remains) through \`site.icons.versionLinks\`, using the same appearance fields as the other header controls.

## Navigation

- \`routes\`: markdown paths per language (legacy)
- \`menusHeader\`: hierarchical menu model
- \`translations\`: UI labels

## Authorization (version config)

- \`auth\`: global authorization runtime settings for that version
- \`auth.accessKeys\`: key map used by \`authorization.accessKeyId\`
- \`auth.rolesStorageKey\`: localStorage key for role bootstrap
- \`auth.providers\`: provider adapters (\`authjs\`, \`clerk\`, \`firebase\`, \`jwt\`)

## Content types (version config)

Version configs support multiple content types:

- \`routesMd\`: Markdown routes with optional \`title\`, \`description\` (centered via \`titlePosition\`, \`descriptionPosition\`)
- \`routesSourceViewer\`: Source viewer containers with \`sourceViewer: true\` and \`sourceViewerPath\`
- \`routesHtml\`: HTML page paths per language
- \`routesVideo\`: Video config with \`video.videoType\` (youtube, vimeo, mp4, etc.) and \`video.pathVideo\`
- \`routesAudio\`: Audio config with \`audio.audioType\` (youtube, mp3, etc.) and \`audio.pathAudio\`
- \`routesPdf\`: PDF config with \`pdf.pathPdf\` per language; see PDF documents.
- \`authorization\` (md/html/video): route guard by access key, roles, and external auth
- \`menusHeaderMd\`, \`menusHeaderSourceViewer\`, \`menusHeaderHtml\`, \`menusHeaderVideo\`, \`menusHeaderAudio\`, \`menusHeaderPdf\`: menus per type
- \`hierarchyPage\`: container order on page \`{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }\`
- \`hierarchyMenu\`: menu section order \`{ md: 0, sourceViewer: 1, html: 2, video: 3, audio: 4, pdf: 5, mmd: 6 }\`

Each route can include \`title\`, \`description\` (per language), \`titleCss\`, \`titlePosition: "center"\`, \`descriptionPosition: "center"\`, \`titleIsVisible\`, \`descriptionIsVisible\`.

Settings every route shares are written once in \`routeDefaults\` at the top of the version config; each route keeps only its own values, and a value written on a route wins over \`routeDefaults\`.

Header icons live in \`site.icons\`: \`defaults\` holds what all icons share (\`reactIcon\`, \`colorDark\`, \`colorLight\`, \`size\`, \`imgDark\`, \`imgLight\`, \`imgWidth\`, \`imgHeight\`) and each icon entry sets its \`tag\` plus any difference (\`null\` removes a field). The flat keys of earlier releases (\`IconNavMenuOpenReactIconesTag\`, …) are no longer read.

## Route-level variables (blockLink, container, url, browseAll)

Per-route options for \`routesMd\`, \`routesHtml\`, \`routesVideo\`, and \`routesAudio\`:

- **\`blockLink\`** (default: true) – For HTML: if true, links open in a new tab (\`target="_blank"\`); if false, links open in the same context.
- **\`container\`** – \`"full"\` = auto-extend height; number (e.g. \`500\`) = fixed height in px with overflow auto. Applies to Markdown and HTML containers.
- **\`url\`** – For \`routesHtml\` only: \`Record<LanguageCode, string>\` with external URLs. When set, the iframe uses \`src={url}\` instead of local HTML via \`srcDoc\`. Routes with \`url\` do not generate local HTML files.
- **\`browseAll\`** (default: false) – If true, the container shows Previous/Next buttons to browse all items of that type without changing the page.

Container options lists every option of a route with the containers that take it, and the buttons and the actions a container has.

## Content types: path vs url (HTML)

- **Markdown (\`routesMd\`)**: always uses \`path\` pointing to local \`.md\` files.
- **HTML (\`routesHtml\`)**: uses \`path\` for local HTML files (no \`.html\` extension in config) or \`url\` for external URLs. When \`url\` is set, the iframe loads the external page; no local file is generated. The page is shown whole and works as it does on its own (scripts, forms, dialogs and downloads), which suits an API console such as Swagger running on your own server. Only \`http\` and \`https\` addresses are framed. The site of the page decides whether it may be framed: one that sends \`X-Frame-Options\` or a \`frame-ancestors\` policy (GitHub does) stays blank, so a link under the frame always opens the page in a new tab. The frame is as tall as the screen unless the route sets \`container\`. Opened on its own (\`only=html\`), an HTML page, inline or of another address, takes the whole screen whatever \`container\` says, without the card and the link around it. The HTML of the documentation of the site itself runs with the site; a published site that reads its own repository by its address (\`/OWNER/REPOSITORY\`) treats it the same way, because the build records the repository and the commit it is made from, and the site reads that repository at that commit. In the device toolbar of recent versions of Chrome (159 does it, 148 does not), a framed page that runs apart from the documentation (a page of another site, or HTML of a repository the site only visits) is drawn smaller than its frame when the device pixel ratio chosen in the toolbar is higher than the one of the screen, because the toolbar gives that page a viewport reduced in the same proportion. It is an effect of the toolbar, not of the page: with the pixel ratio of the screen (1 on a screen at 100%) the frame is filled.

\`\`\`json
{
  "routesHtml": [
    { "id": 94, "url": { "en": "https://api.example.com/swagger/", "pt": "https://api.example.com/swagger/" }, "fullscreenEnabled": true }
  ]
}
\`\`\`

- **Video (\`routesVideo\`)**: uses \`video.pathVideo\` and \`video.videoType\` (youtube, vimeo, mp4, etc.).
- **Audio (\`routesAudio\`)**: uses \`audio.pathAudio\` and \`audio.audioType\` (youtube, mp3, etc.). No autoplay by default.

## Environment variables

- \`GITPAGEDOCS_REPOSITORY_SEARCH\`: \`true\` makes the home the search of repositories and \`false\` the documentation; left out, a GitHub Pages build searches repositories and any other build opens the documentation
- \`GITHUB_ACTIONS\`: enables GitHub Pages specific runtime behavior

## Site behavior and defaults

| Key | Default / purpose |
| --- | --- |
| \`activeNavigation\` | true; quick-navigation control and Ctrl+K shortcut |
| \`focusMode\` | Master switch (true) and independent copy, download, section and document controls; see Focus mode |
| \`pdf\` | PDF master switch, preview, download and new-tab defaults; all true |
| \`containerPagination\` | Enabled; bottom/right, four icon controls and count; see Paginated containers |
| \`containerMode\` | \`allowedModes\` lists the styles the site allows: \`classic\`, the cards of the theme, and \`modern\`, a flat page whose whole look is set under \`modern\`; see Modern container style below. A site that allows both starts with \`defaultMode\` (\`classic\` by default), and with \`enabled: true\` readers choose with the style control or with \`?containerMode=modern\` and \`?containerMode=classic\`; set \`enabled: false\` to lock the default. A site that allows one style, \`["classic"]\` or \`["modern"]\`, is always drawn in it: no style control is drawn and an address changes nothing. Customize \`site.icons.containerModeSelector\` and the language keys \`containerModeSelector\`, \`containerModeClassic\` and \`containerModeModern\`. |
| \`jsonContext\` | The whole documentation of each language in one JSON file, written with the site and shown when an address asks for it with \`?jsoncontext=<file name>\` or when the button of the header opens it; see JSON context below. \`enabled\`, \`fileName\`, \`siteAddress\`, \`versions\`, \`indent\`, \`maxFileCharacters\`, \`view\`, \`include\` and \`contentTypes\` set what it carries |
| \`containerBackToTop\` | Off; a button at the end of a container that returns to the top of a long page; see Back to top at the end of a container |
| \`containerActions\` | At the right, all four; what is done with a container: copy, download, open on its own and full screen, with their icons; see Container options |
| \`containerButtons\` | Centered, under the content; where the buttons an author puts on a container stand; see Container options |
| \`documentNavigation\` | Shown at the center, as icons; Previous and Next: \`enabled\`, \`position\`, \`display\` and \`mode\`; see Document navigation position |
| \`markdownMarkers\` | Enabled; theme colors for highlighted targets and their index links; see Markdown markers |
| \`nestedMenusEnabled\` | true; recursive menu tree, or flat destinations when false |
| \`routeGuide\` | true; breadcrumbs, overridable by version defaults and individual Markdown routes |
| \`accessibility\` | Enabled by default; narration settings are explained in Accessibility |
| \`hideThemeSelector\` | false; true fixes the defaultTheme family and hides its selector, while supported light/dark modes remain available |
| \`headerControls\` | Every control is drawn; \`false\` leaves one out of the header, on every screen: \`projectLink\`, \`versionLinks\`, \`info\`, \`preview\`, \`jsonContext\`, \`audioPlayer\`, \`quickNavigation\`, \`versionSelector\`, \`languageSelector\`, \`containerModeSelector\`, \`themeSelector\` and \`themeModeToggle\`. A control that is left out keeps what it does: Ctrl+K still opens the quick navigation, an address still names the version, the language, the theme, its mode and the container style, and \`?jsoncontext=\` still shows the JSON context. Only the background music, which nothing else plays, stops with its button. The focus mode is turned off with \`focusMode.enabled\` |
| \`footerEnabled\` | true; show the footer |
| \`footerLinkName / footerLinkUrl\` | Footer link label and destination |
| \`footerDateMode / footerDateCustom\` | browser, year or custom; custom uses the configured text |
| \`headerName / iconPath\` | Header brand and site icon path |
| \`audioPlayerEnabled\` | true; background audio controls |
| \`audioAutoPlayOnLoad\` | false; autoplay remains subject to browser policy |
| \`audioLoopEnabled / audioSequentialPlayback\` | false; loop current track / advance native tracks |
| \`audioAllowUserChoice\` | Allow track selection when a playlist has multiple entries |
| \`audioTracks\` | Track objects: url, type and localized title |
| \`audioPopoverHideSource / audioPopoverShowMinutes\` | false / true; source label and native-track duration |
| \`audioPopoverSourceCustomLabel\` | Optional localized source label |
| \`mediaExclusivePlayback\` | true; only one audible source among narration, radio, audio and video |
| \`aiChatEnabled / aiChatAutoLockSeconds\` | true / 10; show the chat and lock after inactivity (0 disables the timer) |
| \`aiChatEraseOnLock\` | true; the idle time erases the conversations, the keys and the password; the padlock only locks |
| \`aiChatServer\` | Server of the site that answers the chat: url, model, tokenEndpoint, tokenStorageKey and loginUrl |
| \`docsAccess\` | enabled and publicKey configure the documentation gate; public files remain public |
| \`routeGuideBrandPositionDefault / routeGuideBrandContainerTopDefault\` | center / false; heading-outline layout, distinct from breadcrumbs |
| \`routeGuideBrandAlignmentDefault\` | Not set; \`left\`, \`center\` or \`right\` aligns the entries of every heading outline at every screen width. Left out, they are centered when the position is \`center\` and on screens up to 1024 CSS pixels wide, and at the left otherwise |
| \`tocScrollMaxHeightDesktop\` | min(65vh, 400px); configured outline scroll limit. Since 0.0.25, side guides on screens wider than 1024 CSS pixels use the available viewport height instead; other layouts keep their previous sizing rules |
| \`tocScrollMaxHeightMobile\` | min(45vh, 280px); mobile outline scroll limit, unchanged by the desktop side-guide rule |

${MODERN_STYLE_DOCS.en}
${JSON_CONTEXT_DOCS.en}
## Adding a version or document

Create a version directory and its config, then register it in \`versionControl.versions\` with \`id\` and \`path\`. Add a \`routesMd\` entry with a unique page ID and localized paths; add matching menu destinations. Keep \`routeDefaults\` for values shared by all routes; explicit route fields win. See Navigation for recursive menus and \`routeGuide\` overrides.

Display settings are public configuration. Never store provider credentials or private keys in site JSON. The examples in Authorized routes demonstrate client-side controls, not server-side protection of downloadable files.

The \`quickNavigation\` entry controls the Ctrl+K button's icon/text appearance. The keyboard shortcut and search panel remain available.
`,
    deployment: `# Deployment

Choose the official viewer for a public repository, deploy a dedicated GitHub Pages site, or host a static export built from the runtime.

## Official viewer

Commit the generated \`gitpagedocs/\` folder to your public repository. Open \`https://vidigal-code.github.io/git-page-docs/OWNER/REPOSITORY/\`; select a version and language. The viewer fetches the repository configuration and content. A private repository is not made public by using this URL.

## Your GitHub Pages site

Prerequisites: Git repository, a GitHub origin, permission to push, and authenticated GitHub CLI (\`gh auth login\`) when configuring Pages through the CLI.

\`\`\`bash
npx gitpagedocs pages deploy --owner OWNER --repo REPOSITORY
\`\`\`

This flow confirms the target, writes the starting site when the project has no documentation and \`.github/workflows/gitpagedocs-pages.yml\`, commits, pushes and requests GitHub Actions as the Pages source. To change only the source, use \`npx gitpagedocs pages actions\`. To publish under a subpath, pass \`--path docs\`.

The home of the published site is the documentation of the project, each version also has an address of its own (\`/v/VERSION/\`), and an unknown address shows the 404 page of the site. A workflow of that name that said something else is replaced, and the CLI tells how to read what it said.

Watch the GitHub Actions run until deployment succeeds; the CLI's printed URL can appear before the remote build finishes. Project sites normally use \`https://OWNER.github.io/REPOSITORY/\`; user/organization sites use the root of their \`OWNER.github.io\` repository.

## Build contract

The workflow installs the pinned pnpm workspace dependencies, builds the viewer and uploads the static artifact with the official Pages actions. Its deploy job needs \`pages: write\`, \`id-token: write\` and the \`github-pages\` environment.

- \`GITHUB_ACTIONS=true\` enables Next.js static export.
- \`GITHUB_REPOSITORY=OWNER/REPOSITORY\` supplies the repository base path. With \`GITHUB_SHA\`, which GitHub Actions sets to the commit being built, it also tells the site which repository and which commit it is made from: read by its address (\`/OWNER/REPOSITORY\`), that repository is the documentation of the site itself, read at that commit whatever the repository holds later, and its HTML pages run with the site, not isolated like those of a visited repository. A build without \`GITHUB_SHA\` reads it like any visited repository. A build that knows its commit also keeps, in \`site-files.json\`, every file the documentation of that repository asks for, as that commit holds it, when the folder it runs in, or the one \`GITHUB_WORKSPACE\` names, is a clone that has the commit: the page of that repository then loads with one request to the site, and asks GitHub only for what the build did not keep, such as another version.
- \`GITPAGEDOCS_REPOSITORY_SEARCH\` says what the home is: the search of repositories (\`true\`) or the documentation, with a page for each version (\`false\`, the choice of the workflow the CLI writes). Left out, a build with \`GITHUB_ACTIONS=true\` searches repositories.
- \`GITPAGEDOCS_BASE_PATH\` can explicitly override the base path; \`GITPAGEDOCS_PATH\` supplies the docs subpath.
- \`GITPAGEDOCS_DIST_DIR\` separates build/dev output when running two local servers.

A normal \`pnpm build\` without the Pages environment is a Next.js production build; it does not by itself prove the static export. Preserve \`.nojekyll\` when hosting the export on Pages.

## Standalone export

From a runtime checkout with installed dependencies, \`node cli/index.mjs --home --output gitpagedocshome --no-interactive\` builds \`frontend/\` and packages a static distribution. \`--search true\` enables its repository-search home. The output includes static files, a README, Dockerfile and environment example; its destination is recreated. A static web server serves the resulting files; changing a build-time environment option requires another build.

## npm releases for maintainers

The monorepo publishes \`@gitpagedocs/tools\`, \`@gitpagedocs/mcp\` and \`@gitpagedocs/cli\`; the workspace root and frontend are private. The current \`npm-publish.yml\` runs on pushes to \`main\` and skips a CLI version already on npm. It uses the repository's \`NPM_TOKEN\` secret and stages the packages on npm: they are published once a maintainer approves them on npmjs.com, in the Staged Packages tab of the account settings. Creating a GitHub release alone is not its trigger.

Synchronize package versions and internal dependencies, regenerate docs/baselines, run typecheck, lint, tests, smoke checks, build and Playwright, then review before pushing. Confirm all three package versions on npm and the Pages workflow result.
`,
    architecture: `# Architecture

A pnpm + turborepo monorepo where all business logic lives in one shared core (\`tools/\`); the frontend, CLI, and MCP server are thin consumers of it.

## Packages

- **frontend/** — Next.js viewer (Feature-Sliced: \`app / widgets / features / entities / shared\`); static export.
- **cli/** — the published \`gitpagedocs\` bin. \`cli/src/\` holds the commands (\`commands/\`), the conversations they share (\`flows/\`) and what they use (\`ai/\`, \`config/\`, \`site/\`, \`publish/\`, \`ui/\`); the generator of the starting site stays in \`builders/\`, \`content/\` and \`data/\`.
- **tools/** — \`@gitpagedocs/tools\`: \`ai/ security/ crypto/ cache/ config/ logger/ errors/ filesystem/ documentation/ i18n/ ports/\`.
- **mcp/** — \`@gitpagedocs/mcp\`: MCP tools + resources delegating to \`tools/\`.

## Main runtime modules (frontend)

- \`frontend/src/app/[[...repo]]/page.tsx\` — route parser, static params, shell selection (docs vs repository-search).
- \`frontend/src/entities/docs/api/load-docs-data.ts\` — local/remote config loading, version resolution, markdown parse, layouts + themes.
- \`frontend/src/widgets/docs-shell/docs-shell.tsx\` — UI rendering, language/version/theme state, URL sync, AI chat drawer mount.

## Security: session-only AI credentials

The \`/ai\` console and the chat drawer gate access behind a local password that derives (PBKDF2) an AES-256-GCM key; keys stay encrypted in the memory of the page and are decrypted only for each request. After \`site.aiChatAutoLockSeconds\` idle seconds (default 10; \`0\` disables), the conversations, the keys and the password are erased. The padlock of the chat only locks: keys and conversations stay encrypted until the password is typed. With \`site.aiChatEraseOnLock: false\`, the encrypted vault stays in \`sessionStorage\` until the tab closes and only the password is asked again. With \`site.aiChatServer\`, the provider key stays on your server and never reaches the browser. In the CLI the key is never written to disk: it comes from the provider's environment variable or a masked prompt, is sealed in memory for that run and destroyed when the command ends; keys stored by earlier versions are erased on the next run. Every provider receives the key in a request header, never in the URL.

## Data flow

1. Request route arrives (\`/owner/repo/v/x.y.z\` or local equivalent)
2. Config is resolved (local or remote repo)
3. Version config overrides base routes/menus
4. Markdown is loaded and converted to HTML
5. Layout template is resolved and CSS vars applied
6. Shell renders content + controls

## Reliability points

- fallback strategy for layout/template loading
- resilient markdown loading per language
- localStorage sync for user language/version/theme
`,
    themes: `# Themes and Layouts

Repository search carries the selected theme and light/dark mode into the destination documentation. If that theme is available in the destination catalog, it remains selected. Otherwise the viewer uses the destination documentation's configured default theme and mode.

Themes are JSON templates mapped by \`gitpagelayouts/config.json\`.

## Strategy options

- Default mode (\`npx @gitpagedocs/cli\`): use official layouts/templates from the upstream repository.
- Local mode (\`npx @gitpagedocs/cli --layoutconfig\`): generate and use local templates from your repository.

## Local layout files

- \`gitpagelayouts/config.json\`
- \`gitpagelayouts/templates/*.json\`

## Template model

Each template usually includes:

- \`id\`, \`name\`, \`author\`, \`version\`
- \`mode\` + dark/light pairing metadata
- \`colors\`
- \`typography\`
- \`components\`
- \`animations\`

## Runtime behavior

- Active theme is resolved from config/user selection.
- Light/dark toggle resolves paired theme via reference.
- CSS variables are generated from template tokens.
- Runtime includes fallback behavior if a source is unavailable.

## Choose and customize

Select an installed theme through the theme selector or configure \`site.defaultTheme\` with its exact ID. \`defaultThemeMode\` sets the initial light/dark mode. With more than one theme installed, the selector has a field that searches them by name.

With \`hideThemeSelector: true\`, \`defaultTheme\` fixes the theme family and the theme selector stays hidden. A different theme from the URL, saved storage or another tab cannot replace that family. The light/dark button remains available when the catalog contains a compatible pair. \`defaultThemeMode\` is the initial fallback; a valid URL mode, saved mode or button selection can choose either supported variant. Mode changes survive navigation and reload. With \`false\` or the option omitted, readers can also choose another theme family.

Use an installed theme ID and a supported light/dark pair. An absent or invalid default still falls back to the first available theme; a theme without a supported matching pair keeps its available mode.

For your own repository, run the CLI with \`--layoutconfig\`, then edit the generated template and keep its ID consistent with \`gitpagelayouts/config.json\`. A route's content and \`site.icons\` remain independent of the theme catalog. Use \`currentColor\` for icons that should inherit the active text color, or configure separate dark/light colors with sufficient contrast.

When contributing to Git Page Docs itself, the authoring source is the \`gitpagelayouts/source/\` folder, a configuration in several files joined through \`extends\`: \`base.json\` defines shared values, each \`layouts/<family>.json\` holds the layouts of one theme family, and \`config.json\` names those files and holds \`fallbackLayoutIds\`. A layout does not repeat another one: it names it by its id in \`extends\` and writes only what differs, and the texts of its \`overrides\` name the colors of its palette (\`{primary}\`), so the dark and the light layout of a family share one description of their background. Run \`pnpm layouts:sync\` to regenerate \`gitpagelayouts/config.json\`, the templates and the documentation. Direct edits to generated templates can be overwritten by that synchronization.

${THEME_LOOK_DOCS.en}
${THEME_BACKGROUND_DOCS.en}
`,
    mcp: `# MCP server

The Model Context Protocol server exposes 22 tools and 7 resources over **stdio**. It starts as a child process of your MCP client. It does not open an HTTP port or run a background daemon.

## Install and connect

Use Node.js 22.12+ to start the server through the CLI (the server alone runs on Node.js 20+). Install the CLI in the project with \`npm install --save-dev @gitpagedocs/cli\`; this includes the server and its TypeScript runtime. A global installation also supports \`gitpagedocs mcp start\`. For a one-off run, use \`npx --yes @gitpagedocs/cli mcp start\`.

In VS Code, create \`.vscode/mcp.json\` with the following configuration. The process working directory is the project root; the MCP command has no \`--root\` or \`--cwd\` flag.

\`\`\`json
{
  "servers": {
    "gitpagedocs": {
      "type": "stdio",
      "command": "node",
      "args": [
        "\${workspaceFolder}/node_modules/@gitpagedocs/cli/index.mjs",
        "mcp",
        "start"
      ],
      "cwd": "\${workspaceFolder}"
    }
  }
}
\`\`\`

Open the client's MCP server controls, start GitPageDocs and list its tools/resources. Test \`list_files\` with \`{"path":".","recursive":false}\` and read \`project://readme\`. These operations need no provider key. A terminal launched with \`mcp start\` waits for JSON-RPC; ordinary text typed into stdin is not a chat command. On a source checkout, the direct entry is \`node --import tsx mcp/src/bin.ts\`, not \`index.ts\`.

## Configure a provider

Provider calls read credentials from the server process environment. The server never stores a key, and a key echoed by a provider is replaced by \`[redacted]\` in the error sent to the client. MCP does not automatically load \`.env\`. Use the client's protected input/secret facility to inject environment values; never place real keys in a committed configuration. Restart the MCP process after changing its environment.

Select a provider using \`configure_ai_provider\` or \`.gitpagedocs-mcp.json\` at the project root:

\`\`\`json
{
  "provider": "ollama",
  "model": "llama3"
}
\`\`\`

| Provider | Environment |
| --- | --- |
| \`openai\` | \`OPENAI_API_KEY\` |
| \`anthropic\` | \`ANTHROPIC_API_KEY / CLAUDE_API_KEY\` |
| \`gemini\` | \`GEMINI_API_KEY / GOOGLE_API_KEY\` |
| \`openrouter\` | \`OPENROUTER_API_KEY\` |
| \`ollama\` | \`OLLAMA_BASE_URL\` |
| \`azure-openai\` | \`AZURE_OPENAI_API_KEY + AZURE_OPENAI_BASE_URL\` |
| \`mistral\` | \`MISTRAL_API_KEY\` |
| \`deepseek\` | \`DEEPSEEK_API_KEY\` |
| \`cohere\` | \`COHERE_API_KEY\` |
| \`groq\` | \`GROQ_API_KEY\` |
| \`xai\` | \`XAI_API_KEY\` |
| \`together\` | \`TOGETHER_API_KEY\` |
| \`fireworks\` | \`FIREWORKS_API_KEY\` |
| \`perplexity\` | \`PERPLEXITY_API_KEY\` |

When the saved selection is absent, unreadable or invalid JSON, the default provider is OpenAI. An unknown provider ID in readable JSON produces an explicit error instead of selecting another provider. Ollama does not require an API key; its local service and chosen model must be available. \`OLLAMA_BASE_URL\` is optional. Azure's base URL is the complete chat-operation URL, including deployment and API-version query when required. Model listings are the bundled catalog, not a live availability check.

## Tool reference

\`?\` marks an optional argument. Paths and content are strings; \`recursive\` is boolean. Provider identifiers come from the provider catalog. Call tools through the MCP client's tool interface.

| Tool | Arguments | Behavior |
| --- | --- | --- |
| \`list_files\` | \`path?, recursive?\` | List files (defaults: current directory, non-recursive) |
| \`read_file\` | \`path\` | Read UTF-8 text |
| \`write_file\` | \`path, content\` | Write the entire file; create parent directories |
| \`search_project\` | \`query, extension?\` | Case-insensitive substring search |
| \`list_ai_providers\` | \`—\` | Read the provider catalog |
| \`list_ai_models\` | \`provider?\` | Read the local model catalog |
| \`configure_ai_provider\` | \`provider, model?\` | Save .gitpagedocs-mcp.json |
| \`ask_ai\` | \`prompt, provider?, model?, system?\` | Return one response, without conversation history |
| \`retrieve_context\` | \`query, maxChars?\` | Return the project passages most relevant to a query, with file paths and line ranges; no provider call |
| \`ask_project\` | \`question, provider?, model?\` | Answer a question from the retrieved project passages and list the sources |
| \`generate_documentation\` | \`path, provider?\` | Document one source file |
| \`generate_api_docs\` | \`path, provider?\` | Describe the API in one file |
| \`generate_database_docs\` | \`path, provider?\` | Describe data models in one file |
| \`analyze_source_code\` | \`path, provider?\` | Analyze one source file |
| \`generate_readme\` | \`provider?\` | Use the tree and package.json |
| \`generate_architecture_docs\` | \`provider?\` | Use the repository tree |
| \`analyze_repository\` | \`provider?\` | Analyze the repository tree |
| \`analyze_project\` | \`provider?\` | Analyze the tree and package.json |
| \`generate_changelog\` | \`provider?\` | Use up to 80 commits, falling back to the tree |
| \`generate_release_notes\` | \`provider?\` | Use the same context as the changelog |
| \`validate_docs\` | \`provider?\` | Ask the provider to review gathered Markdown |
| \`update_documentation\` | \`path, instructions?, provider?\` | Generate and write a managed region |

\`generate_*\`, \`analyze_*\`, \`ask_ai\` and \`validate_docs\` return text; they do not save it automatically. \`validate_docs\` is a provider review, not a deterministic link checker. Only \`write_file\`, \`configure_ai_provider\` and \`update_documentation\` write files. \`update_documentation\` preserves text outside \`<!-- gitpagedocs:start -->\` / \`<!-- gitpagedocs:end -->\`; it appends a region when a valid pair is absent. The server does not show its own confirmation prompt; configure permissions in the MCP client.

## Resource reference

| URI | Content |
| --- | --- |
| \`project://structure\` | Repository tree |
| \`project://docs\` | Collected Markdown documents |
| \`project://config\` | Resolved configuration and sourcePath |
| \`project://repository\` | package.json content |
| \`project://readme\` | README.md |
| \`project://ai/providers\` | Provider catalog |
| \`project://ai/models\` | Model catalog by provider |

## Example workflow

1. Read \`project://structure\` and \`project://readme\`.
2. Call \`list_ai_providers\` and \`list_ai_models\` to select a provider/model.
3. Call \`generate_api_docs\` with \`{"path":"src/index.ts"}\` to review the returned draft.
4. Save approved text with \`write_file\`, or use \`update_documentation\` with \`{"path":"docs/api.md","instructions":"Document the public API in English."}\` for a managed region.

The generation step sends selected project content to the configured provider.

## Limits and troubleshooting

- File reads: up to 512,000 bytes. Listing: up to 2,000 entries; gathered project trees: 400 entries.
- Search: up to 5,000 entries, 200 matches, 240 characters per matching line.
- Documentation gathering: first 40 Markdown files among up to 2,000 entries; files over 40,000 bytes are skipped. Gathered file and Markdown context is limited to 24,000 characters. This is not a global prompt limit: tree/package context, an existing document and a caller-supplied question can add content according to the selected tool.
- Listing skips build/dependency directories such as \`node_modules\`, \`.git\`, \`.next\`, \`out\`, \`dist\`, \`prebuilt\`, \`.turbo\` and \`coverage\`. It does not interpret \`.gitignore\`; other ignored files stay visible. Run only in a trusted project and select the content to expose.
- Protected paths: \`read_file\`, \`search_project\` and every tool that reads file content refuse \`.git/\`, \`.env\` and \`.env.*\` (except \`.env.example\`, \`.env.sample\` and \`.env.template\`), \`.npmrc\`, \`.netrc\`, \`.pypirc\`, SSH private keys (\`id_rsa\`, \`id_dsa\`, \`id_ecdsa\`, \`id_ed25519\`), data files named after credentials (such as \`credentials.json\`, \`secrets.yml\` and \`service-account.json\`) and files ending in \`.pem\`, \`.key\`, \`.p12\`, \`.pfx\`, \`.jks\` or \`.keystore\`, so their content is never returned or sent to a provider. \`write_file\` and \`update_documentation\` refuse the same paths and \`.github/workflows/\`. The names can still appear in a listing.
- Inputs are validated before any work starts: provider IDs must come from the catalog; model names take up to 200 characters of letters, digits and \`. : / @ _ -\`; paths take up to 1,024 characters, search queries 500, prompts 200,000 and written content 2,000,000.
- A provider call ends with an error after 300 seconds without an answer. Set \`GITPAGEDOCS_AI_TIMEOUT_MS\` (milliseconds, up to 3,600,000) in the server environment for slow local models.
- Retrieval: \`retrieve_context\` and \`ask_project\` read up to 1,000 text files of at most 128,000 bytes, split them into passages of about 1,600 characters and rank them against the question by term relevance (BM25) in memory. Nothing is indexed on disk and no embedding service is called. Protected paths are never read. The default context is 24,000 characters; \`maxChars\` accepts 200 to 200,000.
- Starting with package version 0.0.15, filesystem tools check both lexical paths and canonical filesystem paths. Reads and directory listings reject symlinks/junctions that resolve outside the project root. Writes also validate the nearest existing parent before creating directories and reject symbolic links at the destination, including links to internal files. Search skips linked files whose contents cannot be read safely.
- These checks protect against links already present when a request is handled; they are not an operating-system sandbox against concurrent path replacement by another process. Run the server in a trusted project with appropriate filesystem permissions. Configuration loading and provider-selection persistence use separate filesystem paths; loading \`project://config\` can import JavaScript/TypeScript configuration.
- Tool failures include \`isError: true\`. Missing resources return \`Unavailable: ...\`. Check the client's stderr log for startup errors; stdout is reserved for JSON-RPC.
- If tools work but generation fails, verify provider selection, environment credentials, model availability and service connectivity.
`,
    cli: `# CLI reference

Install globally with \`npm install -g @gitpagedocs/cli\`, or run one-off with \`npx @gitpagedocs/cli\`. Node.js 22.12 or newer is needed. In a terminal the commands ask, in English, for what the command line leaves out; \`--no-interactive\`, \`--yes\` or \`-y\` asks nothing.

## CLI commands

| Command | Description |
|---------|--------------|
| \`gitpagedocs\` | Write the site in \`gitpagedocs/\`; a terminal is asked for the layouts, the repository, the AI provider and where to publish |
| \`gitpagedocs --layoutconfig\` | Also generate local layouts/templates in \`gitpagelayouts/\` |
| \`gitpagedocs --home\` | Standalone distribution (\`gitpagedocshome/\`) |
| \`gitpagedocs --push --owner X --repo Y\` | Write the site and the workflow, commit, push |
| \`gitpagedocs --interactive\` / \`-i\` | Ask in a terminal even when \`config.interactive\` is off |
| \`gitpagedocs --no-interactive\` / \`--yes\` / \`-y\` | Never prompt; use the options, the configuration and the defaults |
| \`gitpagedocs help [command]\` / \`--help\` / \`-h\` | List every command and option; nothing is generated. An unknown command or option stops with a message instead of generating |
| \`gitpagedocs setup\` | Ask the questions of the first run again: where the configuration is kept and the defaults |
| \`gitpagedocs ai\` | Set up the AI documentation of the project question by question, write it and offer to publish it |
| \`gitpagedocs document [repo\\|file\\|folder] [path]\` | Write the documentation with AI from the saved settings (also \`document:repo\`, \`document:file\`, \`document:folder\`) |
| \`gitpagedocs chat [question]\` | Streaming AI chat in the terminal (a conversation on a terminal; one answer with a question or piped stdin) |
| \`gitpagedocs provider [id]\` / \`models [provider]\` | List AI providers / catalog models |
| \`gitpagedocs deploy\` / \`pages [actions\\|deploy]\` | Publish with GitHub Pages / only set Pages to be built by GitHub Actions |
| \`gitpagedocs docs\` | Refresh README/CONTRIBUTING/SECURITY managed regions |
| \`gitpagedocs password\` | Set a documentation access password (public key in \`site.docsAccess\`) |
| \`gitpagedocs config\` | Change every setting step by step; print the configuration where nobody can answer |
| \`gitpagedocs config show\` / \`path [folder]\` / \`keys\` / \`get <key>\` / \`set <key> <value>\` / \`clear\` | Read, move, change or remove the configuration file |
| \`gitpagedocs config languages\` / \`config language [name] <on\\|off\\|path\\|add\\|remove> [file]\` | List or change the languages of the site |
| \`gitpagedocs info [topic] [--json]\` | What the CLI does and how this project is set up |
| \`gitpagedocs doctor\` / \`version\` / \`update\` | Diagnostics / version / registry update check |
| \`gitpagedocs mcp start\` | Start the MCP server over stdio |

## CLI options

| Option | Description |
|--------|-------------|
| \`--owner <owner>\` | GitHub owner |
| \`--repo <repo>\` | GitHub repository |
| \`--path <folder>\` | Folder of the address the docs are published under (e.g. \`docs\`); without it the site is at the root of the project site |
| \`--output <folder>\` | Documentation folder (default: \`gitpagedocs\`) |
| \`--search <true-or-false>\` | With \`--home\`: its home is the search of repositories (\`true\`) or the documentation (\`false\`) |
| \`--layoutconfig\` | Generate local layouts in \`gitpagelayouts/\` |
| \`--layouts-dir <folder>\` | Folder for local layouts (default: \`gitpagelayouts\`) |
| \`--push\` | Create workflow, commit the documentation, push |
| \`--provider <name>\` / \`--model <name>\` | AI provider and model of this run |
| \`--project-name <name>\` | Entry of the configuration to use (default: the name of the folder) |
| \`--home\` | Generate \`gitpagedocshome/\` (static + .env + Dockerfile) |

## Generated output

- \`gitpagedocs/config.json\` – root config
- \`gitpagedocs/icon.svg\` – default icon
- \`gitpagedocs/langs/<lang>.json\` – UI strings of each language
- \`gitpagedocs/docs/versions/<ver>/config.json\` – per-version routes
- \`gitpagedocs/docs/versions/<ver>/{en,pt,es}/md/*.md\` – markdown docs
- \`gitpagelayouts/\` – only with \`--layoutconfig\` (folder configurable with \`--layouts-dir\`)

## Examples and command boundaries

\`\`\`bash
npx @gitpagedocs/cli --no-interactive --owner octocat --repo handbook
npx @gitpagedocs/cli --layoutconfig --layouts-dir assets/layouts --no-interactive
npx @gitpagedocs/cli chat "Explain this project" --provider ollama --model llama3
npx @gitpagedocs/cli document folder src/api --push
npx @gitpagedocs/cli pages deploy --owner octocat --repo handbook --path docs
npx @gitpagedocs/cli mcp start
\`\`\`

- \`--version\` and \`-v\` print the version, like \`version\`. The options are accepted before or after a command.
- \`ai\` asks the provider, the model, the languages, what to read (folders and files of the project, GitHub folders, web pages), the folder of the site and what the AI should know; it saves the answers as the settings of the project and writes the documentation. \`document\` writes with the saved settings; \`document repo\`, \`document file <path>\` and \`document folder <path>\` document one scope instead of the saved paths.
- The key of the provider is asked in a masked prompt on every run, or read from the provider's environment variable where nobody can answer. It stays in memory for that run and is never saved.
- \`ai\` ends by offering to publish; \`document\` publishes only with \`--push\`. Publishing writes the Pages workflow, commits the documentation folder and pushes. The repository is the \`origin\` of the clone, which has to be on GitHub; \`--owner\` and \`--repo\` name it for a clone that has no origin yet. Before anything is written, a publication stops when they name another repository than the origin, in a folder inside another git repository, and in a clone that is on no branch.
- When the folder already holds documentation of the project, the run says what it replaces or removes and asks first; where nobody can answer it stops unless \`config.overwrite\` is \`true\`. \`config.backup\` keeps a copy of what is replaced.
- When the provider stops answering before the documentation is complete, the run names what is missing and asks whether to write it all the same; where nobody can answer, nothing is written. A request that fails for a passing reason is sent again up to \`config.ai.maxRetries\` times first.
- Writing a site again leaves what is yours: every setting of \`gitpagedocs/config.json\` (the password included), the texts in \`langs/\`, \`icon.svg\` and the layouts folder. Without an AI, documentation the site can show stays too. Delete one of these files to have it written anew. A \`config.json\` that cannot be read stops the command, which names it.
- Files that were installed, built or generated, the documentation and the layouts of the project, files over 200 KB and files that hold credentials (\`.env\`, \`.npmrc\`, \`*.pem\`, \`credentials.json\`, \`secrets.yml\`) are never sent to a model.
- Sources larger than the context size are reduced to the passages most relevant to the documentation. \`config.ai.contextChars\` (default 120,000) changes the size.
- \`chat --project\` answers from the text files of the current directory, the same ones \`document\` reads: the passages most relevant to each question are sent with it and their sources are printed.
- \`chat\` accepts \`--provider <name>\`, \`--model <name>\` and \`--system <prompt>\`. With a question or piped stdin it answers once; a terminal without a question starts a conversation.
- \`--home\` builds \`frontend/\` from a runtime checkout and writes the static export plus supporting files into a folder inside the project (\`gitpagedocshome/\`, or \`--output\`). A folder holding files that are not an earlier home is replaced only after confirmation, or with \`config.overwrite\`. Installing the CLI alone does not supply \`frontend/\`.
- \`pages actions\` only configures the Pages source; \`deploy\`, \`pages deploy\` and \`--push\` commit and push. A printed URL does not mean the remote build has finished: check GitHub Actions.
- \`update\` checks npm and prints an installation command; it does not silently upgrade the CLI. With \`config.autoUpdate\`, a terminal is told once a day when a newer version exists.

## Configuration and credentials

Site display settings are in \`gitpagedocs/config.json\`. The settings of the CLI live in one file, \`.gitpagedocsconfig\` (settings only, never an API key), kept in \`<home>/.gitpagedocs/\` on Windows, macOS and Linux until \`gitpagedocs config path <folder>\` moves it. \`global\` holds what every project starts from; an entry of \`projects\` holds what one project changes (\`provider\`, \`model\`, \`languages\`, \`paths\`, \`outputDir\`, \`contextPrompt\`, \`publishPath\`); \`config\` says how the CLI behaves (\`interactive\`, \`autoUpdate\`, \`versionControl\`, \`backup\`, \`overwrite\`, \`logging\`, \`documentation\`, \`ai\`). \`gitpagedocs config keys\` lists every key and \`config clear\` removes the file. MCP uses its own project-local \`.gitpagedocs-mcp.json\` plus process environment; see the MCP page.

\`gitpagedocs docs\` updates only marker-bounded regions of README.md, CONTRIBUTING.md and SECURITY.md, preserving surrounding prose. \`password\` configures the documentation access key pair; client-side presentation controls do not make public repository files confidential.
`,
    navigation: `# Navigation and nested menus

On small screens, the theme and language icon buttons fill the mobile menu row and keep their icons centered. The same controls remain compact in the desktop header.

With the navigation padlock unlocked, Previous and Next center the current destination inside the desktop sidebar or mobile drawer. Opening, unlocking or resizing the menu also centers it, within the available scroll range. Manual menu scrolling is preserved between page changes; a locked menu keeps its position. This scroll is independent of the document.

The official icon defaults apply from the first render, including loading, repository-opening and unavailable-configuration states. An explicit \`reactIcon: false\` still selects localized text after settings load. See [Narrow and foldable screens](responsive-layout.md) for widths from 280 to 768 CSS pixels and folding/orientation checks.

The document outline is configured separately with \`routesMd[].routeGuideTags\`. The official pages select \`["h1", "h2", "h3"]\`; omitted lists retain all six heading levels, and \`[]\` leaves only explicit Markdown markers. See [Configure the document guide](route-guide.md) for safe element tags, ID filters and labels.

Routes define page content; menus define how readers reach it. Configure them in \`gitpagedocs/docs/versions/<version>/config.json\`. Site-wide presentation options belong to \`gitpagedocs/config.json\`.

\`\`\`json
{
  "site": {
    "nestedMenusEnabled": true,
    "routeGuide": true
  }
}
\`\`\`

## Introduction guide

The \`/introduction-guide\` route is available in repository-search builds. Its chapter tour follows native page scrolling. Starting with viewer version 0.0.16, stopping at a chapter transition keeps the text readable without adjacent chapters overlapping. Parallax effects, reduced-motion preferences and the stacked layout for short landscape viewports remain supported.

Viewer version 0.0.18 advances or returns one chapter per wheel/trackpad gesture, keyboard step or vertical swipe. Chapter changes and chapter-rail selections are immediate, so text does not stop between scenes. Back to top also jumps immediately and focuses the hero. Short landscape viewports retain the stacked reading layout.

One play/pause button in the header controls the guide effects and the selected theme's animated background together, including the fallback backdrop for legacy themes. Effects start enabled; pausing preserves the current chapter and content. The operating system's reduced-motion preference always takes precedence; the disabled control explains when the system has reduced animations. The title is visible from the first render without animated blur or per-character stagger; optional parallax uses small offsets and section reveals are brief. The controls do not alter existing theme palettes.

Expanding video, audio or HTML preserves the selected file and the same player or iframe instance when opening and closing. The viewer requests native fullscreen when available; Escape or browser controls close it and synchronize the URL. If fullscreen is unavailable or denied, the same content expands inside the page without a modal, with a close button and Escape handling within the expanded region. Markdown and PDF keep their existing viewing behavior. While a container fills the screen, the page under it does not scroll: the container is the only thing that scrolls, and its buttons stay at the end of its bar.

## Build a menu tree

Each \`menusHeaderMd\` entry has an \`id\` and localized \`pt\`, \`en\`, \`es\` objects with \`title\` and optional \`pathClick\`. Add \`submenus\` containing more entries to nest the tree. A language object may also contain localized \`submenus\` with the same title/path structure. Use one form consistently to avoid listing the same child twice.

Groups without \`pathClick\` organize children. For a Markdown route destination, use its actual localized path from \`routesMd[].path\`. Source-viewer, video, audio, PDF and explicitly composed \`pages\` register \`page:<id>\`; a plain Markdown route uses its file path. The example below uses version \`0.0.8\`: replace that segment with the version you are editing and create the three chapter files.

\`\`\`json
{
  "routeDefaults": {
    "routeGuide": false
  },
  "routesMd": [
    {
      "id": 101,
      "routeGuide": true,
      "path": {
        "pt": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md",
        "en": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md",
        "es": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
      }
    }
  ],
  "menusHeaderMd": [
    {
      "id": 900,
      "pt": {
        "title": "Guia"
      },
      "en": {
        "title": "Guide"
      },
      "es": {
        "title": "Guía"
      },
      "submenus": [
        {
          "id": 901,
          "pt": {
            "title": "Capítulos"
          },
          "en": {
            "title": "Chapters"
          },
          "es": {
            "title": "Capítulos"
          },
          "submenus": [
            {
              "id": 101,
              "pt": {
                "title": "Primeiro capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/pt/md/chapter.md"
              },
              "en": {
                "title": "First chapter",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/en/md/chapter.md"
              },
              "es": {
                "title": "Primer capítulo",
                "pathClick": "gitpagedocs/docs/versions/0.0.8/es/md/chapter.md"
              }
            }
          ]
        }
      ]
    }
  ]
}
\`\`\`

## Nesting behavior

A parent can be both a document and a group. Keep its localized \`pathClick\` together with \`submenus\`: the title opens its Markdown page, while the separate arrow expands or collapses children. The scaffold includes useful overviews for all eight parent groups. Breadcrumb ancestors link to those documents; the current destination remains the current breadcrumb. A group without a path can still organize children, but has no destination to open.

The following excerpt uses the scaffold's existing Markdown routes 31, 32 and 13. Merge it into \`menusHeaderMd\` and retain the matching \`routesMd\` definitions and files:

\`\`\`json
${PARENT_MENU_JSON}
\`\`\`

\`site.nestedMenusEnabled: true\` renders expandable recursive menus. You may add another \`submenus\` array at any node: there is no fixed application depth limit. The configuration must remain finite and practical for browser memory and usability. Setting it to \`false\` displays destinations as a flat list; it does not remove nested pages.

The tree supplies sidebar navigation, search labels, parent expansion and breadcrumb trails. Keep IDs stable and unambiguous; nodes pointing at a protected page follow its authorization rules. Apply the same structure to \`menusHeaderSourceViewer\`, \`menusHeaderHtml\`, \`menusHeaderVideo\` , \`menusHeaderAudio\` and \`menusHeaderPdf\`. \`hierarchyMenu\` orders the type sections; \`hierarchyPage\` orders content containers that share a page ID.

## Breadcrumbs: routeGuide

The breadcrumb trail has 1rem of spacing above and below (16 CSS pixels at the default root font size), separating the navigation path from the surrounding content.

\`routeGuide\` controls the breadcrumb trail. Resolution order is the page's \`routesMd[].routeGuide\`, then the version's \`routeDefaults.routeGuide\`, then \`site.routeGuide\`, with \`true\` as the fallback. The example disables breadcrumbs for the version and enables them for chapter 101. Existing version \`0.0.8\` files can use the same fields.

\`routeGuideBrand\` and \`routeGuideBrandPosition\` are separate settings for the document's heading outline/table of contents; they do not control breadcrumbs.

${DOCUMENT_LINKS_DOCS.en}## URLs and previous/next

Versioned URLs use \`/v/<version>/\`; \`?lang=pt\` selects a language and \`?id=101\` selects a page ID. \`?name=chapter\` selects the document slug. Keep \`versionControl.versions[].path\` pointing at the matching version config. \`site.activeNavigation\` enables quick navigation and its Ctrl+K shortcut. Footer previous/next controls follow available menu destinations; focus-mode document navigation has its own option. See Focus mode for its section and document controls.

Footer previous/next buttons use \`site.icons.documentPrevious\` (\`LuChevronLeft\`) and \`site.icons.documentNext\` (\`LuChevronRight\`) by default. Set \`reactIcon: false\` on either entry to show its translated text; each entry also accepts \`tag\`, \`size\`, \`colorDark\` and \`colorLight\`. Appearance does not change navigation: the footer appears when more than one menu destination is available, and the unavailable direction stays disabled at the ends.

The navigation group is inside the Markdown container, below the document with an 8px gap. It follows \`site.documentNavigation.position\` (\`left\`, \`center\` or \`right\`) and includes Back to top when \`site.backToTop\` allows it. For multiple Markdown blocks, the last visible block owns the group; pages without visible Markdown keep the controls after their content. Focus-mode section and document controls remain separate.

Test a new menu from the sidebar, by direct URL and in each enabled language; verify the destination exists and is allowed for the current reader.
`,
    focusMode: `# Focus mode

Focus mode opens the current Markdown document in a reading dialog. Enable it with \`site.focusMode.enabled\`; the control is available only for a real Markdown page. \`site.icons.focusMode\` changes its icon/text appearance and does not enable or disable the feature.

The default focus icon is \`LuScanEye\`, an eye inside a frame that identifies focused reading separately from the fullscreen expand icon. The button retains its translated accessible name. Existing custom icons and \`reactIcon: false\` text controls remain supported; changing the default does not replace an explicit \`site.icons.focusMode.tag\` override.

## Configure the controls

Merge this fragment into \`gitpagedocs/config.json\`:

\`\`\`json
{
  "site": {
    "focusMode": { "enabled": true },
    "focusMode": {
      "copyEnabled": true,
      "downloadEnabled": true,
      "sectionNavigationEnabled": true,
      "documentNavigationEnabled": true
    }
  }
}
\`\`\`

Each option defaults to \`true\`; setting one to \`false\` hides its corresponding action or navigation group. With \`sectionNavigationEnabled: false\`, focus mode displays the entire document without section pagination. Existing configurations without the new \`focusMode\` object keep the controls enabled.

## Sections and documents

- Section navigation has four buttons: first section, previous section, next section and last section of the current document.
- Document navigation has four buttons: first document, previous document, next document and last document in menu order, including nested menus.
- \`sectionNavigationEnabled\` controls the four section buttons; \`documentNavigationEnabled\` controls the four document buttons. Unavailable directions are disabled at the ends.
- Documents without a translation in the active language, non-Markdown destinations and inaccessible pages are skipped.
- Switching documents keeps the dialog open and starts at the first section. Section/document counters show the current position.
- \`site.activeNavigation\` controls the quick-navigation interface; it does not disable focus-mode document navigation.

## Copy and download

On a composed page, focus reads the authorized Markdown blocks in order, including repetitions. Its copy/download actions join those sources and use \`page-<id>.md\`; individual block actions retain their original filenames. See Ordered content blocks for the full contract.

Copy and download use the **entire original Markdown document in the selected language**, including sections not currently visible. They do not export the rendered HTML or only the current reading section.

The download keeps the Markdown basename from the route's localized \`path\`; if unavailable, the filename is \`document.md\`. Clipboard access follows the browser's permission and secure-context rules. If copying fails, use download instead and check the displayed error.

## Keyboard and reading

The dialog has an accessible name, keyboard focus management and a close control. Use Tab to move through controls and Escape to close it. Keep icon-only controls accessible by retaining their translated names. Closing the dialog returns to the documentation view.

Narration is configured separately in Accessibility. In focus mode, it reads only the section currently displayed. Changing the section, document or language, or entering or leaving focus mode, stops the previous speech; the next reading starts from the visible content. Voice, speed and volume preferences are retained. With \`sectionNavigationEnabled: false\`, the entire document is visible and available for narration. Copy/download still includes the complete original source.
`,
    accessibility: `# Accessibility and narration

The accessibility controls include native browser narration for the current Markdown document. Narration uses the Web Speech API (\`speechSynthesis\`); it does not require an API key or an external GitPageDocs speech service.

The voice picker opens in a centered dialog with a dimmed backdrop. Its wider desktop layout gives long voice names more room, while smaller screens use the available width.

## Configuration

Merge the following settings into \`gitpagedocs/config.json\`:

\`\`\`json
{
  "site": {
    "accessibility": {
      "enabled": true,
      "narration": {
        "enabled": true,
        "defaultRate": 1,
        "defaultVolume": 1
      }
    },
    "mediaExclusivePlayback": true
  }
}
\`\`\`

- \`site.accessibility.enabled\`: enable the accessibility interface.
- \`site.accessibility.narration.enabled\`: enable document narration.
- \`defaultRate\`: initial speed from \`0.5\` to \`2\`, in steps of \`0.25\`; the default is \`1\`.
- \`defaultVolume\`: initial volume from \`0\` (silent) to \`1\` (full), in steps of \`0.1\`; the default is \`1\`.
- All enable switches default to \`true\`; omitted settings use the shipped defaults.

## Read a document aloud

1. Open a Markdown page and the accessibility/narration controls.
2. Choose a voice and language from those exposed by your browser; adjust speed and volume.
3. Start reading. Pause temporarily, resume from the paused speech or stop the session.
4. To change reading settings predictably, stop, change the controls and start again.

Narration starts only after your action; there is no autoplay. Automatic voice selection follows the document language, while an explicit voice choice uses that voice's language. Narration does not translate the document.

The speech content is readable text extracted from the rendered Markdown. Scripts, styles, SVG content and elements marked hidden for assistive technology are excluded. Long visible content is read completely in successive blocks. Changing the document or language, disabling narration or leaving the page cancels the previous speech.

In focus mode, narration uses only the displayed section. Changing sections or documents, or entering or leaving focus mode, stops the previous reading. Start again to read the newly visible content. With \`site.focusMode.sectionNavigationEnabled: false\`, the whole document remains visible and narratable. These transitions preserve the selected voice, speed and volume.

The normal view and focus mode share voice, speed and volume preferences while the page remains mounted. These preferences are not stored across reloads. Non-numeric speed or volume settings use \`1\`; numeric settings outside the supported ranges are clamped to their nearest limit.

## One audio source at a time

With \`site.mediaExclusivePlayback: true\` (default), starting or resuming narration pauses the radio, audio tracks and route videos. Starting those media stops narration. A muted video remains outside this sound rule. Use \`false\` only when simultaneous playback is intentional.

The setting is shared with existing media playback; there is no second narration-exclusivity flag. The page remains readable when narration is disabled.

## Browser and voice availability

Speech support and voices depend on the browser, operating system and installed or remotely supplied voices. Voice lists can arrive after the page loads. A browser may expose a different set of languages than another device.

Unavailable speech support and playback errors are reported in the interface. Confirm that a usable voice exists, system audio is enabled and the page has received a user interaction. An empty voice list is not evidence that the document failed to load.

Do not assume every voice works offline: browser voices can be local or remote. This feature speaks text; it does not record microphone input. Browser narration complements keyboard navigation and screen readers; it does not replace them.

See the [Web Speech API reference](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) for browser-level behavior.
`,
    faq: `# FAQ

## Why are remote repositories not opening locally?

Check:

- \`GITPAGEDOCS_REPOSITORY_SEARCH=true\` in \`.env\`
- target repo contains \`gitpagedocs/config.json\`
- target repo markdown paths match its routes config

## Why does a version path return wrong content?

Check:

- \`versionControl.versions[*].path\` in \`gitpagedocs/config.json\`
- that version config has valid \`routes\` and \`menusHeader\`
- markdown files exist for each language

## Why does theme selection not apply correctly?

Check:

- \`gitpagelayouts/config.json\` references valid template files
- template ids are unique
- selected theme exists in loaded themes map

## Why can GitHub Pages behave differently from local?

Because GitHub Pages build mode enables repository-search home and static-export specific behavior.

## Why does an icon still show text?

Set \`site.icons.<control>.reactIcon\` to the boolean \`true\`, with an exact React Icons export name in \`tag\`. languageSelector, themeSelector, versionSelector, focusMode, quickNavigation, pdfDownload, pdfOpenInNewTab, documentPrevious and documentNext use icons by default; set any entry to \`false\` for text. Flat \`Icon*ReactIcones\` fields of earlier releases are no longer read. Check whether the feature itself is disabled, such as \`hideThemeSelector\`, \`focusMode\` or the PDF action flags.

## Why do menu children or breadcrumbs differ?

\`nestedMenusEnabled: false\` intentionally flattens destinations. Check \`submenus\`, language objects and \`pathClick\`, then confirm that referenced pages exist and are accessible. Breadcrumbs use \`routeGuide\` with route > version > site priority. \`routeGuideBrand\` controls the heading outline instead.

## Why is narration silent or interrupted?

Check browser support, available voice, language, volume and system output. Voices can load asynchronously or require a remote service. With \`mediaExclusivePlayback: true\`, another audio/video source stops narration by design. Switching documents cancels the old speech. See Accessibility for setup.

## Why does the MCP command wait or a tool fail?

\`mcp start\` waits for an MCP client over stdio; it is not a terminal chat prompt. Confirm the process cwd and use the published CLI entry or \`mcp/src/bin.ts\`. Filesystem/catalog tools need no provider, but generation requires credentials in the MCP process environment. \`.gitpagedocsconfig\` and \`.env\` are not loaded automatically; inspect \`isError\` and the client's stderr log.

## Why did regeneration change my pages?

A generation replaces the pages and the routes of the versions it writes; it says which ones and asks first when they are not the bundled ones. The settings of \`config.json\`, the texts in \`langs/\`, the icon and the layouts stay. With \`config.backup\`, the pages that were replaced are in \`<home>/.gitpagedocs/backups/<project>/\`. Review changes in Git and keep project-specific content in your chosen source files. In this repository, edit \`cli/content/docs-{en,pt,es}.mjs\` and route metadata before regeneration; do not edit generated copies as the only source.
`,
  };
