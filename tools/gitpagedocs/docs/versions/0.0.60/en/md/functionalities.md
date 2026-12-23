# Functionalities

Markdown rendering supports GitHub-flavored tables, task lists, strikethrough and autolinks. Rendered HTML is sanitized before display; scripts, unsafe link schemes and executable attributes are removed. Tables and code blocks scroll within narrow containers, while text, links, borders and surfaces follow the selected theme.

Markdown uses a reading surface consistent with its surrounding card in documentation, focus mode, fullscreen and source-viewer previews. Text, links, muted text and inline code derive colors with at least 4.5:1 contrast across the 254 shipped themes.

Fenced code blocks with a supported language, such as JSON, use Shiki syntax highlighting. Token colors follow the active theme and remain readable against the code surface. Blocks without a language or with an unsupported language remain readable plain text; very large blocks may also remain plain text to keep the reader responsive. Copy and download keep the original Markdown.

Complete reference of CLI options, configuration keys, and runtime features.

## Mermaid diagrams

Since 0.0.31, fenced blocks marked with `mermaid` render diagrams in Markdown pages, focus mode and Markdown previews in the Source code viewer. The renderer loads only in the browser when a diagram is present. Diagrams follow the active light or dark mode; copying or downloading the page preserves the original Mermaid source.

Add `accTitle` and `accDescr` to provide an accessible title and description. This flowchart shows a simple documentation workflow:

```mermaid
flowchart TD
    accTitle: Documentation workflow
    accDescr: Write a Markdown page, review it, then publish the documentation.
    Write[Write Markdown] --> Review[Review the page]
    Review --> Publish[Publish documentation]
```

Sequence diagrams use the same fence:

```mermaid
sequenceDiagram
    accTitle: Reading a diagram
    accDescr: The reader opens a Markdown page and the viewer displays its diagram.
    participant Reader
    participant Viewer
    Reader->>Viewer: Open the Markdown page
    Viewer-->>Reader: Show the diagram
```

The viewer uses Mermaid strict security: diagram click actions and callbacks are disabled, and diagram declarations cannot relax the security policy or rendering limits. Keep each block within 50,000 characters; flowcharts also have a limit of 500 edges. If syntax is invalid, a limit is exceeded or rendering fails, the original block remains readable as code. Correct its source or split a large diagram into smaller blocks. Existing Markdown without Mermaid fences keeps its rendering.

See the [Mermaid syntax reference](https://mermaid.js.org/intro/syntax-reference.html) for other diagram types. Test the diagram in the documentation page, focus mode, both color modes and a narrow viewport.

## Command line

See **CLI reference** for all commands, flags, examples and compatibility behavior. See **MCP server** for editor integration.

## Content types

| Type | Config key | Description |
|------|------------|-------------|
| Markdown | `routesMd` | .md files with `path` per language |
| HTML | `routesHtml` | local `path` or external `url` |
| Video | `routesVideo` | `video.pathVideo`, `video.videoType` |
| Audio | `routesAudio` | `audio.pathAudio`, `audio.audioType` |
| PDF | `routesPdf` | `pdf.pathPdf` per language; native preview and download |

## Source code viewer

The version config can render a **Source code** container through `routesSourceViewer` and `menusHeaderSourceViewer`. The viewer reads GitHub repository trees at runtime and applies the current documentation theme.

Since 0.0.27, the main Source code pane has a maximum height of 70% of the dynamic viewport height. Long directory listings, README previews and file contents scroll inside this pane; the sidebar keeps its own scroll area. Code retains horizontal scrolling for long lines. This behavior applies to configured source-viewer routes and does not add a route automatically.

Since 0.0.30, Source code recognizes UTF-16LE and UTF-16BE files with a byte order mark (BOM) and keeps UTF-8 as the default for files without one. This preserves accented characters and non-Latin text in the source view without changing the repository files.

The Files tree scrolls horizontally and vertically and shows complete file and folder names. Clicking a folder row expands or collapses its children without replacing the open file or changing the current URL. The central directory listing, breadcrumbs and filtered folder results continue to navigate directories.

- Repository tree from `sourceViewerPath`; branch defaults to `main`
- Folder navigation and file filtering
- GitHub-style directory listing
- Code rendering with line numbers
- Markdown preview/code toggle, including `README.md`
- Collapsible folders in the sidebar

The browser uses a GitHub-style repository header, branch, path breadcrumbs and directory table, with folders before files and the available file sizes. Open a folder or use the parent row to navigate; selecting a file gives its contents the main panel. The initial README remains below the root listing. The sidebar has expandable folders and can be collapsed on narrow screens. Code keeps its own horizontal scrolling, while the surrounding page fits mobile widths. The active light or dark theme applies to the browser and syntax highlighting. File listings reuse the repository tree instead of requesting metadata for each row.

## Config keys (site)

- `name`, `defaultLanguage`
- `docsVersion`, `rendering`, `defaultTheme`, `defaultThemeMode`
- `projectLink`, `layoutsConfigPathOfficial`, `layoutsConfigPath`
- Languages: `site.languages` (enable/disable each one); UI strings: `gitpagedocs/langs/<lang>.json`

## Media playback (one sound at a time)

`site.mediaExclusivePlayback` (default `true`): playing a route video pauses the radio and the audio tracks, and playing the radio or an audio track pauses the video. It works with YouTube and Vimeo (through their player APIs), native files (`mp4`, `webm`, …) and any other embed.

To show a video without sound while the radio or an audio track explains it, set `"muted": true` in that route's `video` object: the video plays only the picture and stays out of the rule. `"mediaExclusivePlayback": false` turns the rule off for the whole site.

## Environment variables

- `GITPAGEDOCS_REPOSITORY_SEARCH` – what the home is: the search of repositories (`true`) or the documentation (`false`)
- `GITHUB_ACTIONS` – GitHub Pages build mode

## AI assistant

The docs ship an AI assistant in two surfaces: an in-docs **chat drawer** (the AI chat button in the sidebar, enabled via `site.aiChatEnabled`) and a dedicated **`/ai` console** page.

- **14 providers** via one shared core: OpenAI, Anthropic, Gemini, OpenRouter, Ollama, Azure OpenAI, Mistral, DeepSeek, Cohere, Groq, xAI, Together, Fireworks, Perplexity.
- **Model selection** — pick from each provider's catalog (`gitpagedocs models <provider>`); a stored model id the provider has retired is replaced by the provider default automatically.
- **Encrypted at rest** — your API key is sealed with AES-256-GCM behind a **local password** and is never stored in plaintext or logged.
- **Erased by default** — with `site.aiChatEraseOnLock` (default `true`), `site.aiChatAutoLockSeconds` idle seconds (default 10, `0` disables) erase every conversation, the keys, the password and the chosen provider. A countdown lets the reader keep the session, the time does not count while the AI answers, and the key stays only in the memory of the page. With `false`, the chat only locks: the encrypted key stays in the tab until it closes and the password is asked again.
- **Padlock** — locks the chat without erasing anything, whatever the configuration: the keys and the conversations stay encrypted until the password is typed, with no time limit. **Reset password**, under the password button, erases everything and starts again.
- **Several conversations** — each one in a tab, with its own draft; the answer of one keeps arriving while another is read. The history lists the conversations by day, in pages and with a search, and opens or deletes each one. It lasts for the session: in the memory of the page or, with `site.aiChatEraseOnLock: false`, encrypted in the tab until it closes.
- **An AI per conversation** — the settings of the chat choose the provider and the model of every conversation or only of the current one. The gear of each tab and of each entry of the history changes the AI of that conversation at any time, or gives it back the one of all; the AI that answers receives the whole conversation, with what another one said.
- **What a site cannot erase** — the Network tab of the developer tools, the browser history and what the provider already received. For the key never to reach the browser, use a server of your own.
- **Resilient providers** — transient provider errors are retried (3 attempts) and a final failure is a plain message ending with "Try again!".
- **AI documentation generation** — `gitpagedocs ai` reads the chosen paths (folders and files of the project, GitHub folders, web pages) and writes a complete multilingual site (pt/en/es); its settings are kept in `.gitpagedocsconfig`, which stores settings only: the API key is asked in a masked prompt on every run, or read from the provider's environment variable where nobody can answer, lives in memory for that run and is never saved. `gitpagedocs chat` brings the same assistant to the terminal.

### A server of your own with JWT

With `site.aiChatServer`, the chat talks to your server instead of the AI provider. The provider key stays on the server, nobody is asked for a key, and the reader is recognized by the login of your site.

```json
{
  "site": {
    "aiChatServer": {
      "url": "https://ai.example.com/v1",
      "loginUrl": "https://login.example.com"
    }
  }
}
```

| Key | What it does |
| --- | --- |
| `url` | Base address of the server; the chat posts to `<url>/chat/completions`. It must be `https`, or `http` on `localhost` |
| `model` | Model name sent to the server (default `default`); the server may ignore it |
| `loginUrl` | Page where the reader signs in, shown when the server answers 401 |
| `tokenEndpoint` | Address that answers `{ "token": "<JWT>" }` for the session cookie. The token is read for each question, sent as `Authorization: Bearer` and never stored |
| `tokenStorageKey` | Key of `sessionStorage` or `localStorage` where your login keeps the JWT. Any script of the page can read it: use it only when a cookie is not possible |

With only `url`, the JWT travels in a cookie your server created as `HttpOnly; Secure; SameSite=Lax`. No script can read it, so this is the recommended way. The cookie needs the site and the server under the same domain, such as `docs.example.com` and `ai.example.com`. When another address creates it, such as `login.example.com`, it also needs `Domain=example.com`. A site at `github.io` needs a custom domain for that, or `tokenStorageKey`.

The server of a visited repository is ignored: only the configuration of the published site itself is used. The inline HTML pages of a visited repository run isolated from this site, without its storage or the session of the reader. The HTML pages of the repository the site was built from are the site's own and are not isolated, even when the site reads that repository by its address: it reads them at the commit it was built from, not as the repository is at that moment. A configuration that is not valid is reported in the chat, which never goes back to asking for a key.

**What the server receives.** `POST <url>/chat/completions` with `{ "model", "messages", "stream": true }`, in the chat-completions format. The first message, with the role `system`, carries the text of the open page.

**What it answers.** A `text/event-stream` with the pieces of the answer:

```text
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: [DONE]
```

`401` and `403` ask the reader to sign in. `408`, `425`, `429`, `500`, `502`, `503` and `504` are tried up to 3 times. Other statuses show an error.

**Example in Node.js**, with the `jose` library:

```js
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
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: body.messages, stream: true, max_tokens: 1024 }),
    signal: reader.signal,
  }).catch(() => null);
  if (!answer?.ok) return answerWith(answer?.status === 429 ? 429 : 502);

  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  await pipeline(Readable.fromWeb(answer.body), response).catch(() => response.destroy());
}).listen(8080);
```

**Before publishing the server:**

1. Keep the provider key in an environment variable or a secret manager, never in the repository or in `config.json`.
2. Check the signature with a fixed algorithm, and the issuer, the audience and the expiration of the JWT. Prefer tokens that last minutes.
3. Accept only the address of your site in `Origin` and in CORS, never `*`, and only `application/json`.
4. Choose the model and the size of the answer on the server, and limit the size of the request and the questions of each person.
5. Do not return the errors of the provider, and do not record tokens or conversations.
6. Set a spending limit at the provider.

## MCP server

`gitpagedocs mcp start` runs a Model Context Protocol server (stdio) exposing **22 tools** (filesystem, AI, doc generation/analysis) and **7 resources** (`project://structure|docs|config|repository|readme|ai/providers|ai/models`) for editors and AI agents.

> Version: 0.0.60
