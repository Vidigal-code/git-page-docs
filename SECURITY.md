<!-- gitpagedocs:start -->
### API key handling

- API keys are **never saved on the computer**: they live only for the session, encrypted with AES-256-GCM (in the browser, under a key derived from a local password with PBKDF2-HMAC-SHA-256). Keep environment-injected credentials in the host's secret facility.
- Site: the `/ai` console and the chat drawer keep the vault in the tab's `sessionStorage`, so it is erased when the tab or the browser closes; the drawer locks itself after `site.AiChatAutoLockSeconds` idle seconds (default 30) and asks for the password again.
- CLI: `gitpagedocs ai` / `gitpagedocs chat` never write the key to disk. It comes from the provider's environment variable or a masked prompt, stays sealed in memory for that run and is destroyed when the command ends; `.gitpagedocsconfig` holds settings only, and keys stored by earlier versions are erased on the next run.
- MCP: provider calls read credentials from the server process environment and never store them; a key echoed by a provider is removed from the error returned to the client. The server does not load `.env` automatically; use the MCP client's protected secret/input facility and restart it after environment changes.
- Transport: every provider receives the key in a request header (Google Gemini through `x-goog-api-key`), never in the URL.
- The password gates sensitive operations and is held only in memory for the session.
- Keys are **never logged** (the logger redacts secrets) and are sent only to the AI provider you select.
- To report a vulnerability, open a security advisory or issue on the repository.
<!-- gitpagedocs:end -->
