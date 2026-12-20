<!-- gitpagedocs:start -->
### API key handling

- API keys are **never saved on the computer**: they live only for the session, encrypted with AES-256-GCM (in the browser, under a key derived from a local password with PBKDF2-HMAC-SHA-256). Keep environment-injected credentials in the host's secret facility.
- Site: the `/ai` console and the chat drawer keep the vault in the memory of the page and erase it, with the conversations, after `site.aiChatAutoLockSeconds` idle seconds (default 10). The padlock of the drawer locks without erasing: keys and conversations stay encrypted until the password is typed. With `site.aiChatEraseOnLock: false` the encrypted vault stays in the tab's `sessionStorage` until it closes.
- Site with a server of its own (`site.aiChatServer`): the provider key stays on that server and the reader is recognized by a JWT, in an `HttpOnly` cookie by default. The server named by a visited repository is ignored.
- CLI: every AI command (`gitpagedocs`, `ai`, `document`, `chat`) asks for the key in a masked prompt each time it runs; where nobody can answer it reads the provider's environment variable. The key stays sealed in memory with AES-256-GCM for that run and is erased when the command ends: `.gitpagedocsconfig`, the log files and the generated documentation never hold it.
- MCP: provider calls read credentials from the server process environment and never store them; a key echoed by a provider is removed from the error returned to the client. The server does not load `.env` automatically; use the MCP client's protected secret/input facility and restart it after environment changes.
- Transport: every provider receives the key in a request header (Google Gemini through `x-goog-api-key`), never in the URL.
- The password gates sensitive operations and is held only in memory for the session.
- Keys are **never logged** (the logger redacts secrets) and are sent only to the AI provider you select.
- To report a vulnerability, open a security advisory or issue on the repository.
<!-- gitpagedocs:end -->
