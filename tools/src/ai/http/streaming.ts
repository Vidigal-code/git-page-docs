import { ProviderError } from "../../errors/app-error";

/** Injected fetch for testability; defaults to the platform global. */
export type FetchLike = typeof fetch;

export function resolveFetch(custom?: FetchLike): FetchLike {
  const f = custom ?? (globalThis.fetch as FetchLike | undefined);
  if (!f) throw new ProviderError("No fetch implementation available in this runtime.");
  return f;
}

/**
 * Yield every line of a streamed body, trimmed, as soon as it is complete;
 * the (possibly empty) text after the last newline is yielded when the body ends.
 * Chunk boundaries may fall anywhere, including inside a multi-byte character.
 */
export async function* readLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) yield line.trim();
  }
  yield buffer.trim();
}

/** Yield the payload of each `data:` line from an SSE response body. */
export async function* readSseData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  for await (const line of readLines(body)) {
    if (line.startsWith("data:")) yield line.slice(5).trim();
  }
}

/** Yield each complete JSON line from an NDJSON response body (e.g. Ollama). */
export async function* readJsonLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  for await (const line of readLines(body)) {
    if (line) yield line;
  }
}

/** The places the providers write what went wrong in: `error.message`, `error` itself or `message`. */
interface FailedAnswer {
  error?: string | { message?: string } | null;
  message?: string;
}

/** What went wrong, in the words of the provider; the whole answer when it does not say it in a known place. */
function reasonIn(body: string): string {
  try {
    const answer = JSON.parse(body) as FailedAnswer | FailedAnswer[] | null;
    const failed = Array.isArray(answer) ? answer[0] : answer;
    const told = typeof failed?.error === "string" ? failed.error : (failed?.error?.message ?? failed?.message);
    return typeof told === "string" && told !== "" ? told : body;
  } catch {
    // Not every answer is JSON: the page of a proxy is shown as it came.
    return body;
  }
}

const MS_PER_SECOND = 1_000;
const SECONDS = /^\d+(?:\.\d+)?$/;

/** The wait a `retry-after` header asks for, written as seconds or as a date; nothing when it asks for none. */
function askedWait(written: string | null): number | undefined {
  if (written === null) return undefined;
  const milliseconds = SECONDS.test(written) ? Number(written) * MS_PER_SECOND : Date.parse(written) - Date.now();
  return milliseconds > 0 ? milliseconds : undefined;
}

/**
 * What a service says about sending a refused request again: whether it is of
 * any use (`retryable`) and how long to wait first (`retryAfterMs`). Each one
 * is left out when the service does not say it.
 */
function retryAdvice(headers: Headers): { retryable?: boolean; retryAfterMs?: number } {
  const told = headers.get("x-should-retry");
  const retryAfterMs = askedWait(headers.get("retry-after"));
  return {
    ...(told === null ? {} : { retryable: told === "true" }),
    ...(retryAfterMs === undefined ? {} : { retryAfterMs }),
  };
}

export async function ensureOk(response: Response, providerLabel: string): Promise<Response> {
  if (response.ok && response.body) return response;
  const status = [response.status, response.statusText].filter(Boolean).join(" ");
  const reason = reasonIn(await response.text().catch(() => ""));
  const told = [`${providerLabel} request failed`, status, reason].filter(Boolean).join(": ");
  throw new ProviderError(told, { details: { status: response.status, ...retryAdvice(response.headers) } });
}
