import { REMOTE_FETCH_TIMEOUT_MS } from "../config/remote-urls";
import { readConfigFile } from "@gitpagedocs/tools/config-format";
import { buildGithubRawCandidates, parseGithubResource, toRawGithubUrl } from "@/shared/lib/remote/github-url";
import { isSiteRepository } from "@/shared/lib/site-repository";

export async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
  timeoutMs: number = REMOTE_FETCH_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function tryFetchText(url: string): Promise<string | null> {
  try {
    const response = await fetchWithTimeout(url, { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    return await response.text();
  } catch {
    return null;
  }
}

/** Index of the last mirror that served content. Trying it first turns a
 * throttled-host storm (e.g. dozens of template fetches during a rate limit)
 * into one request per file instead of a doomed walk over every mirror. */
let stickyMirrorIndex = 0;

/** The first of `urls` that is answered, asked in their order. */
async function fetchFirstText(urls: string[]): Promise<string | null> {
  for (const url of urls) {
    const content = await tryFetchText(url);
    if (content !== null) {
      return content;
    }
  }
  return null;
}

export async function fetchRepoText(owner: string, repo: string, relativePath: string): Promise<string | null> {
  const candidates = buildGithubRawCandidates(owner, repo, relativePath);
  // The repository of the site is read at one commit: its addresses are not the mirrors the index counts.
  if (isSiteRepository({ owner, repo })) {
    return fetchFirstText(candidates);
  }
  const order = [
    stickyMirrorIndex,
    ...candidates.map((_, index) => index).filter((index) => index !== stickyMirrorIndex),
  ];
  for (const index of order) {
    const content = await tryFetchText(candidates[index]);
    if (content !== null) {
      stickyMirrorIndex = index;
      return content;
    }
  }
  return null;
}

export async function fetchUrlText(url: string): Promise<string | null> {
  // GitHub-hosted files go through the full mirror list (raw + jsDelivr), so a
  // rate-limited or unavailable host degrades to the next one instead of
  // failing the load outright.
  const resource = parseGithubResource(url);
  if (resource) {
    return fetchRepoText(resource.owner, resource.repo, resource.path);
  }
  return tryFetchText(toRawGithubUrl(url));
}

export async function fetchRepoJson<T>(owner: string, repo: string, relativePath: string): Promise<T | null> {
  const text = await fetchRepoText(owner, repo, relativePath);
  return text ? readConfigFile(text, relativePath) as T | null : null;
}

export async function fetchUrlJson<T>(url: string): Promise<T | null> {
  const text = await fetchUrlText(url);
  return text ? readConfigFile(text, url) as T | null : null;
}
