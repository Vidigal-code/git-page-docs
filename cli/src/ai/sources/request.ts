const CLIENT_NAME = "gitpagedocs-cli";
const TIMEOUT_MS = 30_000;

/** How a source is requested: as the CLI, giving up on an address that does not answer in time. */
export function sourceRequest(headers: Readonly<Record<string, string>> = {}): RequestInit {
  return { headers: { "User-Agent": CLIENT_NAME, ...headers }, signal: AbortSignal.timeout(TIMEOUT_MS) };
}
